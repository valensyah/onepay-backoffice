import { AButton } from '@/components/button/AButton';
import { DashboardCard } from '@/components/dashboard-card/DashboardCard';
import { XForm } from '@/components/form/XForm';
import { currencyFormatter, numberFormatter } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { defaultErrorToastProps, IPagination, openExcelBuffer } from '@/util';
import { Badge, Box, Flex, Image, Skeleton, Text, useToast } from '@chakra-ui/react';
import axios from 'axios';
import { VoidRefund, VoidRefundType } from 'data-design/src/entity/VoidRefund.entity';
import moment from 'moment-timezone';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../cookies.util';
import { Transaction } from 'data-design/src/entity/Transaction.entity';
import { SummaryCard } from '@/components/summary-card/SummaryCard';
import saveAs from 'file-saver';
import JSZip from 'jszip';
import { OnModalReady } from '@/components/modal/ModalInfo';
import { ModalExportLoading } from '@/components/modal/ModalExportLoading';

export const getServerSideProps = generateGetServerSideProps('Void & Refund');

export namespace VoidRefundData {
  export interface SummaryVoidRefund {
    void_total_sendmoney: number;
    void_total_transaction: number;
    refund_total_sendmoney: number;
    refund_total_transaction: number;
  }
}

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState<boolean>(false);
  const [list_transaction, setListVoidRefund] = useState<any>({
    pagination: {},
    data: [],
  });
  const [summary, setSummary] = useState<VoidRefundData.SummaryVoidRefund>({
    void_total_sendmoney: 0,
    void_total_transaction: 0,
    refund_total_sendmoney: 0,
    refund_total_transaction: 0,
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [type, setType] = useState<string>('');
  const [typeTrans, setTypeTrans] = useState<string>('');
  const [q, setQ] = useState<string>('');
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate(),
  ]);
  const total_page = Math.ceil((list_transaction.pagination.total || 0) / limit);
  const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
  const [progressExport, setProgressExport] = useState<number>(0);

  const listTypeTrans = [
    { label: 'TRANSACTION', value: 'TRANSACTION' },
    { label: 'TRANSFER', value: 'TRANSFER' },
  ];

  const listType = [
    { label: 'VOID', value: 'VOID' },
    { label: 'REFUND', value: 'REFUND' },
  ];

  function formatDateForAPI(date: any) {
    const formattedDate = moment(date).format('YYYY-MM-DD');
    return moment.tz(formattedDate, 'YYYY-MM-DD', 'Asia/Jakarta').startOf('day').toISOString();
  }

  function formatEndDateForAPI(date: any) {
    const formattedDate = moment(date).format('YYYY-MM-DD');
    return moment.tz(formattedDate, 'YYYY-MM-DD', 'Asia/Jakarta').endOf('day').toISOString();
  }

  async function getListVoidRefund() {
    setLoading(true);
    try {
      const startDate = moment(range_date[0]).format('YYYY-MM-DD');
      const endDate = moment(range_date[1]).format('YYYY-MM-DD');

      setListVoidRefund(
        (
          await axios.get('/void-refund', {
            params: {
              limit,
              offset: page * limit,
              start_date: formatDateForAPI(startDate),
              end_date: formatEndDateForAPI(endDate),
              search: q,
              type: type,
              according_to: typeTrans,
            },
          })
        ).data
      );
    } catch (err: any) {
      toast({
        description: err.toString(),
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top',
      });
    } finally {
      setLoading(false);
    }
  }

  async function init() {
    setLoading(true);
    try {
      const startDate = moment(range_date[0]).format('YYYY-MM-DD');
      const endDate = moment(range_date[1]).format('YYYY-MM-DD');

      setSummary(
        (
          await axios.get('/void-refund-summary', {
            params: {
              start_date: formatDateForAPI(startDate),
              end_date: formatEndDateForAPI(endDate),
              search: q,
              type: type,
              according_to: typeTrans,
            },
          })
        ).data
      );
    } catch (err: any) {
      toast({
        description: err.toString(),
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top',
      });
    } finally {
      setLoading(false);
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

    try {
      const totalData = list_transaction.pagination.total ?? 0;

      if (totalData === 0) {
        console.log(process.env.LIMIT_EXPORT_DATA ?? 25000);
        toast({
          description: 'No transactions found for export.',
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
        const data = await axios.get('/void-refund/export', {
          params: {
            limit,
            offset: page * limit,
            start_date: range_date[0],
            end_date: range_date[1],
            search: q,
            type: type,
            according_to: typeTrans,
          },
        });

        bufferList.push(data.data.buffer);
        skip = skip + take;
        setProgressExport((i / totalFile) * 100);
      }

      const zip = new JSZip();

      let i = 1;
      bufferList.forEach((file: any) => {
        zip.file(`Void Refund List Part ${i}.xlsx`, file.data);
        i = i + 1;
      });

      const content = await zip.generateAsync({ type: 'blob' });
      setTimeout(() => {
        saveAs(content, `Void Refund List ${moment().format('DD-MM-YYYY HH-mm-ss')}.zip`);
      }, 1000);
    } catch (err: any) {
      let errorDescription = '';
      if (err.response.data instanceof ArrayBuffer) {
        const decodedString = new TextDecoder().decode(new Uint8Array(err.response.data));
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
        setProgressExport(0);
        modalExport?.close();
      }, 1000);
    }
  }

  // Add a ref to track when search params change to prevent duplicate API calls
  const isFirstRender = useRef(true);

  // Handle search param changes (q, type, typeTrans)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    // Reset page to 0 when search params change, but don't fetch data yet
    setPage(0);
    // The data fetching will happen in the other useEffect when page changes
  }, [q, type, typeTrans]);

  // Main effect for fetching data
  useEffect(() => {
    init();
    getListVoidRefund();
  }, [page, limit, q, type, typeTrans, range_date]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Void & Refund',
            },
          ]}
        />
        <Flex justify={'space-between'}>
          <Text fontSize={'1.9em'} color={'black'} fontWeight={900}>
            Void & Refund
          </Text>
        </Flex>
        <Flex gap={'18px'}>
          <SummaryCard
            title="Void"
            description="Cancelling a transaction before process payment"
            transactionCount={summary.void_total_transaction}
            sendMoneyCount={summary.void_total_sendmoney}
            bgColor="#FFE5E5"
            type="void"
          />
          <SummaryCard
            title="Refund"
            description="Refunding funds after a completed transaction"
            transactionCount={summary.refund_total_transaction}
            sendMoneyCount={summary.refund_total_sendmoney}
            bgColor="#E5F6FF"
            type="refund"
          />
        </Flex>
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex p={'12px'} gap={'10px'} align={'center'}>
              <TableSearchFilter
                query={q}
                onQueryChange={setQ}
                dates={range_date}
                onDatesChange={setRangeDate}
                disabledDateFilter={true}
              />
              <TableSearchFilter
                query={typeTrans}
                onQueryChange={setTypeTrans}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={'Type Transaction'}
                options={listTypeTrans}
                disabledDateFilter={true}
                clearValue={typeTrans === ''}
              />
              <TableSearchFilter
                query={type}
                onQueryChange={setType}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={'Search by Status'}
                options={listType}
                clearValue={type === ''}
              />
              <AButton
                isLoading={loading}
                onClick={() => exportList()}
                bgColor={'white'}
                color={'#2394E5'}
                borderWidth={'1px'}
                borderColor={'#2394E5'}
                // disabled={list_transaction.data.length === 0}
              >
                Export
              </AButton>
            </Flex>
            <Flex borderRadius={'12px'} bg={'#FFF'} direction={'column'} gap={'12px'}>
              <XTable
                loading={loading}
                data={{
                  onRowClick(row: any) {},
                  header: [
                    {
                      label: 'No',
                      key: 'id',
                      renderValue(transaction: any) {
                        return transaction.id;
                      },
                    },
                    {
                      label: 'Identifier ID',
                      key: 'transaction_identifier_id',
                      renderValue(transaction: any) {
                        return transaction.transaction_identifier_id ?? '-';
                      },
                    },
                    {
                      label: 'Partner Reff',
                      key: 'partner_reff',
                      renderValue(transaction: any) {
                        return transaction.ts_partner_reff || transaction.sm_partner_reff || '-';
                      },
                    },
                    {
                      label: 'Void/Refund Date',
                      key: 'created_at',
                      renderValue(transaction: any) {
                        return moment(transaction.created_at).format('DD-MM-YYYY HH:mm');
                      },
                    },
                    {
                      label: 'Merchant Name',
                      key: 'merchant_name',
                      renderValue(transaction: any) {
                        return transaction.ts_merchant_name || transaction.sm_merchant_name || '-';
                      },
                    },
                    {
                      label: 'Type',
                      key: 'type',
                      renderValue(transaction: any) {
                        return transaction.transaction_id ? 'TRANSACTION' : 'TRANSFER';
                      },
                    },
                    {
                      label: 'VOID/REFUND',
                      key: 'type',
                      renderValue(transaction: any) {
                        const getStatusStyle = (status: VoidRefundType) => {
                          switch (status) {
                            case 'VOID':
                              return <Badge colorScheme={'red'}>VOID</Badge>;
                            case 'REFUND':
                              return <Badge colorScheme={'purple'}>REFUND</Badge>;
                            default:
                              return <Badge colorScheme={'gray'}>UNKNOWN</Badge>;
                          }
                        };
                        return getStatusStyle(transaction.type);
                      },
                    },
                    {
                      label: 'Amount',
                      key: 'transaction_amount',
                      renderValue(transaction: any) {
                        const amount = transaction.transaction_amount || transaction.sm_amount;
                        return amount ? currencyFormatter.format(parseFloat(amount)) : '-';
                      },
                    },
                    {
                      label: 'Fee',
                      key: 'fee',
                      renderValue(transaction: any) {
                        const fee = transaction.transaction_fee_final || transaction.sm_fee_final;
                        return fee ? currencyFormatter.format(parseFloat(fee)) : '-';
                      },
                    },
                    {
                      label: 'Additional Fee',
                      key: 'additional_fee',
                      renderValue(transaction: any) {
                        const additionalFee = transaction.transaction_aditional_fee_final || transaction.sm_aditional_fee_final;
                        return additionalFee ? currencyFormatter.format(parseFloat(additionalFee)) : '-';
                      },
                    },
                    {
                      label: 'Net Amount',
                      key: 'net_amount',
                      renderValue(transaction: any) {
                        const amount = parseFloat(transaction.transaction_amount || transaction.sm_amount || 0);
                        const fee = parseFloat(transaction.transaction_fee_final || transaction.sm_fee_final || 0);
                        const additionalFee = parseFloat(transaction.transaction_aditional_fee_final || transaction.sm_aditional_fee_final || 0);
                        const netAmount = amount - fee - additionalFee;
                        return netAmount > 0 ? currencyFormatter.format(netAmount) : '-';
                      },
                    },
                    {
                      label: 'Notes',
                      key: 'notes',
                      renderValue(transaction: VoidRefund) {
                        return transaction.notes;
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
      <ModalExportLoading setOnModalReady={setModalExport} progressExport={progressExport} />
    </TemplateAuth>
  );
}
