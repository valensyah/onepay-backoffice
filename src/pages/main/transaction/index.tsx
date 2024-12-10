import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { currencyFormatter } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import {
  IPagination,
  defaultErrorToastProps,
  defaultSuccessToastProps,
  openExcelBuffer,
} from '@/util';
import {
  Badge,
  Flex,
  GridItem,
  Modal,
  ModalContent,
  ModalOverlay,
  Text,
  useToast,
  Image,
  ModalCloseButton,
  FormControl,
  ModalBody,
  ModalFooter,
  Button,
  Tooltip,
  useDisclosure,
  Portal,
} from '@chakra-ui/react';
import axios from 'axios';
import { Transaction as Trx } from 'data-design/src/entity/Transaction.entity';
import { FraudStatus } from 'data-design/src/entity/Transaction.entity';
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
import { ModalInfo, OnModalReady } from "@/components/modal/ModalInfo";
import { ModalExportLoading } from '@/components/modal/ModalExportLoading';


export const getServerSideProps =
  generateGetServerSideProps('Daftar Transaksi');

export namespace TransactionData {
  export interface detailSummary {
    count: number;
    vol: number;
    vol_final: number;
  }
  export interface SummaryTransaction {
    volume_paid: detailSummary;
    volume_unpaid: detailSummary;
    volume_settled: detailSummary;
    volume_expired?: detailSummary;
    volume_failed: detailSummary;
  }
}

interface Transaction extends Trx {
  item_qty?: number;
}

