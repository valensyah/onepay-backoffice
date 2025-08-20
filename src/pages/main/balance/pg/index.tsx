import { AButton } from '@/components/button/AButton';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { defaultErrorToastProps } from '@/util';
import axios from 'axios';
import { Flex, Text, useToast } from '@chakra-ui/react';
import moment from 'moment';
import { useCallback, useEffect, useState, useRef } from 'react';
import type { WithAdminPageProps } from '../../../../../cookies.util';
import { generateGetServerSideProps } from '../../../../../cookies.util';
import { BalanceCard } from '@/components/balance-card/BalanceCard';
import { ModalExportLoading } from '@/components/modal/ModalExportLoading';
import type { OnModalReady } from '@/components/modal/ModalInfo';
import JSZip from 'jszip';
import saveAs from 'file-saver';
import FieldInfo from '@/components/field-info/FieldInfo';

export const getServerSideProps = generateGetServerSideProps('balance-pg');

interface Options {
  label: string;
  value: string;
}

interface PGData {
  balance_data: {
    message: string;
    availableBalance: number;
    totalAvailableBalance?: number;
    holdBalance: number;
    pending?: number;
    balance?: {
      usableBalance: number;
      pendingBalance: number;
      totalBalance: number;
    };
    accountInfos?: {
      amount?: {
        value: number;
        currency: string;
      };
      holdAmount: {
        value: number;
        currency: string;
      };
    };
  };
  name: string;
  pg_code: string;
  pg_id: string;
  status: string;
  index: number;
}

interface BalancePG {
  data: PGData[];
  message: string;
  total: number;
}

