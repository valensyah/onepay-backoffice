import { AButton } from '@/components/button/AButton';
import { currencyFormatter } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination, defaultErrorToastProps, openExcelBuffer } from '@/util';
import {
  Badge,
  Box,
  Button,
  Flex,
  Select,
  Text,
  useToast,
} from '@chakra-ui/react';
import axios from 'axios';
import { TopupTransaction as Trx } from 'data-design/src/entity/TopupTransaction.entity';
import moment from 'moment';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../../cookies.util';
import { set } from 'lodash';
import { OptionData } from '@/components/form/interface';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import JSZip from 'jszip';
import { saveAs } from 'file-saver'
import { ModalExportLoading } from '@/components/modal/ModalExportLoading';
import { OnModalReady } from '@/components/modal/ModalInfo';

export const getServerSideProps =
  generateGetServerSideProps('Daftar Transaksi Topup');

export namespace TopUpData {
  export interface SummaryTopup {
    total: number;
    volume: number;
  }
}

interface TopupTransaction extends Trx {
  topup_fee: number;
}
export default function (props: WithAdminPageProps) {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false)
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(false);
  const [list_transaction, setListTransaction] = useState<
    IPagination<TopupTransaction>
  >({
    total: 0,
    data: [],
  });

  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [q, setQ] = useState<string>('');
  const [queryMerchant, setQueryMerchant] = useState<string>('');
  const [queryBank, setQueryBank] = useState<string>('');
  const [queryStatus, setQueryStatus] = useState<string>('');
  const [optionsMerchant, setOptionsMerchant] = useState<
    { label: string; value: string }[]
  >([]);
  const [optionsBank, setOptionsBank] = useState<
    { label: string; value: string }[]
  >([]);
  const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
  const [progressExport, setProgressExport] = useState<number>(0);
  const [optionsStatus] = useState<OptionData[]>([
    {
      label: 'FAILED',
      value: 'FAILED',
    },
    {
      label: 'SUCCESS',
      value: 'SUCCESS',
    },
  ]);
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate(),
  ]);
  const total_page = Math.ceil(list_transaction.total / limit);
  const toast = useToast();
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const handleQueryChange = (newQuery: string) => {
    setQ(newQuery.trim());
  };

  async function getListTransaction() {
    setLoading(true);

    if (!range_date[0] || !range_date[1]) {
      return;
    }

    if (moment(range_date[1]).diff(range_date[0], 'days') >= 90) {
      toast({
        description: 'Date cannot be over than 3 months',
        ...defaultErrorToastProps,
      });
      return;
    }

    const start_date = moment(range_date[0]).format('YYYY-MM-DD');
    const end_date = moment(range_date[1]).format('YYYY-MM-DD');
    const params = {
      limit,
      offset: page * limit,
      start_date: start_date,
      end_date: end_date,
      search: q,
      merchant_name: queryMerchant,
      status: queryStatus,
      bank_name: queryBank,
    };

    try {
      const response = await axios.get('/top-up', { params });
      setListTransaction(response.data);
      if (response.data.data.length === 0) {
        toast({
          description: 'Data tidak ditemukan atau tidak ada transaksi',
          ...defaultErrorToastProps,
        });
      }
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoading(false);
      setIsLoadedDataInit(true)
    }
  }

  async function exportList() {
    setLoading(true);

    if (!range_date[0] || !range_date[1]) {
      return;
    }

    if (moment(range_date[1]).diff(range_date[0], 'days') >= 90) {
      toast({
        description: 'Date cannot be over than 3 months',
        ...defaultErrorToastProps,
      });
      return;
    }

    const start_date = moment(range_date[0]).format('YYYY-MM-DD');
    const end_date = moment(range_date[1]).format('YYYY-MM-DD');
    try {
      const totalData = list_transaction.total ?? 0;

      if (totalData === 0) {
        console.log(process.env.LIMIT_EXPORT_DATA ?? 25000);
        toast({
          description: "No transactions found for export.",
          ...defaultErrorToastProps,
        });
        return;
      }
      modalExport?.open();
      const limitData: number | any = process.env.LIMIT_EXPORT_DATA ?? 25000;
      const totalFile = Math.ceil(totalData / limitData);

      const take = parseInt(limitData);
      let skip = 0;

      const bufferList = [];

      for (let i = 1; i <= totalFile; i++) {
        const data = await axios.get('/topup/export', {
          params: {
            limit: take,
            offset: skip,
            start_date: start_date,
            end_date: end_date,
            merchant_name: queryMerchant,
            status: queryStatus,
            bank_name: queryBank,
          },
        });
        bufferList.push(data.data.buffer)
        skip = skip + take;
        setProgressExport((i / totalFile) * 100);
      }
      const zip = new JSZip();

      let i = 1;
      bufferList.forEach((file: any) => {
        zip.file(`Topup List Part ${i}.xlsx`, file.data);
        i = i + 1;
      });

      const content = await zip.generateAsync({ type: 'blob' });
      setTimeout(() => {
        saveAs(content, `Topup List ${moment().format("DD-MM-YYYY HH-mm-ss")}.zip`);
      }, 1000);
    } catch (err: any) {
      let errorDescription = '';
      if (err.response.data instanceof ArrayBuffer) {
        const decodedString = new TextDecoder().decode(
          new Uint8Array(err.response.data),
        );
        errorDescription = decodedString;
      } else {
        errorDescription = err.response.data.toString();
      }
      toast({
        description: errorDescription,
        ...defaultErrorToastProps,
      });
    } finally {
      setTimeout(() => {
        setLoading(false);
        setProgressExport(0)
        modalExport?.close()
      }, 1000);
    }
  }

  async function getListMerchant() {
    try {
      const response = await axios.get('/merchant', {
        params: {
          limit: 1000,
          offset: 0,
          only_production: true,
          q: '',
          menu: 'TOPUP',
        },
      });

      const merchants: any = response.data;
      setOptionsMerchant(
        Array.from(
          new Set(
            merchants.data.map((merchant: Merchant) => ({
              label: merchant.name,
              value: merchant.name,
            })),
          ),
        ),
      );
    } catch (err: any) {
      toast({
        description: err.toString(),
        ...defaultErrorToastProps,
      });
    }
  }

  useEffect(() => {
    getListMerchant();
    getListTransaction();
  }, []);

  useEffect(() => {
    if (isLoadedDataInit) {
      getListTransaction();
    }
  }, [page, limit]);

  useEffect(() => {
    if (isLoadedDataInit) {
      setPage(0);
      getListTransaction();
    }
  }, [q, queryMerchant, queryBank, queryStatus]);

  useEffect(() => {
    setOptionsBank(
      Array.from(
        new Set(
          list_transaction.data.map(
            (trx: TopupTransaction) => trx.pra_topup?.assign_payment_method.channel.name,
          ),
        ),
      ).map((bank_name) => ({ label: bank_name, value: bank_name })),
    );
  }, [list_transaction]);

  useEffect(() => {
    if (isLoadedDataInit) {
      if (range_date.length < 2) {
        return;
      }

      const start_date = range_date[0];
      const end_date = moment(range_date[1]);
      end_date.set({ h: 23, m: 59, s: 59 });

      const diff_day = end_date.diff(start_date, 'days');

      if (diff_day >= 90) {
        toast({
          description: 'Date cannot over than 3 month',
          ...defaultErrorToastProps,
        });
        setPage(0);
        setListTransaction({
          total: 0,
          data: [],
        });
        return;
      }

      setPage(0);
      getListTransaction();
    }
  }, [range_date]);

  return (
    <TemplateAuth admin={props.admin}>
      <Box flexDirection={{ base: 'column', md: 'row' }} gap={'20px'}>
        <Flex direction={'column'} gap={'20px'}>
          <PageStep
            items={[
              {
                label: 'Send Money',
                href: '/main',
              },
              {
                label: 'History Topup',
                href: '/main/saldo/topup',
              },
            ]}
          />
          <Flex justify={'space-between'}>
            <Text fontSize={'1.9em'} fontWeight={900}>
              History Topup
            </Text>
            {queryBank && queryStatus && queryMerchant && (
              <AButton
                onClick={() => {
                  setQ('');
                  setQueryStatus(''); // replace with the initial value of range_date
                  setQueryBank('');
                  setQueryMerchant(''); // replace with the initial value of queryBank
                }}
                bgColor={'white'}
                color={'#2394E5'}
                borderWidth={'1px'}
                borderColor={'#2394E5'}
                ml={2}
              >
                Clear all Query
              </AButton>
            )}
          </Flex>
          <ShadowContainer p={0}>
            <Flex
              direction={'column'}
              w={'100%'}
              gap={'12px'}
            >
              <Flex
                p={'12px'}
                justify={'space-between'}
                align={'center'}
                gap={'3px'}
              >
                <Flex direction={'column'} gap={'16px'}>
                  <Flex direction={'row'} gap={'12px'}>
                    <TableSearchFilter
                      query={q}
                      onQueryChange={handleQueryChange}
                      onDatesChange={setRangeDate}
                      dates={range_date}
                      placeholder={'Search partner reff'}
                      disabledDateFilter={true}
                      clearValue={q === ''}
                    />
                    <TableSearchFilter
                      query={queryMerchant}
                      onQueryChange={setQueryMerchant}
                      onDatesChange={setRangeDate}
                      dates={range_date}
                      enabledDropdownFilter={true}
                      placeholder={'All Merchant'}
                      options={optionsMerchant}
                      disabledDateFilter={true}
                      clearValue={queryMerchant === ''}
                    />
                    <TableSearchFilter
                      query={queryStatus}
                      onQueryChange={setQueryStatus}
                      onDatesChange={setRangeDate}
                      dates={range_date}
                      enabledDropdownFilter={true}
                      placeholder={'All Status'}
                      options={optionsStatus}
                      disabledDateFilter={true}
                      clearValue={queryStatus === ''}
                    />
                    <AButton
                      isLoading={loading}
                      bgColor={'white'}
                      leftIcon={
                        <img
                          src="/icons/filter-group-data.svg"
                          alt="Clear Icon"
                        />
                      }
                      onClick={() => setShowFilters(!showFilters)}
                    />
                  </Flex>
                  {showFilters && (
                    <Flex direction={'revert'} gap={'12px'}>
                      <TableSearchFilter
                        query={queryBank}
                        onQueryChange={setQueryBank}
                        onDatesChange={setRangeDate}
                        dates={range_date}
                        enabledDropdownFilter={true}
                        placeholder={'Payment Channel'}
                        options={optionsBank}
                        clearValue={queryBank === ''}
                      />
                    </Flex>
                  )}
                </Flex>
                <Flex>
                  <AButton
                    isLoading={loading}
                    onClick={exportList}
                    bgColor={'white'}
                    color={'#2394E5'}
                    borderWidth={'1px'}
                    borderColor={'#2394E5'}
                    ml={2}
                  >
                    Export
                  </AButton>
                </Flex>
              </Flex>
              <Flex
                borderRadius={'12px'}
                bg={'#FFF'}
                direction={'column'}
                gap={'12px'}
              >
                <XTable
                  loading={loading}
                  data={{
                    onRowClick(row: TopupTransaction) {
                      window.location.href = `/main/saldo/topup/${row.id}`;
                    },
                    header: [
                      {
                        label: 'Created At',
                        key: 'created_at',
                        renderValue(trx: TopupTransaction) {
                          return moment(trx.created_at).format(
                            'DD MMM YYYY HH:mm',
                          );
                        },
                      },
                      {
                        label: 'Transaction ID',
                        key: 'id',
                        renderValue(trx: TopupTransaction) {
                          return trx.id;
                        },
                      },
                      {
                        label: 'Partner Reff',
                        key: 'partner_reff',
                        renderValue(trx: TopupTransaction) {
                          return trx.partner_reff;
                        },
                      },
                      {
                        label: 'Merchant Name',
                        key: 'merchant',
                        renderValue(trx: TopupTransaction) {
                          return trx.merchant?.name || '-';
                        },
                      },
                      {
                        label: 'Amount Topup',
                        key: 'amount',
                        renderValue(trx: TopupTransaction) {
                          return currencyFormatter.format(trx.amount);
                        },
                      },
                      {
                        label: 'Fee',
                        key: 'topup_fee',
                        renderValue(trx: TopupTransaction) {
                          return currencyFormatter.format(trx.fee_final);
                        },
                      },
                      {
                        label: 'Aditional Fee',
                        key: 'aditional_fee_final',
                        renderValue(trx: TopupTransaction) {
                          return currencyFormatter.format(
                            trx.aditional_fee_final,
                          );
                        },
                      },
                      {
                        label: 'Fee Final',
                        key: 'topup_fee',
                        renderValue(trx: TopupTransaction) {
                          return currencyFormatter.format(
                            Number(trx.fee_final) +
                            Number(trx.aditional_fee_final),
                          );
                        },
                      },
                      {
                        label: 'Status',
                        key: 'status',
                        renderValue(trx: TopupTransaction) {
                          return trx.status === 'SUCCESS' ? (
                            <Badge colorScheme="green">Success</Badge>
                          ) : (
                            <Badge colorScheme="red">Failed</Badge>
                          );
                        },
                      },
                      {
                        label: 'Payment Gateway',
                        key: 'Payment Gateway',
                        renderValue(trx: TopupTransaction) {
                          return trx.pg_name || trx.pra_topup?.assign_payment_method?.pg.name;
                        },
                      },
                      {
                        label: 'Bank Name',
                        key: 'Bank Name',
                        renderValue(trx: TopupTransaction) {
                          return (
                            <div
                              style={{ display: 'flex', alignItems: 'center' }}
                            >
                              <img
                                src={`/logos/${trx.pra_topup?.assign_payment_method.channel.photo_file_name}`}
                                alt={`${trx.pra_topup?.assign_payment_method.channel.name} logo`}
                                style={{
                                  marginLeft: '12px',
                                  marginRight: '12px',
                                  width: '50px',
                                  height: '50px',
                                  objectFit: 'contain',
                                }}
                              />
                            </div>
                          );
                        },
                      },
                      {
                        label: 'Number Account',
                        key: 'bank_account',
                        renderValue(trx: TopupTransaction) {
                          return trx.virtual_account;
                        },
                      },
                    ],
                    data: list_transaction.data,
                  }}
                />
                <Flex p={'12px 18px'}>
                  <Pagination
                    page={page}
                    numberOfPages={total_page}
                    limit={limit}
                    onLimitChange={setLimit}
                    onPageChange={setPage}
                  />
                </Flex>
              </Flex>
            </Flex>
          </ShadowContainer>
        </Flex>
      </Box>
      <ModalExportLoading
        setOnModalReady={setModalExport}
        progressExport={progressExport}
      />
    </TemplateAuth>
  );
}