export default function (props: WithAdminPageProps) {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false)
  const router = useRouter();
  const { type } = router.query;
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [queryStatus, setQueryStatus] = useState<string>('');
  const [loading_resend_webhook, setLoadingResendWebhook] = useState<boolean>(false);
  const [loading_update_status, setLoadingUpdateStatus] = useState<boolean>(false);
  const [loading_fraud_status, setLoadingFraudStatus] = useState<boolean>(false);
  const [queryMerchant, setQueryMerchant] = useState<string>('');
  const [callback_url, setCallbackUrl] = useState<string>('');
  const [fraud_description, setFraudTransaction] = useState<string>('');
  const [list_transaction, setListTransaction] = useState<
    IPagination<Transaction>
  >({
    total: 0,
    data: [],
  });
  const [transaction, setTransaction] = useState<Transaction>({} as any);

  const modalResend = useDisclosure();
  const modalUpdate = useDisclosure();
  const modalFraud = useDisclosure();
  const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
  const [progressExport, setProgressExport] = useState<number>(0);

  const [optionsStatus] = useState<OptionData[]>([
    {
      label: 'PAID & SETTLED',
      value: 'SETTLED',
    },
    {
      label: 'PAID',
      value: 'PAID',
    },
    {
      label: 'UNPAID',
      value: 'UNPAID',
    },
    {
      label: 'EXPIRED',
      value: 'EXPIRED',
    },
    {
      label: 'FAILED',
      value: 'FAILED',
    },
  ]);
  const [optionsMerchant, setOptionsMerchant] = useState<
    { label: string; value: string }[]
  >([]);
  const DEFAULT_DETAIL_SUMMARY: TransactionData.detailSummary = {
    count: 0,
    vol: 0,
    vol_final: 0,
  };
  const DEFAULT_SUMMARY_TRANSACTION: TransactionData.SummaryTransaction = {
    volume_paid: { ...DEFAULT_DETAIL_SUMMARY },
    volume_unpaid: { ...DEFAULT_DETAIL_SUMMARY },
    volume_settled: { ...DEFAULT_DETAIL_SUMMARY },
    volume_expired: { ...DEFAULT_DETAIL_SUMMARY },
    volume_failed: { ...DEFAULT_DETAIL_SUMMARY },
  };
  const [summary, setSummary] = useState<TransactionData.SummaryTransaction>(
    DEFAULT_SUMMARY_TRANSACTION,
  );

  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [q, setQ] = useState<string>('');
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate(),
  ]);
  const total_page = Math.ceil(list_transaction.total / limit);
  const toast = useToast();

  const FRAUD_VARIABLE = {
    UP: 95,
    DOWN: 75,
  };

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

    try {
      const response = await axios.get('/transaction', {
        params: {
          limit,
          offset: page * limit,
          type,
          start_date: moment(range_date[0]).format('YYYY-MM-DD'),
          end_date: moment(range_date[1]).format('YYYY-MM-DD'),
          id: q,
          merchant_name: queryMerchant,
          status: queryStatus,
        },
      });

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

      modalExport?.open()
      const limitData: number | any = process.env.LIMIT_EXPORT_DATA ?? 25000;
      const totalFile = Math.ceil(totalData / limitData);

      const take = parseInt(limitData);
      let skip = 0;

      const bufferList = [];

      for (let i = 1; i <= totalFile; i++) {
        const data = await axios.get('/transaction/export', {
          params: {
            limit: take,
            offset: skip,
            type,
            start_date: moment(range_date[0]).format('YYYY-MM-DD'),
            end_date: moment(range_date[1]).format('YYYY-MM-DD'),
            id: q,
            merchant_name: queryMerchant,
            status: queryStatus,
          },
        });

        bufferList.push(data.data.buffer)
        skip = skip + take;
        setProgressExport((i / totalFile) * 100);
      }

      const zip = new JSZip();

      let i = 1;
      bufferList.forEach((file: any) => {
        zip.file(`Transaction List Part ${i}.xlsx`, file.data);
        i = i + 1;
      });

      const content = await zip.generateAsync({ type: 'blob' });
      setTimeout(() => {
        saveAs(content, `Transaction List ${moment().format("DD-MM-YYYY HH-mm-ss")}.zip`);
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

  async function updateStatusTransaction(transaction: Transaction) {
    setLoadingUpdateStatus(true);
    try {
      await axios.put(`/check-status/transaction/${transaction.id}`, {
        callback_url: callback_url,
        merchant_id: transaction.merchant.id,
      });
      toast({
        description: 'Update Status Success',
        ...defaultSuccessToastProps,
      });
      modalUpdate.onClose();
      getListTransaction();
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingUpdateStatus(false);
    }
  }

  async function updateFraudStatus(transaction: Transaction) {
    setLoadingFraudStatus(true);
    try {
      await axios.put(`/fraud/transaction/${transaction.id}`, {
        fraud_description: fraud_description,
        merchant_id: transaction.merchant.id,
      });
      toast({
        description: 'Report fraud Success',
        ...defaultSuccessToastProps,
      });
      modalFraud.onClose();
      setFraudTransaction('');
      getListTransaction();
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingFraudStatus(false);
    }
  }

  async function resendWebhookTransaction(transaction: Transaction) {
    setLoadingResendWebhook(true);
    try {
      await axios.put(`/resend-webhook/transaction/${transaction.id}`, {
        callback_url: callback_url,
        merchant_id: transaction.merchant.id,
      });
      toast({
        description: 'Resend Webhook Success',
        ...defaultSuccessToastProps,
      });
      modalResend.onClose();
      getListTransaction();
    } catch (err: any) {
      if (err.response && err.response.data) {
        toast({
          description: err.response.data.toString(),
          ...defaultErrorToastProps,
        });
      } else {
        // Handle the case where err.response or err.response.data is undefined
        toast({
          description: 'An error occurred',
          ...defaultErrorToastProps,
        });
      }
    } finally {
      setLoadingResendWebhook(false);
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
          menu: 'TRANSACTION',
        },
      });

      // setListMerchant(response.data);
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
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    }
  }

  const TransactionGridItem = ({ text, count }: { text: string, count: any }) => (
    <GridItem>
      {text} Transaction{' '}
      <Text fontWeight="bold" as="span">
        {count}
      </Text>
    </GridItem>
  );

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
  }, [q, queryMerchant, queryStatus]);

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
        setSummary({
          volume_paid: {
            count: 0,
            vol: 0,
            vol_final: 0,
          },
          volume_unpaid: {
            count: 0,
            vol: 0,
            vol_final: 0,
          },
          volume_settled: {
            count: 0,
            vol: 0,
            vol_final: 0,
          },
          volume_failed: {
            count: 0,
            vol: 0,
            vol_final: 0,
          },
        });
        return;
      }

      setPage(0);
      getListTransaction();
    }
  }, [range_date]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Transaction',
            },
          ]}
        />
        <Flex justify={'space-between'}>
          <Text fontSize={'1.9em'} fontWeight={900}>
            Transaction
          </Text>
        </Flex>
        <Portal>
          {modalResendWebhook(transaction)}
          {modalUpdateStatus(transaction)}
          {modalFraudReport(transaction)}
        </Portal>
        {/* <Box bgColor={'white'} borderRadius={10}>
          <Flex gap={'18px'}>
            <DashboardCard
              leftAlign
              title={'Total Volume Paid Transaction'}
              description={currencyFormatter.format(
                summary.volume_paid.vol_final,
              )}
              cleanBg
              color="black"
            />
            <DashboardCard
              leftAlign
              title={'Total Volume Settled Transaction'}
              description={currencyFormatter.format(
                summary.volume_settled.vol_final,
              )}
              cleanBg
              color="black"
            />
          </Flex>
          <Grid
            margin={0}
            templateColumns="repeat(6, 1fr)"
            bgColor={'#E70000'}
            color={'white'}
            borderBottomLeftRadius={10}
            borderBottomRightRadius={10}
            padding={2}
            textAlign={'center'}
          >
            <TransactionGridItem text="Total" count={list_transaction.total} />
            <TransactionGridItem
              text="Paid"
              count={summary.volume_paid.count}
            />
            <TransactionGridItem
              text="Settled"
              count={summary.volume_settled.count}
            />
            <TransactionGridItem
              text="Unpaid"
              count={summary.volume_unpaid.count}
            />
            <TransactionGridItem
              text="Expired"
              count={summary.volume_expired?.count}
            />
            <TransactionGridItem
              text="Failed"
              count={summary.volume_failed?.count}
            />
          </Grid>
        </Box> */}
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex p={'12px'} align={'center'} gap={'10px'}>
              <TableSearchFilter
                query={q}
                onQueryChange={handleQueryChange}
                onDatesChange={setRangeDate}
                placeholder="Search "
                dates={range_date}
                disabledDateFilter={true}
                enableTooltip={true}
                tooltipText="Search by ID, Identifier ID, Partner Reff, VA, or Customer Name"
              />
              <TableSearchFilter
                query={queryMerchant}
                onQueryChange={setQueryMerchant}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={'Merchant'}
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
                placeholder={'Status'}
                options={optionsStatus}
                clearValue={queryStatus === ''}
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
            <Flex
              borderRadius={'12px'}
              bg={'#FFF'}
              direction={'column'}
              gap={'12px'}
            >
              <XTable
                loading={loading}
                data={{
                  onRowClick(row: Transaction) {
                    window.location.href = `/main/transaction/${row.id}`;
                  },
                  header: [
                    /*{
                  label: 'Fraud Status',
                  key: 'fraud_status',
                  renderValue(trx: Transaction) {
                    if (trx.transaction_fds) {
                      if (trx.transaction_fds.merchant_frequency_increase_rate >= FRAUD_VARIABLE.UP || trx.transaction_fds.merchant_volume_daily >= FRAUD_VARIABLE.UP || trx.transaction_fds.merchant_volume_increase_rate >= FRAUD_VARIABLE.UP || trx.transaction_fds.merchant_volume_monthly >= FRAUD_VARIABLE.UP || trx.transaction_fds.customer_frequency_hourly >= FRAUD_VARIABLE.UP || trx.transaction_fds.customer_frequency_increase_rate >= FRAUD_VARIABLE.UP || trx.transaction_fds.customer_valume_daily >= FRAUD_VARIABLE.UP || trx.transaction_fds.customer_volume_increase_rate >= FRAUD_VARIABLE.UP || trx.transaction_fds.customer_velocity >= FRAUD_VARIABLE.UP || trx.transaction_fds.customer_location_whitelist >= FRAUD_VARIABLE.UP) {
                        return (
                          <Flex
                            bg={'#FFE5E5'}
                            maxWidth={'fit-content'}
                            p={'6px'}
                            color={'#FF3B3B'}
                          >
                            Fraud
                          </Flex>
                        );
                      } else if ((trx.transaction_fds.merchant_frequency_increase_rate <= FRAUD_VARIABLE.UP && trx.transaction_fds.merchant_frequency_increase_rate >= FRAUD_VARIABLE.DOWN) || (trx.transaction_fds.merchant_volume_daily <= FRAUD_VARIABLE.UP && trx.transaction_fds.merchant_volume_daily >= FRAUD_VARIABLE.DOWN) || (trx.transaction_fds.merchant_volume_increase_rate <= FRAUD_VARIABLE.UP && trx.transaction_fds.merchant_volume_increase_rate >= FRAUD_VARIABLE.DOWN) || (trx.transaction_fds.merchant_volume_monthly <= FRAUD_VARIABLE.UP && trx.transaction_fds.merchant_volume_monthly >= FRAUD_VARIABLE.DOWN) || (trx.transaction_fds.customer_frequency_hourly <= FRAUD_VARIABLE.UP && trx.transaction_fds.customer_frequency_hourly >= FRAUD_VARIABLE.DOWN) || (trx.transaction_fds.customer_frequency_increase_rate <= FRAUD_VARIABLE.UP && trx.transaction_fds.customer_frequency_increase_rate >= FRAUD_VARIABLE.DOWN) || (trx.transaction_fds.customer_valume_daily <= FRAUD_VARIABLE.UP && trx.transaction_fds.customer_valume_daily >= FRAUD_VARIABLE.DOWN) || (trx.transaction_fds.customer_volume_increase_rate <= FRAUD_VARIABLE.UP && trx.transaction_fds.customer_volume_increase_rate >= FRAUD_VARIABLE.DOWN) || (trx.transaction_fds.customer_velocity <= FRAUD_VARIABLE.UP && trx.transaction_fds.customer_velocity >= FRAUD_VARIABLE.DOWN) || (trx.transaction_fds.customer_location_whitelist <= FRAUD_VARIABLE.UP && trx.transaction_fds.customer_location_whitelist >= FRAUD_VARIABLE.DOWN)) {
                        return (
                          <Flex
                            bg={'#FFF8E5'}
                            maxWidth={'fit-content'}
                            p={'6px'}
                            color={'#FF8800'}
                          >
                            Potential Fraud
                          </Flex>
                        );
                      } else {
                        return (
                          <Flex
                            bg={'#E3FFF1'}
                            maxWidth={'fit-content'}
                            p={'6px'}
                            color={'#06C270'}
                          >
                            Normal
                          </Flex>
                        );
                      }
                    }
                  }
                },*/ {
                      label: 'Transaction ID',
                      key: 'id',
                    },
                    {
                      label: 'Fraud Status',
                      key: 'fraud_status',
                      renderValue(trx: Transaction) {
                        const getStatusStyle = (fraud_status: string) => {
                          switch (fraud_status) {
                            case 'NORMAL':
                              return <Badge colorScheme="green">Normal</Badge>;
                            case 'FRAUD_DETECTED':
                              return <Badge colorScheme="red">Fraud Detected</Badge>;
                            default:
                              return <Badge>UNKNOWN</Badge>;
                          }
                        };

                        return getStatusStyle(trx.fraud_status);
                      },
                    },
                    {
                      label: 'Identifier ID',
                      key: 'identifier_id',
                      renderValue(trx: Transaction) {
                        return trx.identifier_id;
                      },
                    },
                    {
                      label: 'Partner Reff',
                      key: 'partner_reff',
                      renderValue(trx: Transaction) {
                        return trx.partner_reff ?? '-';
                        // let dataJSON;

                        // if (trx.data_qris.length > 0) {
                        //   dataJSON =
                        //     trx.data_qris[0].transaction_id_third_party;
                        // } else if (trx.data_ewallet.length > 0) {
                        //   dataJSON =
                        //     trx.data_ewallet[0].transaction_id_third_party;
                        // } else if (trx.data_virtual_account.length > 0) {
                        //   dataJSON =
                        //     trx.data_virtual_account[0]
                        //       .transaction_id_third_party;
                        // } else if (trx.data_ovo.length > 0) {
                        //   dataJSON = trx.data_ovo[0].transaction_id_third_party;
                        // }

                        // let parseAfter = dataJSON
                        //   ? JSON.parse(dataJSON)
                        //   : null;
                        // return parseAfter && parseAfter.partner_reff
                        //   ? parseAfter.partner_reff
                        //   : '-';
                      },
                    },
                    {
                      label : 'Reference ID Third Party',
                      key : 'reference_id_third_party',
                      renderValue(trx: Transaction) {
                        let dataJSON;

                        if (trx.data_qris.length > 0) {
                          dataJSON = trx.data_qris[0].reference_id_third_party;
                        } else if (trx.data_ewallet.length > 0) {
                          dataJSON = trx.data_ewallet[0].reference_id_third_party;
                        } else if (trx.data_virtual_account.length > 0) {
                          dataJSON = trx.data_virtual_account[0].reference_id_third_party;
                        } else if (trx.data_ovo.length > 0) {
                          dataJSON = trx.data_ovo[0].reference_id_third_party;
                        }

                        return dataJSON ?? '-';
                      }
                    },
                    {
                      label: 'Payment Type',
                      key: 'method',
                      renderValue(trx: Transaction) {
                        if (trx.data_qris.length > 0) {
                          return 'QRIS';
                        }
                        else if (trx.data_ewallet.length > 0) {
                          return 'E-Wallet';
                        }
                        else if (trx.data_ovo.length > 0) {
                          return 'OVO';
                        }
                        else if (trx.data_virtual_account.length > 0) {
                          return `${trx.type?.assign_payment_method?.channel?.name?.toUpperCase()
                            } - ${trx.data_virtual_account[0].virtual_account_number
                            }`;
                        } else {
                          // Handle the case where the properties are undefined
                          return 'Data not available';
                        }
                      },
                    },
                    {
                      label: 'Amount',
                      key: 'amount',
                      renderValue(trx: Transaction) {
                        return currencyFormatter.format(trx.amount);
                      },
                    },
                    {
                      label: 'Fee',
                      key: 'fee',
                      renderValue(trx: Transaction) {
                        return currencyFormatter.format(trx.fee_final);
                      },
                    },
                    {
                      label: 'Aditional Fee',
                      key: 'aditional_fee',
                      renderValue(trx: Transaction) {
                        return currencyFormatter.format(
                          trx.aditional_fee_final,
                        );
                      },
                    },
                    {
                      label: 'Fee Final',
                      key: 'total_fee',
                      renderValue(trx: Transaction) {
                        return currencyFormatter.format(
                          Number(trx.fee_final) +
                          Number(trx.aditional_fee_final),
                        );
                      },
                    },
                    {
                      label: 'Merchant',
                      key: 'merchant',
                      renderValue(trx: Transaction) {
                        return trx.merchant.name;
                      },
                    },
                    {
                      label: 'Date Created',
                      key: 'created_at',
                      renderValue(trx: Transaction) {
                        return moment(trx.created_at).format(
                          'YYYY-MM-DD HH:mm',
                        );
                      },
                    },
                    {
                      label: 'Status',
                      key: 'status',
                      renderValue(trx: Transaction) {
                        const getStatusStyle = (status: string) => {
                          switch (status) {
                            case 'EXPIRED':
                              return <Badge colorScheme="red">EXPIRED</Badge>;
                            case 'SETTLED':
                              return <Badge colorScheme="green">SETTLED</Badge>;
                            case 'PAID':
                              return <Badge colorScheme="green">PAID</Badge>;
                            case 'UNPAID':
                              return <Badge>UNPAID</Badge>;
                            case 'FAILED':
                              return <Badge colorScheme="red">FAILED</Badge>;
                            default:
                              return <Badge>UNKNOWN</Badge>;
                          }
                        };

                        const getStatus = (data: any) => {
                          if (
                            moment.utc(moment()).isAfter(trx.expiry_date) &&
                            trx.success !== true &&
                            data[0].status === 'WAITING_FOR_PAYMENT'
                          ) {
                            return 'EXPIRED';
                          } else if (
                            trx.success === true &&
                            data[0].status === 'SETTLED'
                          ) {
                            return 'SETTLED';
                          } else if (
                            trx.success === false &&
                            data[0].status === 'PAID'
                          ) {
                            return 'PAID';
                          } else if (
                            trx.success === false &&
                            data[0].status === 'FAILED'
                          ) {
                            return 'FAILED';
                          } else {
                            return 'UNPAID';
                          }
                        };

                        let status = '';
                        if (trx.data_qris.length > 0) {
                          status = getStatus(trx.data_qris);
                        } else if (trx.data_ewallet.length > 0) {
                          status = getStatus(trx.data_ewallet);
                        } else if (trx.data_virtual_account.length > 0) {
                          status = getStatus(trx.data_virtual_account);
                        } else if (trx.data_ovo.length > 0) {
                          status = getStatus(trx.data_ovo);
                        }

                        return getStatusStyle(status);
                      },
                    },
                    {
                      label: 'Payment Gateway',
                      key: 'payment_gateway',
                      renderValue(trx: Transaction) {
                        return trx?.pg_name?.toLocaleUpperCase() || trx?.type?.assign_payment_method?.pg?.name?.toLocaleUpperCase() || '-';
                      }
                    },
                    {
                      label: 'Action',
                      key: 'action',
                      renderValue(trx: Transaction) {

                        const reportFraud = (
                          <Tooltip
                            hasArrow
                            label="Report Fraud"
                            bg="red.600"
                          >
                            <Image
                              cursor={'pointer'}
                              width={'25px'}
                              src={'/icons/icon-fraud.svg'}
                              onClick={(event) => {
                                event.stopPropagation(); // Stop event propagation
                                setTransaction(trx);
                                setCallbackUrl('');
                                modalFraud.onOpen();
                              }}
                            />
                          </Tooltip>
                        )

                        const updateStatus = (
                          <Tooltip
                            hasArrow
                            label="Update Status"
                            bg="red.600"
                          >
                            <Image
                              cursor={'pointer'}
                              width={'25px'}
                              src={'/icons/update-status-transaction.svg'}
                              onClick={(event) => {
                                event.stopPropagation(); // Stop event propagation
                                setTransaction(trx);
                                setCallbackUrl('');
                                modalUpdate.onOpen();
                              }}
                            />
                          </Tooltip>
                        )

                        const getStatus = (data: any) => {
                          if (
                            moment.utc(moment()).isAfter(trx.expiry_date) &&
                            trx.success !== true &&
                            data[0].status === 'WAITING_FOR_PAYMENT'
                          ) {
                            return 'EXPIRED';
                          } else if (
                            trx.success === true &&
                            data[0].status === 'SETTLED'
                          ) {
                            return 'SETTLED';
                          } else if (
                            trx.success === false &&
                            data[0].status === 'PAID'
                          ) {
                            return 'PAID';
                          } else if (
                            trx.success === false &&
                            data[0].status === 'FAILED'
                          ) {
                            return 'FAILED';
                          } else {
                            return 'UNPAID';
                          }
                        };

                        let status = '';
                        if (trx.data_qris.length > 0) {
                          status = getStatus(trx.data_qris);
                        } else if (trx.data_ewallet.length > 0) {
                          status = getStatus(trx.data_ewallet);
                        } else if (trx.data_virtual_account.length > 0) {
                          status = getStatus(trx.data_virtual_account);
                        } else if (trx.data_ovo.length > 0) {
                          status = getStatus(trx.data_ovo);
                        }

                        console.log('ini adalah status: '+status);

                        if (status === 'SETTLED' && trx.success === true) {
                          return (
                            <Flex
                              direction={'row'}
                              align={'center'}
                              gap={'8px'}
                            >
                              <Tooltip
                                hasArrow
                                label="Resend Webhook"
                                bg="red.600"
                              >
                                <Image
                                  cursor={'pointer'}
                                  width={'25px'}
                                  src={'/icons/resend-status-transaction.svg'}
                                  onClick={(event) => {
                                    event.stopPropagation(); // Stop event propagation
                                    setTransaction(trx);
                                    setCallbackUrl('');
                                    modalResend.onOpen();
                                  }}
                                />
                              </Tooltip>
                              <Tooltip
                                hasArrow
                                label="Update Status"
                                bg="red.600"
                              >
                                <Image
                                  cursor={'pointer'}
                                  width={'25px'}
                                  src={'/icons/update-status-transaction.svg'}
                                  onClick={(event) => {
                                    event.stopPropagation(); // Stop event propagation
                                    setTransaction(trx);
                                    setCallbackUrl('');
                                    modalUpdate.onOpen();
                                  }}
                                />
                              </Tooltip>
                            </Flex>
                          );
                        }
                        else if (status === 'UNPAID') {
                          return (
                            <Flex
                              direction={'row'}
                              align={'center'}
                              gap={'8px'}
                            >
                              <Tooltip
                                hasArrow
                                label="Update Status"
                                bg="red.600"
                              >
                                <Image
                                  cursor={'pointer'}
                                  width={'25px'}
                                  src={'/icons/update-status-transaction.svg'}
                                  onClick={(event) => {
                                    event.stopPropagation(); // Stop event propagation
                                    setTransaction(trx);
                                    setCallbackUrl('');
                                    modalUpdate.onOpen();
                                  }}
                                />
                              </Tooltip>
                            </Flex>
                          );
                        }
                        else if (status === 'PAID') {
                          return (
                            <Flex
                              direction={'row'}
                              align={'center'}
                              gap={'8px'}
                            >
                              <Tooltip
                                hasArrow
                                label="Resend Webhook"
                                bg="red.600"
                              >
                                <Image
                                  cursor={'pointer'}
                                  width={'25px'}
                                  src={'/icons/resend-status-transaction.svg'}
                                  onClick={(event) => {
                                    event.stopPropagation(); // Stop event propagation
                                    setTransaction(trx);
                                    setCallbackUrl('');
                                    modalResend.onOpen();
                                  }}
                                />
                              </Tooltip>
                              <Tooltip
                                hasArrow
                                label="Update Status"
                                bg="red.600"
                              >
                                <Image
                                  cursor={'pointer'}
                                  width={'25px'}
                                  src={'/icons/update-status-transaction.svg'}
                                  onClick={(event) => {
                                    event.stopPropagation(); // Stop event propagation
                                    setTransaction(trx);
                                    setCallbackUrl('');
                                    modalUpdate.onOpen();
                                  }}
                                />
                              </Tooltip>
                            </Flex>
                          );
                        } else {
                          return (
                            <Flex
                              direction={'row'}
                              align={'center'}
                              gap={'8px'}
                            >
                              <Tooltip
                                hasArrow
                                label="Resend Webhook"
                                bg="red.600"
                              >
                                <Image
                                  cursor={'pointer'}
                                  width={'25px'}
                                  src={'/icons/resend-status-transaction.svg'}
                                  onClick={(event) => {
                                    event.stopPropagation(); // Stop event propagation
                                    setTransaction(trx);
                                    setCallbackUrl('');
                                    modalResend.onOpen();
                                  }}
                                />
                              </Tooltip>
                              {status === 'EXPIRED' ? updateStatus : ''}
                              {trx.fraud_status === FraudStatus.NORMAL && status === 'FAILED' ? reportFraud : ''}
                            </Flex>
                          );
                        }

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
      <ModalExportLoading
        setOnModalReady={setModalExport}
        progressExport={progressExport}
      />
    </TemplateAuth>
  );

  function modalResendWebhook(transaction: Transaction) {
    return (
      <Modal
        isOpen={modalResend.isOpen}
        onClose={modalResend.onClose}
        isCentered
      >
        <ModalOverlay />
        <ModalContent>
          <Flex py={6}>
            <Image
              src={'/icons/repeat-circle.svg'}
              mr={3}
              width={'80px'}
              pl={6}
            ></Image>
            <Text my={'auto'} fontWeight={'bold'} fontSize={'xl'}>
              Resend Webhook to Merchant
            </Text>
          </Flex>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <FormControl>
              <XForm
                forms={[
                  {
                    type: 'text',
                    key: 'callback_url',
                    placeholder: 'If you want to change the callback url',
                    label: 'URL Webhook (Optional)',
                    required: false,
                    value: callback_url,
                    onChange(url_webhook: string) {
                      setCallbackUrl(url_webhook);
                    },
                  },
                ]}
              />
            </FormControl>
          </ModalBody>

          <ModalFooter>
            <Button
              onClick={modalResend.onClose}
              color={'white'}
              bgColor={'#E70000'}
              mr={3}
            >
              Cancel
            </Button>
            <Button
              isLoading={loading_resend_webhook}
              bgColor={'white'}
              color={'#E70000'}
              border={'solid 1px #E70000'}
              onClick={() => {
                resendWebhookTransaction(transaction);
              }}
            >
              Send Webhook
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  }

  function modalUpdateStatus(transaction: Transaction) {
    return (
      <Modal
        isOpen={modalUpdate.isOpen}
        onClose={modalUpdate.onClose}
        isCentered
      >
        <ModalOverlay />
        <ModalContent>
          <Flex py={6}>
            <Image
              src={'/icons/icon-popup-url-circle.svg'}
              mr={3}
              width={'80px'}
              pl={6}
            ></Image>
            <Text my={'auto'} fontWeight={'bold'} fontSize={'xl'}>
              Update Status
            </Text>
          </Flex>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <FormControl>
              <XForm
                forms={[
                  {
                    type: 'text',
                    key: 'callback_url',
                    placeholder: 'If you want to change the callback url',
                    label: 'URL Webhook (Optional)',
                    required: false,
                    value: callback_url,
                    onChange(url_webhook: string) {
                      setCallbackUrl(url_webhook);
                    },
                  },
                ]}
              />
            </FormControl>
          </ModalBody>

          <ModalFooter>
            <Button
              onClick={modalUpdate.onClose}
              color={'white'}
              bgColor={'#E70000'}
              mr={3}
            >
              Cancel
            </Button>
            <Button
              isLoading={loading_update_status}
              bgColor={'white'}
              color={'#E70000'}
              border={'solid 1px #E70000'}
              onClick={() => {
                updateStatusTransaction(transaction);
              }}
            >
              Update Status
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  }

  function modalFraudReport(transaction: Transaction) {
    return (
      <Modal
        isOpen={modalFraud.isOpen}
        onClose={modalFraud.onClose}
        isCentered
        size={'lg'}
      >
        <ModalOverlay />
        <ModalContent>
          <Flex pt={10} pb={5}>
            <Image
              src={'/icons/money-remove.svg'}
              mr={4}
              width={'80px'}
              pl={6}
            ></Image>
            <Text my={'auto'} fontWeight={'bold'} fontSize={'xl'}>
              Transaction Failed
            </Text>
          </Flex>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <FormControl>
              <Text fontWeight={'400'} fontSize={'18px'}>
                Has the recent transaction with reference number
              </Text>
              <Flex direction={'row'}>
                <Text fontSize={'18px'}>
                  <b>{transaction.identifier_id} </b>
                   been detected as suspicious activity?
                </Text>
              </Flex>
              <Flex direction={'row'} mt={'24px'}>
                <Text fontWeight={'700'} fontSize={'18px'}>
                  Description
                </Text>
                <Text fontWeight={'400'} fontSize={'18px'} ml={'4px'}>
                  (Optional)
                </Text>
              </Flex>
              <XForm
                forms={[
                  {
                    type: 'text',
                    key: 'fraud_description',
                    placeholder: 'type description',
                    label: '',
                    required: false,
                    value: fraud_description,
                    onChange(fraud_description: string) {
                      setFraudTransaction(fraud_description);
                    },
                  },
                ]}
              />
            </FormControl>
          </ModalBody>
          <ModalFooter>
            <Button
              onClick={modalFraud.onClose}
              color={'white'}
              bgColor={'#E70000'}
              mr={3}
            >
              Cancel
            </Button>
            <Button
              isLoading={loading_fraud_status}
              bgColor={'white'}
              color={'#E70000'}
              border={'solid 1px #E70000'}
              onClick={() => {
                updateFraudStatus(transaction);
              }}
            >
              Fraud
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  }
}