export default function (props: WithAdminPageProps) {
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [availablePgs, setAvailablePgs] = useState<BalancePG>({
    data: [],
    total: 0,
    message: '',
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);

  // commnet this for now
  // const [optionPg, setOptionPg] = useState<Options>({
  //   label: "All PG",
  //   value: "",
  // });

  const [pgName, setPgName] = useState<string>('');
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate(),
  ]);
  const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
  const [progressExport, setProgressExport] = useState<number>(0);
  const total_page = Math.ceil(availablePgs.total / limit);
  const isMounted = useRef<boolean>(true);
  const toast = useToast();

  const totalAvailableBalance = availablePgs.data.reduce(
    (acc, curr) =>
      acc +
      (curr.balance_data?.availableBalance || 0) +
      (curr.balance_data.accountInfos?.amount?.value || 0),
    0
  );
  const totalPendingBalance = availablePgs.data.reduce(
    (acc, curr) =>
      acc +
      (curr.balance_data?.holdBalance || 0) +
      (curr.balance_data.accountInfos?.holdAmount?.value || 0),
    0
  );
  const options =
    availablePgs.data.map((item: PGData) => ({ label: item.name, value: item.pg_code })) ?? [];

  const getMerchantAvailableBalance = useCallback(async () => {
    setLoading(true);
    const params = {
      limit,
      offset: page * limit,
      pg_name: pgName ?? undefined,
    };

    try {
      const { data: response_data } = await axios.get('/balance/pg', { params });
      if (response_data.data.length === 0) {
        toast({
          description: 'Data tidak ditemukan atau tidak ada PG',
          ...defaultErrorToastProps,
        });
      }
      const newData = response_data.data.map((item: PGData, index: number) => ({
        ...item,
        index: index + 1 + page * limit,
      }));
      setAvailablePgs({
        data: newData ?? [],
        total: response_data.total,
        message: response_data.message,
      });
    } catch (err: unknown) {
      if (err instanceof Error) {
        alert(err.message);
      } else {
        alert('An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  }, [limit, page, pgName, toast]);

  const exportList = async () => {
    setLoading(true);

    try {
      if (availablePgs.total === 0) {
        toast({
          description: 'No PG found for export.',
          ...defaultErrorToastProps,
        });
      }
      modalExport?.open();
      const limitData = process.env.LIMIT_EXPORT_DATA ?? '10';
      const totalFile = Math.ceil(availablePgs.total / Number(limitData));

      const take = Number.parseInt(limitData, 10);
      let skip = 0;

      const bufferList = [];

      for (let i = 1; i <= totalFile; i++) {
        const data = await axios.get('/balance/pg/export', {
          params: {
            limit: take,
            offset: skip,
            pg_name: pgName ?? undefined,
          },
        });
        bufferList.push(data.data.buffer);
        skip = skip + take;
        setProgressExport((i / totalFile) * 100);
      }

      const zip = new JSZip();

      let i = 1;
      for (const file of bufferList) {
        zip.file(`PG Balance List Part ${i}.xlsx`, file.data);
        i = i + 1;
      }

      const content = await zip.generateAsync({ type: 'blob' });
      setTimeout(() => {
        saveAs(content, `Merchant Balance List ${moment().format('DD-MM-YYYY HH-mm-ss')}.zip`);
      }, 1000);
    } catch (err: unknown) {
      let errorDescription = 'An unexpected error occurred';
      if (err && typeof err === 'object' && 'response' in err) {
        const response = err.response as { data: unknown };
        if (response.data instanceof ArrayBuffer) {
          errorDescription = new TextDecoder().decode(new Uint8Array(response.data));
        } else if (response.data && typeof response.data.toString === 'function') {
          errorDescription = response.data.toString();
        }
      }
      toast({
        description: errorDescription,
        ...defaultErrorToastProps,
      });
    } finally {
      setTimeout(() => {
        setLoading(false);
        setProgressExport(0);
        modalExport?.close();
      }, 1000);
    }
  };

  useEffect(() => {
    getMerchantAvailableBalance();
  }, [getMerchantAvailableBalance]);

  useEffect(() => {
    if (isMounted.current) {
      isMounted.current = false;
      return;
    }
    setPage(0);
  }, [pgName]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Multi Biller',
              href: '/main',
            },
            {
              label: 'PG Balance',
              href: '/main/balance/pg',
            },
          ]}
        />
        <Flex justify={'space-between'}>
          <Text fontSize={'1.9em'} fontWeight={900}>
            PG Balance
          </Text>
        </Flex>
        <FieldInfo text="Pending Balance Volume. This balance information is retrieved from each biller or payment gateway API" />
        <ShadowContainer p={5}>
          <Flex
            direction={'row'}
            gap={6}
            justifyContent={'center'}
            alignItems={'center'}
            w={'100%'}
          >
            {/* <BalanceCard
              title="Available PG Balance"
              amount={totalAvailableBalance}
              infoText="Total available balance from all payment gateway"
            /> */}
            <BalanceCard
              title="Pending PG Balance"
              amount={totalPendingBalance}
              color="#1890FF"
              infoText="Total pending balance from all payment gateway"
            />
          </Flex>
        </ShadowContainer>
        <ShadowContainer p={5}>
          <Flex w={'100%'} gap={'12px'} justifyContent={'space-between'}>
            <TableSearchFilter
              query={pgName}
              dates={range_date}
              enabledDropdownFilter={false}
              placeholder={'All PG'}
              onQueryChange={setPgName}
              options={options}
              disabledDateFilter={true}
              clearValue={pgName === ''}
            />
            <AButton
              isLoading={loading}
              onClick={exportList}
              bgColor={'white'}
              color={'#2394E5'}
              borderWidth={'1px'}
              borderColor={'#2394E5'}
            >
              Export
            </AButton>
          </Flex>
        </ShadowContainer>
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex borderRadius={'12px'} bg={'#FFF'} direction={'column'} gap={'12px'}>
              <XTable
                loading={loading}
                data={{
                  header: [
                    {
                      label: 'No',
                      key: 'id',
                      renderValue(item: PGData) {
                        return item?.index;
                      },
                    },
                    {
                      label: 'PG Name',
                      key: 'pg_name',
                      renderValue(item: PGData) {
                        return item?.name;
                      },
                    },
                    {
                      label: 'Available Balance PG',
                      key: 'available_balance_pg',
                      renderValue(item: PGData) {
                        return Intl.NumberFormat('id-ID', {
                          style: 'currency',
                          currency: 'IDR',
                          currencyDisplay: 'symbol',
                        }).format(
                          item?.balance_data?.availableBalance ||
                            item?.balance_data?.totalAvailableBalance ||
                            item?.balance_data?.accountInfos?.amount?.value ||
                            item?.balance_data?.balance?.usableBalance ||
                            Number(item?.balance_data?.balance) || 0
                        );
                      },
                    },
                    {
                      label: 'Pending Balance PG',
                      key: 'pending_balance_pg',
                      renderValue(item: PGData) {
                        return Intl.NumberFormat('id-ID', {
                          style: 'currency',
                          currency: 'IDR',
                          currencyDisplay: 'symbol',
                        }).format(
                          item?.balance_data?.holdBalance ||
                            item?.balance_data?.accountInfos?.holdAmount?.value ||
                            item?.balance_data?.balance?.pendingBalance ||
                            Number(item.balance_data?.pending) ||
                            0
                        );
                      },
                    },
                  ],
                  data: availablePgs.data,
                }}
              />
              <Flex p={'12px 18px'}>
                <Pagination
                  page={page}
                  numberOfPages={total_page}
                  limit={limit}
                  onLimitChange={(newLimit) => {
                    setLimit(newLimit);
                  }}
                  onPageChange={(newPage) => {
                    setPage(newPage);
                  }}
                />
              </Flex>
            </Flex>
          </Flex>
        </ShadowContainer>
      </Flex>
      <ModalExportLoading setOnModalReady={setModalExport} progressExport={progressExport} />
    </TemplateAuth>
  );
}
