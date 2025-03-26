import { AButton } from '@/components/button/AButton';
// import { currencyFormatter } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import {
  defaultErrorToastProps,
  defaultSuccessToastProps,
  IPagination,
} from '@/util';
import {
  Badge,
  Button,
  Flex,
  FormControl,
  Image,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalOverlay,
  Portal,
  Tag,
  Text,
  Tooltip,
  useDisclosure,
  useToast,
} from '@chakra-ui/react';
import axios from 'axios';
import { SendMoneyTransaction as Trx } from 'data-design/src/entity/SendMoneyTransaction.entity';
import moment from 'moment';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../cookies.util';
import { OptionData } from '@/components/form/interface';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { OnModalReady } from '@/components/modal/ModalInfo';
import { TabGeneral } from '@/components/tab-general/TabGeneral';
import { ActivityCore } from '@/components/activity-log/core';
import { ModalExportLoading } from '@/components/modal/ModalExportLoading';
// import { XForm } from '@/components/form/XForm';
// import { Type } from 'data-design/src/entity/AssignPaymentMethod.entity';
// import { ModalExportLoading } from '@/components/modal/ModalExportLoading';

export const getServerSideProps =
  generateGetServerSideProps('Daftar Transaksi Transfer');

export namespace SendMoneyTransactionData {
  export interface SummaryTransfer {
    total: number;
    volume: number;
  }
}

// interface SendMoneyTransaction extends Trx { }

export default function (props: WithAdminPageProps) {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const router = useRouter();
  // const { type } = router.query;

  const [loading, setLoading] = useState<boolean>(false);
  const [list_transaction, setListTransaction] = useState<any>({
    pagination: {},
    data: [],
  });
  const [summary, setSummary] =
    useState<SendMoneyTransactionData.SummaryTransfer>({
      total: 0,
      volume: 0,
    });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [q, setQ] = useState<string>('');
  const [queryBank, setQueryBank] = useState<string>('');
  const [queryStatus, setQueryStatus] = useState<string>('');
  const [querymerchantId, setQueryMerchantId] = useState<string>('');
  const [pg, setPg] = useState<string>('');
  const [pgList, setPGList] = useState<any>([]);
  const [statusCode, setStatusCode] = useState<any>([
    {
      label: 200,
      value: 200,
    },
    {
      label: 400,
      value: 400,
    },
    {
      label: 404,
      value: 404,
    },
    {
      label: 500,
      value: 500,
    },
  ]);
  const [queryStatusCode, setQueryStatusCode] = useState<any>();
  const [methodList, setMethodList] = useState<any>([
    {
      label: "GET",
      value: "GET"
    },
    {
      label: "POST",
      value: "POST"
    },
    {
      label: "PUT",
      value: "PUT"
    },
    {
      label: "DELETE",
      value: "DELETE"
    },
    {
      label: "OPTION",
      value: "OPTION"
    },
  ]);
  const [method, setMethod] = useState<string>('')
  const [statsList, setStatsList] = useState<any>([
    {
      label: "Success",
      value: "Success",
    },
    {
      label: "Pending",
      value: "Pending",
    },
    {
      label: "Error",
      value: "Error",
    },
  ]);
  const [queryStats, setQueryStats] = useState<string>('')
  const [active_tab, setActiveTab] = useState<any>('admin')

  const handlePgId = (newQuery: string) => {
    setPg(newQuery);
  }

  const handleQueryChange = (newQuery: string) => {
    setQ(newQuery.trim());
  };
  const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
  const [progressExport, setProgressExport] = useState<number>(0);
  const [optionsStatus] = useState<OptionData[]>([
    {
      label: 'ON_PROCESS',
      value: 'ON_PROCESS',
    },
    {
      label: 'FAILED',
      value: 'FAILED',
    },
    {
      label: 'SUCCESS',
      value: 'SUCCESS',
    },
  ]);

  const [optionsMerchant, setOptionsMerchant] = useState<
    { label: string; value: string }[]
  >([]);
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [range_date, setRangeDate] = useState<Date[]>([
      moment().startOf('year').toDate(),
      moment().endOf('year').toDate(),
    ]);
  const total_page = Math.ceil(list_transaction.pagination.total / limit);
  const toast = useToast();

  const FRAUD_VARIABLE = {
    UP: 95,
    DOWN: 75,
  };

  async function getListActivityLog() {
    setLoading(true);

    // if (!range_date[0] || !range_date[1]) {
    //   return;
    // }

    // if (moment(range_date[1]).diff(range_date[0], 'days') >= 90) {
    //   toast({
    //     description: 'Date cannot be over than 3 months',
    //     ...defaultErrorToastProps,
    //   });
    //   return;
    // }

    const params = {
      limit,
      offset: page * limit,
      q,
      merchant_id: querymerchantId,
      method,
      status_code: queryStatusCode,
      status: queryStats,
      start_date: moment(range_date[0]).format('YYYY-MM-DD'),
      end_date: moment(range_date[1]).format('YYYY-MM-DD'),
      // status: queryStatus,
      // bank_name: queryBank,
      // pg_name: pg
    };

    try {
      const response = await axios.get('/core-log', { params });
      setListTransaction(response.data);
      console.log(response.data)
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
      setIsLoadedDataInit(true);
    }
  }

  async function exportList() {
    setLoading(true);
    let url = '';

    if (active_tab === 'core') {
      url = 'core-log/export';
    }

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

    try {
      const totalData = list_transaction.pagination.total ?? 0;

      if (totalData === 0) {
        toast({
          description: 'No transactions found for export.',
          ...defaultErrorToastProps,
        });
      }

      modalExport?.open();
      const limitData: number | any = process.env.LIMIT_EXPORT_DATA ?? 2;
      const totalFile = Math.ceil(totalData / limitData);

      const take = parseInt(limitData);
      let skip = 0;

      const bufferList = [];
      for (let i = 1; i <= totalFile; i++) {
        const data = await axios.get(url, {
          params: {
            limit: take,
            offset: skip,
            q,
            merchant_id: querymerchantId,
            method,
            status_code: queryStatusCode,
            status: queryStats,
            start_date: moment(range_date[0]).format('YYYY-MM-DD'),
            end_date: moment(range_date[1]).format('YYYY-MM-DD'),
          },
        });
        bufferList.push(data.data.buffer);
        skip += take;
        setProgressExport((i / totalFile) * 100);
      }

      const zip = new JSZip();

      let i = 1;
      bufferList.forEach((file: any) => {
        zip.file(`Core Log Part ${i}.xlsx`, file.data);
        i = i + 1;
      });

      const content = await zip.generateAsync({ type: 'blob' });
      setTimeout(() => {
        saveAs(content, `Core Log ${moment().format('DD-MM-YYYY HH-mm-ss')}.zip`,);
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
          menu: 'ACTIVITIES LOG',
        },
      });

      const merchants: any = response.data;
      setOptionsMerchant(
        Array.from(
          new Set(
            merchants.data.map((merchant: Merchant) => ({
              label: merchant.name,
              value: merchant.id,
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

  async function getListPG() {
    try {
      const response = await axios.get('/master-pg');
      const options = response.data.map((item: { id: 0, name: '' }) => {
        return { label: item.name, value: item.name }
      })
      setPGList(options);
      if (response.data.length === 0) {
        toast({
          description: 'Data list PG tidak ditemukan atau tidak ada transaksi',
          ...defaultErrorToastProps,
        });
      }
    } catch (err: any) {
      console.log(err)
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    }
  }

  useEffect(() => {
    getListMerchant();
    getListActivityLog();
    getListPG();
  }, []);

  useEffect(() => {
    if (isLoadedDataInit) {
      getListActivityLog();
    }
  }, [page, limit]);

  useEffect(() => {
    if (isLoadedDataInit) {
      setPage(0);
      getListActivityLog();
    }
  }, [q, queryStatusCode, queryStatusCode, queryStats, method, querymerchantId]);

  useEffect(() => {
    if (isLoadedDataInit) {
      getListActivityLog();
    }
  }, [range_date]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Activities Log',
              href: '/main',
            },
          ]}
        />
        <Flex justify={'space-between'}>
          <Text fontSize={'1.9em'} fontWeight={900}>
            Activities Log
          </Text>
        </Flex>
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex p={'12px'} justify={'space-between'} align={'center'}>
              <Flex direction={'column'} gap={'16px'}>
                <Flex direction={'row'} gap={'12px'}>
                  <TableSearchFilter
                    query={q}
                    onQueryChange={handleQueryChange}
                    onDatesChange={setRangeDate}
                    dates={range_date}
                    placeholder={'EG. Success'}
                    disabledDateFilter={true}
                    clearValue={q === ''}
                  />
                  <TableSearchFilter
                    query={querymerchantId}
                    onQueryChange={setQueryMerchantId}
                    onDatesChange={setRangeDate}
                    dates={range_date}
                    enabledDropdownFilter={true}
                    placeholder={'All Merchant'}
                    options={optionsMerchant}
                    disabledDateFilter={true}
                    clearValue={querymerchantId === ''}
                  />
                  <TableSearchFilter
                    query={queryStatusCode}
                    onQueryChange={setQueryStatusCode}
                    onDatesChange={setRangeDate}
                    dates={range_date}
                    enabledDropdownFilter={true}
                    placeholder={'All Status'}
                    options={statusCode}
                    disabledDateFilter={true}
                    clearValue={queryStatusCode === ''}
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
                      query={method}
                      onQueryChange={setMethod}
                      onDatesChange={setRangeDate}
                      dates={range_date}
                      enabledDropdownFilter={true}
                      placeholder={'Method'}
                      options={methodList}
                      disabledDateFilter={true}
                      clearValue={method === ''}
                    />
                    <TableSearchFilter
                      query={queryStats}
                      onQueryChange={setQueryStats}
                      onDatesChange={setRangeDate}
                      dates={range_date}
                      enabledDropdownFilter={true}
                      placeholder={'Status'}
                      options={statsList}
                      clearValue={queryStats === ''}
                    />
                  </Flex>
                )}
              </Flex>
              <Flex gap={'12px'}>
                {queryBank && queryStatus && q && querymerchantId && (
                  <AButton
                    onClick={() => {
                      setQ('');
                      setQueryStatus(''); // replace with the initial value of range_date
                      setQueryBank('');
                      setQueryMerchantId(''); // replace with the initial value of queryBank
                    }}
                    bgColor={'white'}
                    color={'#2394E5'}
                    borderWidth={'1px'}
                    borderColor={'#2394E5'}
                  >
                    Clear All Query
                  </AButton>
                )}
                <AButton
                  isLoading={loading}
                  onClick={() => exportList()}
                  bgColor={'white'}
                  color={'#2394E5'}
                  borderWidth={'1px'}
                  borderColor={'#2394E5'}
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
              <TabGeneral
                active={active_tab}
                onChange={setActiveTab}
                tabs={[{
                label: 'Admin',
                key: 'admin',
                }, {
                label: 'Core',
                key: 'core'
                },]} />
                {
                  active_tab === 'admin' && <div></div>
                }
                {/* { active_tab === 'admin' && <ActivityCore 
                  data={list_transaction.data} 
                  page={page}
                  total_page={total_page}
                  limit={limit}
                  setLimit={setLimit}
                  setPage={setPage}
                  loading={loading}
                /> } */}
                { active_tab === 'core' && <ActivityCore 
                  data={list_transaction.data} 
                  page={page}
                  total_page={total_page}
                  limit={limit}
                  setLimit={setLimit}
                  setPage={setPage}
                  loading={loading}
                /> }
            </Flex>
          </Flex>
        </ShadowContainer>
      </Flex>
      <ModalExportLoading
        setOnModalReady={setModalExport}
        progressExport={progressExport}
      />
    </TemplateAuth>
  );
}
