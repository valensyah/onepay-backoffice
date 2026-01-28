import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { currencyFormatter, formatRupiah } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination, defaultErrorToastProps, defaultSuccessToastProps } from '@/util';
import {
  Badge,
  Flex,
  Grid,
  GridItem,
  Modal,
  ModalContent,
  ModalOverlay,
  ModalHeader,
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
  Popover,
  PopoverBody,
  PopoverContent,
  Link,
  Box,
  PopoverTrigger,
  Code,
  IconButton,
  Tag,
  TagLabel,
  TagCloseButton,
  Skeleton,
} from '@chakra-ui/react';
import { CopyIcon } from '@chakra-ui/icons';
import axios from 'axios';
import { Transaction as Trx } from 'data-design/src/entity/Transaction.entity';
import { CoreLog } from 'data-design/src/entity/CoreLog.entity';
import moment from 'moment';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../cookies.util';
import { OptionData } from '@/components/form/interface';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { OnModalReady } from '@/components/modal/ModalInfo';
import { ModalExportLoading } from '@/components/modal/ModalExportLoading';
import { ChakraJsonDisplay } from '@/components/json/json-formatter';
import { MasterPG } from 'data-design/src/entity/MasterPG.entity';
import { DashboardCard } from '@/components/dashboard-card/DashboardCard';
import { RolePermission } from 'data-design/src/entity/RolePermission.entity';
import { DateRangeFilter } from '@/components/table-search-filter/DateRangeFilter';
import { XInputSelect } from '@/components/form/input/XInputSelect';
import { XInputText } from '@/components/form/input/XInputText';
import { useDebounce } from 'use-debounce';

// TransactionGridItem component
interface TransactionGridItemProps {
  text: string;
  count: number | undefined;
}

const TransactionGridItem = ({ text, count }: TransactionGridItemProps) => (
  <GridItem>
    <Flex direction="row" align="center" justify="center" p={2} gap="5px">
      <Text fontSize="sm" fontWeight="medium">
        {text}
      </Text>
      <Text fontSize="25px" fontWeight="bold">
        {count?.toLocaleString() ?? 0}
      </Text>
    </Flex>
  </GridItem>
);

export const getServerSideProps = generateGetServerSideProps('transaction');

export namespace TransactionData {
  export interface detailSummary {
    count: number;
    vol: number;
    vol_final: number;
  }
  export interface SummaryTransaction {
    total: detailSummary;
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
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const router = useRouter();
  const { type } = router.query;
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingSummary, setLoadingSummary] = useState<boolean>(true);
  const [queryStatus, setQueryStatus] = useState<string>('');
  const [loading_resend_webhook, setLoadingResendWebhook] = useState<boolean>(false);
  const [loading_update_status, setLoadingUpdateStatus] = useState<boolean>(false);
  const [loading_fraud_status, setLoadingFraudStatus] = useState<boolean>(false);
  const [loading_log_status, setLoadingLogStatus] = useState<boolean>(false);
  const [loading_void, setLoadingVoid] = useState<boolean>(false);
  const [queryMerchant, setQueryMerchant] = useState<string>('');
  const [callback_url, setCallbackUrl] = useState<string>('');
  const [fraud_description, setFraudTransaction] = useState<string>('');
  const [isAdvancedFilterOpen, setIsAdvancedFilterOpen] = useState<boolean>(false);
  const [list_transaction, setListTransaction] = useState<IPagination<Transaction>>({
    total: 0,
    data: [],
  });
  const [transaction, setTransaction] = useState<Transaction>({} as any);
  const [core_log, setCoreLog] = useState<IPagination<CoreLog>>({
    total: 0,
    data: [],
  });
  const [queryMid, setQueryMid] = useState<string>('');

  const modalResend = useDisclosure();
  const modalUpdate = useDisclosure();
  const modalFraud = useDisclosure();
  const modalLog = useDisclosure();
  const modalVoid = useDisclosure();
  const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
  const [progressExport, setProgressExport] = useState<number>(0);
  const [pg, setPg] = useState<string[]>([]);
  const [pgList, setPGList] = useState<{ label: string; value: string }[]>([]);
  const [selectedPgList, setSelectedPgList] = useState<{ label: string; value: string }[]>([]);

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
    {
      label: 'VOIDED',
      value: 'VOIDED',
    },
    {
      label: 'REFUNDED',
      value: 'REFUNDED',
    },
  ]);
  const [optionsMerchant, setOptionsMerchant] = useState<{ label: string; value: string }[]>([]);
  const DEFAULT_DETAIL_SUMMARY: TransactionData.detailSummary = {
    count: 0,
    vol: 0,
    vol_final: 0,
  };
  const DEFAULT_SUMMARY_TRANSACTION: TransactionData.SummaryTransaction = {
    total: { ...DEFAULT_DETAIL_SUMMARY },
    volume_paid: { ...DEFAULT_DETAIL_SUMMARY },
    volume_unpaid: { ...DEFAULT_DETAIL_SUMMARY },
    volume_settled: { ...DEFAULT_DETAIL_SUMMARY },
    volume_expired: { ...DEFAULT_DETAIL_SUMMARY },
    volume_failed: { ...DEFAULT_DETAIL_SUMMARY },
  };
  const [summary, setSummary] = useState<TransactionData.SummaryTransaction>(
    DEFAULT_SUMMARY_TRANSACTION
  );

  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [q, setQ] = useState<string>('');
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().toDate(),
    moment().toDate(),
  ]);
  const total_page = Math.ceil(list_transaction.total / limit);
  const toast = useToast();
  const [webhookType, setWebhookType] = useState<'PAID' | 'SETTLED'>('PAID');
  const [type_date, setTypeDate] = useState<string>('transaction');

  // Temporary states for advanced filter
  const [tempQuery, setTempQuery] = useState<string>('');
  const [tempPg, setTempPg] = useState<string[]>([]);
  const [tempSelectedPgList, setTempSelectedPgList] = useState<{ label: string; value: string }[]>(
    []
  );

  const [midList, setMidList] = useState<{ label: string; value: number }[]>([]);
  const [mid, setMid] = useState<string[]>([]);
  const [midPagination, setMidPagination] = useState({
    hasMore: false,
    limit: 10,
    offset: 0,
  });
  const [debouncedMid] = useDebounce(queryMid, 500);

  const handleQueryChange = (newQuery: string) => {
    setQ(newQuery.trim());
  };

  async function getSummaryTransaction() {
    setLoadingSummary(true);
    if (!range_date[0] || !range_date[1]) {
      return;
    }

    try {
      const response = await axios.get('/summary/transaction', {
        params: {
          type,
          start_date: moment(range_date[0]).format('YYYY-MM-DD'),
          end_date: moment(range_date[1]).format('YYYY-MM-DD'),
          id: q,
          merchant_name: queryMerchant,
          pg_name: tempPg.length > 0 ? tempPg : undefined,
          status: queryStatus,
          mid: mid,
          type_date,
        },
      });

      setSummary(response.data);
    } catch (err: any) {
      console.error('Error fetching summary:', err);
      setSummary(DEFAULT_SUMMARY_TRANSACTION);
    } finally {
      setLoadingSummary(false);
    }
  }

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
      // Get both list and summary in parallel
      const listResponse = await axios.get('/transaction', {
        params: {
          limit: limit,
          offset: page * limit,
          type,
          start_date: moment(range_date[0]).format('YYYY-MM-DD'),
          end_date: moment(range_date[1]).format('YYYY-MM-DD'),
          id: q,
          merchant_name: queryMerchant,
          status: queryStatus,
          pg_name: tempPg.length > 0 ? tempPg : undefined,
          mid: mid,
          type_date,
        },
      });

      setListTransaction(listResponse.data);

      if (listResponse.data.total === 0) {
        toast({
          description: 'Data tidak ditemukan atau tidak ada transaksi',
          ...defaultErrorToastProps,
        });
        return;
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
            pg_name: tempPg.length > 0 ? tempPg : undefined,
            mid,
            type_date,
          },
        });

        bufferList.push(data.data.buffer);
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
        saveAs(content, `Transaction List ${moment().format('DD-MM-YYYY HH-mm-ss')}.zip`);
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
        type: webhookType,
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

  async function voidTransaction(transaction: Transaction) {
    setLoadingVoid(true);
    try {
      const response = await axios.post('/void-refund', {
        partner_reff: [transaction.partner_reff],
        type: 'TRANSACTION',
        type_trans: 'VOID',
      });

      // Check if there are any errors in the response
      const hasErrors = response.data.data.some((msg: string) => msg.startsWith('Error:'));
      const hasSuccess = response.data.data.some((msg: string) => msg.startsWith('Success:'));

      // Then show appropriate toast
      if (hasSuccess && !hasErrors) {
        toast({
          description: response.data.data[0],
          ...defaultSuccessToastProps,
        });
      } else if (hasErrors && !hasSuccess) {
        toast({
          description: response.data.data[0],
          ...defaultErrorToastProps,
        });
      } else if (hasErrors && hasSuccess) {
        toast({
          description: response.data.data[0],
          status: 'warning',
          duration: 5000,
          isClosable: true,
        });
      }
      modalVoid.onClose();
      getListTransaction();
    } catch (err: any) {
      toast({
        description: err.response?.data?.toString() || 'Failed to void transaction',
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingVoid(false);
    }
  }

  async function showLogStatus(transaction: Transaction) {
    setLoadingLogStatus(true);

    try {
      const params = {
        merchant_id: transaction.merchant.id,
        transaction_id: transaction.identifier_id,
        partner_reff: transaction.partner_reff,
      };

      const response = await axios.get('/core-log', { params });
      const logItems = response.data;

      setCoreLog(logItems);

      if (logItems.length === 0) {
        toast({
          description: 'Data tidak ditemukan atau tidak ada transaksi',
          ...defaultErrorToastProps,
        });
      }
      setTransaction(transaction);
      modalLog.onOpen();
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingLogStatus(false);
    }
  }

  async function getListMerchant() {
    try {
      const response = await axios.get('/merchant/filter', {
        params: {
          limit: 9999,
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
              value: merchant.id,
            }))
          )
        )
      );
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    }
  }

  async function getListPG() {
    try {
      const response = await axios.get('/master-pg/filter', {
        params: {
          limit: 9999,
          offset: 0,
        },
      });
      const options = response?.data;
      setPGList(
        Array.from(
          new Set(
            options.data.map((masterpg: MasterPG) => ({
              label: masterpg.name,
              value: masterpg.name,
            }))
          )
        )
      );
      if (response.data.length === 0) {
        toast({
          description: 'Data list PG tidak ditemukan atau tidak ada transaksi',
          ...defaultErrorToastProps,
        });
      }
    } catch (err: any) {
      console.log(err);
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    }
  }

  async function resetFilter() {
    try {
      setLoading(true);
      setLoadingSummary(true);
      const listResponse = await axios.get('/transaction', {
        params: {
          limit: limit,
          offset: 0,
          type,
          start_date: moment(moment().toDate()).format('YYYY-MM-DD'),
          end_date: moment(moment().toDate()).format('YYYY-MM-DD'),
          type_date: 'transaction',
        },
      });
      setLoading(false);

      setListTransaction(listResponse.data);

      const response = await axios.get('/summary/transaction', {
        params: {
          type,
          start_date: moment(moment().toDate()).format('YYYY-MM-DD'),
          end_date: moment(moment().toDate()).format('YYYY-MM-DD'),
          type_date: 'transaction',
        },
      });
      setLoadingSummary(false);
      setSummary(response.data);

      if (listResponse.data.total === 0) {
        toast({
          description: 'Data tidak ditemukan atau tidak ada transaksi',
          ...defaultErrorToastProps,
        });
        return;
      }
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
      setSummary(DEFAULT_SUMMARY_TRANSACTION);
    } finally {
      setQ('');
      setQueryMerchant('');
      setQueryStatus('');
      setTempPg([]);
      setTempSelectedPgList([]);
      setRangeDate([moment().toDate(), moment().toDate()]);
      setTypeDate('transaction');
      setPage(0);
      setIsAdvancedFilterOpen(false);
      setQueryMid('');
      setMid([]);

      setIsLoadedDataInit(true);
    }
  }

  async function getMidInit() {
    try {
      const response = (
        await axios.get('/mid-filter', {
          params: {
            limit: 10,
            offset: 0,
            search: queryMid,
          },
        })
      ).data;
      if (!response || response.data.length === 0) return;
      const map_mid_list = response.data.map((item: any) => {
        return { label: item.mid, value: item.mid };
      });
      setMidPagination({
        hasMore: response.limit === response.data.length,
        limit: 10,
        offset: 0,
      });
      setMidList([...map_mid_list]);
    } catch (error: any) {
      toast({
        description: error?.response?.data.toString() || 'Cannot get mid list!',
        ...defaultErrorToastProps,
      });
    }
  }

  async function getMidList() {
    try {
      if (!midPagination.hasMore) {
        return;
      }
      const newOffset = midPagination.offset + midPagination.limit;
      const response = (
        await axios.get('/mid-filter', {
          params: {
            limit: midPagination.limit,
            offset: newOffset,
            search: debouncedMid,
          },
        })
      ).data;
      console.log(response);
      if (!response || response.data.length === 0) return;
      const map_mid_list = response.data.map((item: any) => {
        return { label: item.mid, value: item.mid };
      });
      setMidPagination((prev) => ({
        ...prev,
        hasMore: response.limit === response.data.length,
        offset: newOffset,
      }));
      setMidList((prev) => [...prev, ...map_mid_list]);
    } catch (error: any) {
      toast({
        description: error?.response?.data.toString() || 'Cannot get mid list!',
        ...defaultErrorToastProps,
      });
    }
  }

  const handleRemoveMid = (mid_id: string) => {
    setMid((prev) => prev.filter((item) => item !== mid_id));
  };

  function loadMoreMid() {
    if (midPagination.hasMore) {
      getMidList();
    }
  }

  useEffect(() => {
    const initializeData = async () => {
      getListPG();
      getListMerchant();
      getMidInit();
      await getListTransaction();
      await getSummaryTransaction();
    };
    initializeData();
  }, []);

  useEffect(() => {
    if (isLoadedDataInit) {
      getListTransaction();
    }
  }, [page]);

  useEffect(() => {
    if (isLoadedDataInit) {
      setPage(0);
    }
  }, [limit]);

  useEffect(() => {
    if (isLoadedDataInit) {
      const fetchData = async () => {
        setPage(0);
        setTempQuery(q);
        await getListTransaction();
        await getSummaryTransaction();
      };
      fetchData();
    }
  }, [q]);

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
          total: {
            count: 0,
            vol: 0,
            vol_final: 0,
          },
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
    }
  }, [range_date]);

  useEffect(() => {
    getMidInit();
  }, [debouncedMid]);

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        description: `${label} copied to clipboard`,
        ...defaultSuccessToastProps,
      });
    } catch (err) {
      toast({
        description: `Failed to copy ${label}`,
        ...defaultErrorToastProps,
      });
    }
  };

  // Function to get paid volume data - always shows paid transactions
  const getVolumeDataByStatus = () => {
    return {
      title: 'Total Volume Paid Transaction',
      value: summary.volume_paid.vol_final,
    };
  };

  const volumeData = getVolumeDataByStatus();
  console.log(midPagination);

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
          {modalLogStatus(transaction)}
          {modalVoidTransaction(transaction)}
        </Portal>
        <Skeleton
          isLoaded={!loadingSummary}
          borderRadius={10}
        >
          <Box bgColor={'white'} borderRadius={10}>
            <Flex gap={'18px'}>
              <DashboardCard
                leftAlign
                title={volumeData.title}
                description={formatRupiah(volumeData.value)}
                cleanBg
                color="black"
              />
              <DashboardCard
                leftAlign
                title={'Total Volume Settled Transaction'}
                description={formatRupiah(summary.volume_settled.vol_final)}
                cleanBg
                color="black"
              />
            </Flex>
            <Grid
              margin={0}
              templateColumns="repeat(6, 1fr)"
              bgColor={'blue.500'}
              color={'white'}
              borderBottomLeftRadius={10}
              borderBottomRightRadius={10}
              textAlign={'center'}
            >
              <TransactionGridItem
                text="Total"
                count={
                  (summary.volume_paid.count ?? 0) +
                  (summary.volume_settled.count ?? 0) +
                  (summary.volume_unpaid.count ?? 0) +
                  (summary.volume_expired?.count ?? 0) +
                  (summary.volume_failed?.count ?? 0)
                }
              />
              <TransactionGridItem text="Paid" count={summary.volume_paid.count} />
              <TransactionGridItem text="Settled" count={summary.volume_settled.count} />
              <TransactionGridItem text="Unpaid" count={summary.volume_unpaid.count} />
              <TransactionGridItem text="Expired" count={summary.volume_expired?.count} />
              <TransactionGridItem text="Failed" count={summary.volume_failed?.count} />
            </Grid>
          </Box>
        </Skeleton>
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex p={'12px'} justify={'space-between'}>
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
              <Flex gap={2}>
                <AButton
                  isLoading={loading}
                  bgColor={'white'}
                  color={'#2394E5'}
                  borderWidth={'1px'}
                  borderColor={'#2394E5'}
                  onClick={() => setIsAdvancedFilterOpen(true)}
                >
                  <Image src="/icon-filter.png" alt="Filter" width="16px" height="16px" mr={2} />
                  Advanced Filter
                </AButton>
                <AButton
                  isLoading={loading}
                  onClick={exportList}
                  bgColor={'white'}
                  color={'#2394E5'}
                  borderWidth={'1px'}
                  borderColor={'#2394E5'}
                >
                  <Image src="/icon-export.png" alt="Filter" width="16px" height="16px" mr={2} />
                  Export
                </AButton>
              </Flex>
            </Flex>
            <Flex direction={'row'} borderRadius={'4px'} gap={3} my={'auto'}>
              <Text
                color={'#0085E4'}
                fontWeight="bold"
                paddingLeft={'12px'}
                my={'auto'}
                minWidth={'85px'}
              >
                Filter by:{' '}
              </Text>
              <Flex wrap={'wrap'} borderRadius={'4px'} gap={2} my={'auto'}>
                {range_date[0] && range_date[1] && (
                  <Badge
                    fontSize="sm"
                    px={3}
                    py={1}
                    borderRadius="10px"
                    bg="#EDF6FF"
                    color="#0085E4"
                    fontWeight="600"
                  >
                    {type_date}{' '}
                    {moment(range_date[0]).format('DD MMM YYYY')} -{' '}
                    {moment(range_date[1]).format('DD MMM YYYY')}
                  </Badge>
                )}
                {q && (
                  <Badge
                    fontSize="sm"
                    px={3}
                    py={1}
                    borderRadius="10px"
                    bg="#EDF6FF"
                    color="#0085E4"
                    fontWeight="600"
                  >
                    Search: {q}
                  </Badge>
                )}
                {queryMerchant && (
                  <Badge
                    fontSize="sm"
                    px={3}
                    py={1}
                    borderRadius="10px"
                    bg="#EDF6FF"
                    color="#0085E4"
                    fontWeight="600"
                  >
                    {' '}
                    {optionsMerchant.find((m) => m.value === queryMerchant)?.label || queryMerchant}
                  </Badge>
                )}
                {queryStatus && (
                  <Badge
                    fontSize="sm"
                    px={3}
                    py={1}
                    borderRadius="10px"
                    bg="#EDF6FF"
                    color="#0085E4"
                    fontWeight="600"
                  >
                    {' '}
                    {optionsStatus.find((s) => s.value === queryStatus)?.label || queryStatus}
                  </Badge>
                )}
                {tempPg.length > 0 && (
                  <>
                    {tempPg.map((pg: string, index: number) => (
                      <Badge
                        key={index}
                        fontSize="sm"
                        px={3}
                        py={1}
                        borderRadius="10px"
                        bg="#EDF6FF"
                        color="#0085E4"
                        fontWeight="600"
                      >
                        {pg}
                      </Badge>
                    ))}
                  </>
                )}
                {mid.length > 0 && (
                  <Flex gap={'8px'} wrap={'wrap'}>
                    {mid.map((val: string, index: number) => (
                      <Badge
                        key={index}
                        fontSize="sm"
                        px={3}
                        py={1}
                        borderRadius="10px"
                        bg="#EDF6FF"
                        color="#0085E4"
                      >
                        {val}
                      </Badge>
                    ))}
                  </Flex>
                )}
              </Flex>
            </Flex>
            <Flex borderRadius={'12px'} bg={'#FFF'} direction={'column'} gap={'12px'}>
              <XTable
                loading={loading}
                data={{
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
                            case 'POTENTIAL_FRAUD':
                              return <Badge colorScheme="yellow">Potential Fraud</Badge>;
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
                        return (
                          <Flex align="center" gap={2}>
                            <Text>{trx.identifier_id}</Text>
                            {trx.identifier_id && (
                              <Tooltip label="Copy Identifier ID">
                                <IconButton
                                  aria-label="Copy Identifier ID"
                                  icon={<CopyIcon />}
                                  size="xs"
                                  variant="ghost"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    copyToClipboard(trx.identifier_id as string, 'Identifier ID');
                                  }}
                                />
                              </Tooltip>
                            )}
                          </Flex>
                        );
                      },
                    },
                    {
                      label: 'MID',
                      key: 'mid',
                      renderValue(trx: Transaction) {
                        return (
                          <Flex align="center" gap={2}>
                            <Text>{trx?.mid || '-'}</Text>
                            {trx.mid && (
                              <Tooltip label="Copy MID">
                                <IconButton
                                  aria-label="Copy MID"
                                  icon={<CopyIcon />}
                                  size="xs"
                                  variant="ghost"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    copyToClipboard(trx.mid as string, 'MID');
                                  }}
                                />
                              </Tooltip>
                            )}
                          </Flex>
                        );
                      },
                    },
                    {
                      label: 'Partner Reff',
                      key: 'partner_reff',
                      renderValue(trx: Transaction) {
                        const partnerReff = trx.partner_reff || '-';
                        return (
                          <Flex align="center" gap={2}>
                            <Text>{partnerReff}</Text>
                            {trx.partner_reff && (
                              <Tooltip label="Copy Partner Reff">
                                <IconButton
                                  aria-label="Copy Partner Reff"
                                  icon={<CopyIcon />}
                                  size="xs"
                                  variant="ghost"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    copyToClipboard(trx.partner_reff ?? '', 'Partner Reff');
                                  }}
                                />
                              </Tooltip>
                            )}
                          </Flex>
                        );
                      },
                    },
                    {
                      label: 'RRN',
                      key: 'rrn',
                      renderValue(trx: Transaction) {
                        return (
                          <Flex align="center" gap={2}>
                            <Text>{trx?.rrn || '-'}</Text>
                            {trx.rrn && (
                              <Tooltip label="Copy RRN">
                                <IconButton
                                  aria-label="Copy RRN"
                                  icon={<CopyIcon />}
                                  size="xs"
                                  variant="ghost"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    copyToClipboard(trx.rrn || '', 'RRN');
                                  }}
                                />
                              </Tooltip>
                            )}
                          </Flex>
                        );
                      },
                    },
                    {
                      label: 'Reference ID Third Party',
                      key: 'reference_id_third_party',
                      renderValue(trx: Transaction) {
                        let dataJSON: any;

                        if (trx.data_qris.length > 0) {
                          dataJSON = trx.data_qris[0].reference_id_third_party;
                        } else if (trx.data_ewallet.length > 0) {
                          dataJSON = trx.data_ewallet[0].reference_id_third_party;
                        } else if (trx.data_virtual_account.length > 0) {
                          dataJSON = trx.data_virtual_account[0].reference_id_third_party;
                        } else if (trx.data_ovo.length > 0) {
                          dataJSON = trx.data_ovo[0].reference_id_third_party;
                        }

                        const referenceId = dataJSON ?? '-';
                        return (
                          <Flex align="center" gap={2}>
                            <Text>{referenceId}</Text>
                            {dataJSON && (
                              <Tooltip label="Copy Reference ID Third Party">
                                <IconButton
                                  aria-label="Copy Reference ID Third Party"
                                  icon={<CopyIcon />}
                                  size="xs"
                                  variant="ghost"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    copyToClipboard(dataJSON, 'Reference ID Third Party');
                                  }}
                                />
                              </Tooltip>
                            )}
                          </Flex>
                        );
                      },
                    },
                    {
                      label: 'Payment Type',
                      key: 'method',
                      renderValue(trx: Transaction) {
                        if (trx.data_qris.length > 0) {
                          return 'QRIS';
                        } else if (trx.data_ewallet.length > 0) {
                          return 'E-Wallet';
                        } else if (trx.data_ovo.length > 0) {
                          return 'OVO';
                        } else if (trx.data_virtual_account.length > 0) {
                          return `${trx.type?.assign_payment_method?.channel?.name?.toUpperCase()} - ${trx.data_virtual_account[0].virtual_account_number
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
                        return formatRupiah(trx.amount);
                      },
                    },
                    {
                      label: 'Fee',
                      key: 'fee',
                      renderValue(trx: Transaction) {
                        return formatRupiah(trx.fee_final);
                      },
                    },
                    {
                      label: 'Aditional Fee',
                      key: 'aditional_fee',
                      renderValue(trx: Transaction) {
                        return formatRupiah(trx.aditional_fee_final);
                      },
                    },
                    {
                      label: 'Fee Final',
                      key: 'total_fee',
                      renderValue(trx: Transaction) {
                        return formatRupiah(
                          Number(trx.fee_final) + Number(trx.aditional_fee_final)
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
                        return moment(trx.created_at).format('YYYY-MM-DD HH:mm');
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
                            case 'VOID':
                              return <Badge colorScheme="purple">VOID</Badge>;
                            case 'REFUND':
                              return <Badge colorScheme="cyan">REFUND</Badge>;
                            default:
                              return <Badge>UNKNOWN</Badge>;
                          }
                        };

                        const getStatus = (data: any) => {
                          if (
                            moment.utc(moment()).isAfter(trx.expiry_date) &&
                            !trx.success &&
                            data[0].status === 'WAITING_FOR_PAYMENT'
                          ) {
                            return 'EXPIRED';
                          } else if (trx.success && data[0].status === 'SETTLED') {
                            return 'SETTLED';
                          } else if (!trx.success && data[0].status === 'PAID') {
                            return 'PAID';
                          } else if (!trx.success && data[0].status === 'FAILED') {
                            return 'FAILED';
                          } else {
                            return 'UNPAID';
                          }
                        };

                        // Check for void_refund first (highest priority)
                        if (trx.void_refund && trx.void_refund.length > 0) {
                          // Directly determine status from void_refund type
                          if (trx.void_refund[0].type === 'VOID') {
                            return getStatusStyle('VOID');
                          } else if (trx.void_refund[0].type === 'REFUND') {
                            return getStatusStyle('REFUND');
                          }
                        }

                        // Then check other data types
                        let status = '';
                        if (trx.data_qris && trx.data_qris.length > 0) {
                          status = getStatus(trx.data_qris);
                        } else if (trx.data_ewallet && trx.data_ewallet.length > 0) {
                          status = getStatus(trx.data_ewallet);
                        } else if (
                          trx.data_virtual_account &&
                          trx.data_virtual_account.length > 0
                        ) {
                          status = getStatus(trx.data_virtual_account);
                        } else if (trx.data_ovo && trx.data_ovo.length > 0) {
                          status = getStatus(trx.data_ovo);
                        } else {
                          status = 'UNKNOWN';
                        }

                        return getStatusStyle(status);
                      },
                    },
                    {
                      label: 'Payment Gateway',
                      key: 'payment_gateway',
                      renderValue(trx: Transaction) {
                        return (
                          trx?.pg_name?.toLocaleUpperCase() ||
                          trx?.type?.assign_payment_method?.pg?.name?.toLocaleUpperCase() ||
                          '-'
                        );
                      },
                    },
                    {
                      label: 'Action',
                      key: 'action',
                      renderValue(trx: Transaction) {
                        const getStatus = (data: any) => {
                          if (
                            moment.utc(moment()).isAfter(trx.expiry_date) &&
                            !trx.success &&
                            data[0].status === 'WAITING_FOR_PAYMENT'
                          ) {
                            return 'EXPIRED';
                          } else if (trx.success && data[0].status === 'SETTLED') {
                            return 'SETTLED';
                          } else if (!trx.success && data[0].status === 'PAID') {
                            return 'PAID';
                          } else if (!trx.success && data[0].status === 'FAILED') {
                            return 'FAILED';
                          } else if (trx.void_refund && trx.void_refund.length > 0) {
                            if (trx.void_refund[0].type === 'VOID') {
                              return 'VOID';
                            } else if (trx.void_refund[0].type === 'REFUND') {
                              console.log('REFUNDDDDDDDDDDDD');
                              return 'REFUND';
                            }
                          } else {
                            return 'UNPAID';
                          }
                        };
                        return action(trx, getStatus);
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

      <Modal
        isOpen={isAdvancedFilterOpen}
        onClose={() => {
          setIsAdvancedFilterOpen(false);
          // resetFilter()
          // Keep the temporary values when closing modal
        }}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Advanced Filter</ModalHeader>
          <ModalBody width="100%" p={6}>
            <Flex direction="column" gap="5px" width="100%">
              <Text fontSize="sm">Range Date</Text>
              <DateRangeFilter
                query={q}
                onQueryChange={setQ}
                onDatesChange={setRangeDate}
                placeholder="Search "
                dates={range_date}
                enabledDropdownFilter={false}
                enableTooltip={true}
                tooltipText="Search by ID, Identifier ID, Partner Reff, VA, or Customer Name"
                fullWidth={true}
                enableDateTypeDropdown={true}
                selectedDateType={type_date}
                onDateTypeChange={setTypeDate}
                dateTypeOptions={[
                  { label: 'Transaction Date', value: 'transaction' },
                  { label: 'Payment Date', value: 'payment' },
                  { label: 'Settlement Date', value: 'settlement' },
                  { label: 'Expired Date', value: 'expiry' },
                  { label: 'Failed Date', value: 'failed' },
                ]}
              />
              {range_date &&
                range_date.length === 2 &&
                range_date[0] &&
                range_date[1] &&
                moment(range_date[1]).diff(range_date[0], 'days') >= 90 && (
                  <Text fontSize="xs" color="red.500" mt={1} borderColor="blue.300" pb={1}>
                    Maximum period range is 90 days
                  </Text>
                )}
              <Text fontSize="sm" marginTop={'10px'}>
                Merchant
              </Text>
              <TableSearchFilter
                query={queryMerchant}
                onQueryChange={setQueryMerchant}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={'Merchant'}
                options={optionsMerchant}
                disabledDateFilter={true}
                value={queryMerchant}
                clearValue={queryMerchant === ''}
                fullWidth={true}
              />
              <Text fontSize="sm" marginTop={'10px'}>
                Status
              </Text>
              <TableSearchFilter
                query={queryStatus}
                onQueryChange={setQueryStatus}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={'Status'}
                options={optionsStatus}
                value={queryStatus}
                clearValue={queryStatus === ''}
                disabledDateFilter={true}
                fullWidth={true}
              />
              <Text fontSize="sm" marginTop={'10px'}>
                Multi Select PG
              </Text>
              <Flex direction="column" gap="5px" width="100%">
                <XInputSelect
                  type={'dropdown'}
                  key={''}
                  onChange={(value) => {
                    const selectedPg = pgList.find((pg) => pg.value === value);
                    if (selectedPg && !tempSelectedPgList.some((item) => item.value === value)) {
                      setTempSelectedPgList([...tempSelectedPgList, selectedPg]);
                      setTempPg([...tempPg, selectedPg.label]);
                    }
                  }}
                  placeholder={'Search PG...'}
                  style={{ width: '100%' }}
                  // options={pgList.filter(pgLoop => !tempSelectedPgList.some(item => item.value === pgLoop.value))}
                  options={pgList.filter(
                    (pg) => !tempSelectedPgList.some((item) => item.value === pg.value)
                  )}
                />
                <Flex flexWrap="wrap" gap={2} mt={2}>
                  {tempSelectedPgList.map((pg) => (
                    <Tag
                      key={pg.value}
                      size="md"
                      outlineColor={'#2394E5'}
                      borderRadius={'2.5px'}
                      background={'#EDF6FF'}
                      m={1}
                      px={3}
                    >
                      <TagLabel color={'#2394E5'}>{pg.label}</TagLabel>
                      <TagCloseButton
                        color={'#2394E5'}
                        onClick={() => {
                          setTempSelectedPgList(
                            tempSelectedPgList.filter((item) => item.value !== pg.value)
                          );
                          setTempPg(tempPg.filter((item) => item !== pg.label));
                        }}
                      />
                    </Tag>
                  ))}
                </Flex>
                <Flex direction={'column'} gap={'4px'}>
                  <Text fontSize={'14px'} fontWeight={'semibold'} color={'#7A7575'}>
                    MID
                  </Text>
                  <XForm
                    gap={'8px'}
                    forms={[
                      {
                        key: 'queryMid',
                        type: 'dropdown',
                        value: '',
                        placeholder: 'Select MID...',
                        isClearable: true,
                        options: midList,
                        onChange: (value: string) => {
                          console.log(value);
                          if (mid.includes(value) || !value) {
                            return;
                          }
                          setMid((prev) => [...prev, value]);
                          // setIsSelecting(true);
                        },
                        onInputChange: (inputValue: string) => {
                          setQueryMid(inputValue);
                        },
                        onMenuScrollToBottom: loadMoreMid,
                      },
                    ]}
                  />
                  {/* <XInputSelect
                    key='queryMid'
                    type={'dropdown'}
                    value={''}
                    options={midList}
                    onChange={(e) => {
                      if (mid.includes(e) && e === '') {
                        return;
                      }
                      setMid((prev) => [...prev, e]);
                    }}
                  /> */}
                </Flex>
                <Flex flexWrap={'wrap'} gap={'10px'}>
                  {mid.map((item, index) => (
                    <Tag
                      key={index}
                      size="md"
                      outlineColor={'#2394E5'}
                      borderRadius={'2.5px'}
                      background={'#EDF6FF'}
                      m={1}
                      px={3}
                    >
                      <TagLabel color={'#2394E5'}>{item}</TagLabel>
                      <TagCloseButton
                        color={'#2394E5'}
                        onClick={() => handleRemoveMid(item.toString())}
                      />
                    </Tag>
                  ))}
                </Flex>
              </Flex>
            </Flex>
          </ModalBody>
          <ModalFooter>
            <Flex gap="12px" justify="flex-end" w="100%">
              <Button
                rounded={20}
                borderWidth={'1px'}
                background={'white'}
                color={'#000'}
                borderColor={'#cccccc'}
                onClick={() => {
                  resetFilter();
                }}
              >
                Reset
              </Button>
              <Button
                rounded={20}
                colorScheme="blue"
                isDisabled={
                  !range_date ||
                  range_date.length < 2 ||
                  !range_date[0] ||
                  !range_date[1] ||
                  moment(range_date[1]).diff(range_date[0], 'days') >= 90
                }
                onClick={async () => {
                  setSelectedPgList(tempSelectedPgList);
                  setPage(0);
                  setLoadingSummary(true);
                  setLoading(true);

                  setIsAdvancedFilterOpen(false);

                  // Use immediate values in API call to avoid race condition
                  await getListTransaction();

                  await getSummaryTransaction();
                }}
              >
                Apply Filter
              </Button>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </TemplateAuth>
  );

  function action(trx: Transaction, getStatus?: any) {
    let paymentData;
    if (trx.data_qris?.length > 0) {
      paymentData = trx.data_qris;
    } else if (trx.data_ewallet?.length > 0) {
      paymentData = trx.data_ewallet;
    } else if (trx.data_virtual_account?.length > 0) {
      paymentData = trx.data_virtual_account;
    } else if (trx.data_ovo?.length > 0) {
      paymentData = trx.data_ovo;
    }

    const currentStatus = paymentData ? getStatus(paymentData) : 'UNKNOWN';
    return (
      <Popover variant={'responsive'}>
        <PopoverTrigger>
          <Text ml={1} cursor={'pointer'} onClick={(e) => e.stopPropagation()}>
            ...
          </Text>
        </PopoverTrigger>
        <Portal>
          <PopoverContent maxWidth="280px" maxHeight="300px" marginRight="62px">
            <PopoverBody>
              <Flex direction={'column'} gap={3} mr={2}>
                <Flex align={'center'} position={'relative'} cursor={'pointer'}>
                  <Link href={`/main/transaction/${trx.id}`}>
                    <Box position={'absolute'} zIndex={99}>
                      <Image
                        ml={1}
                        w={'20px'}
                        h={'20px'}
                        objectFit={'contain'}
                        src={'/icons/eye.svg'}
                      />
                    </Box>
                    <Text ml={8}>Detail Transaction</Text>
                  </Link>
                </Flex>
                {props.admin.role.list_role_permission
                  .map((rp: RolePermission) => rp.permission?.label.toLowerCase())
                  .includes('core-log') && (
                    <Flex
                      align={'center'}
                      position={'relative'}
                      cursor={'pointer'}
                      onClick={() => {
                        showLogStatus(trx);
                        setCallbackUrl('');
                      }}
                    >
                      {/* <Link
                      href={`/main/transaction/${trx.id}/log-status?partner_reff=${trx.partner_reff}`}
                    > */}
                      <Box position={'absolute'} zIndex={99}>
                        <Image
                          ml={1}
                          w={'20px'}
                          h={'20px'}
                          objectFit={'contain'}
                          src={'/icons/icon-log-status.svg'}
                        />
                      </Box>
                      <Text ml={8}>Log Status</Text>
                      {/* </Link> */}
                    </Flex>
                  )}
                <Flex
                  align={'center'}
                  position={'relative'}
                  cursor={'pointer'}
                  onClick={() => {
                    setTransaction(trx);
                    modalUpdate.onOpen();
                  }}
                >
                  <Box position={'absolute'} zIndex={99}>
                    <Image
                      ml={1}
                      w={'20px'}
                      h={'20px'}
                      objectFit={'contain'}
                      src={'/icons/repeat-circle-2.svg'}
                    />
                  </Box>
                  <Text ml={8}>Update Status</Text>
                </Flex>
                {(currentStatus === 'UNPAID' ||
                  currentStatus === 'PAID' ||
                  currentStatus === 'EXPIRED') && (
                    <Flex
                      align={'center'}
                      position={'relative'}
                      cursor={'pointer'}
                      onClick={() => {
                        setTransaction(trx);
                        modalVoid.onOpen();
                      }}
                    >
                      <Box position={'absolute'} zIndex={99}>
                        <Image
                          ml={1}
                          w={'20px'}
                          h={'20px'}
                          objectFit={'contain'}
                          src={'/icons/void.svg'}
                        />
                      </Box>
                      <Text ml={8}>Void</Text>
                    </Flex>
                  )}
                {(currentStatus === 'PAID' || currentStatus === 'SETTLED') && (
                  <Flex
                    align={'center'}
                    position={'relative'}
                    cursor={'pointer'}
                    onClick={() => {
                      setTransaction(trx);
                      setWebhookType('PAID');
                      modalResend.onOpen();
                    }}
                  >
                    <Box position={'absolute'} zIndex={99}>
                      <Image
                        ml={1}
                        w={'20px'}
                        h={'20px'}
                        objectFit={'contain'}
                        src={'/icons/send-2.svg'}
                      />
                    </Box>
                    <Text ml={8}>Resend Webhook Paid</Text>
                  </Flex>
                )}
                {currentStatus === 'SETTLED' && (
                  <Flex
                    align={'center'}
                    position={'relative'}
                    cursor={'pointer'}
                    onClick={() => {
                      setTransaction(trx);
                      setWebhookType('SETTLED');
                      modalResend.onOpen();
                    }}
                  >
                    <Box position={'absolute'} zIndex={99}>
                      <Image
                        ml={1}
                        w={'20px'}
                        h={'20px'}
                        objectFit={'contain'}
                        src={'/icons/tick-circle.svg'}
                      />
                    </Box>
                    <Text ml={8}>Resend Webhook Settled</Text>
                  </Flex>
                )}
                {props.admin.role.list_role_permission
                  .map((rp: RolePermission) => rp.permission?.label.toLowerCase())
                  .includes('watchlist-fraud') &&
                  currentStatus === 'SETTLED' && (
                    <Flex
                      align={'center'}
                      position={'relative'}
                      cursor={'pointer'}
                      onClick={() => {
                        setTransaction(trx);
                        modalFraud.onOpen();
                      }}
                    >
                      <Box position={'absolute'} zIndex={99}>
                        <Image
                          ml={1}
                          w={'20px'}
                          h={'20px'}
                          objectFit={'contain'}
                          src={'/icons/wallet-search.svg'}
                        />
                      </Box>
                      <Text ml={8}>Add Potential Fraud</Text>
                    </Flex>
                  )}
              </Flex>
            </PopoverBody>
          </PopoverContent>
        </Portal>
      </Popover>
    );
  }

  function modalResendWebhook(transaction: Transaction) {
    return (
      <Modal
        isOpen={modalResend.isOpen}
        onClose={() => {
          modalResend.onClose();
          setCallbackUrl('');
        }}
        isCentered
      >
        <ModalOverlay />
        <ModalContent>
          <Flex py={6}>
            <Image src={'/icons/repeat-circle.svg'} mr={3} width={'80px'} pl={6}></Image>
            <Text my={'auto'} fontWeight={'bold'} fontSize={'xl'}>
              Resend Webhook {webhookType} to Merchant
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
              onClick={() => {
                modalResend.onClose();
                setCallbackUrl('');
              }}
              color={'white'}
              bgColor={'#0085E4'}
              mr={3}
            >
              Cancel
            </Button>
            <Button
              isLoading={loading_resend_webhook}
              bgColor={'white'}
              color={'#0085E4'}
              border={'solid 1px #0085E4'}
              onClick={() => {
                resendWebhookTransaction(transaction);
                setCallbackUrl('');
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
        onClose={() => {
          modalUpdate.onClose();
          setCallbackUrl('');
        }}
        isCentered
      >
        <ModalOverlay />
        <ModalContent>
          <Flex py={6}>
            <Image src={'/icons/icon-popup-url-circle.svg'} mr={3} width={'80px'} pl={6}></Image>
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
            <Button onClick={modalUpdate.onClose} color={'white'} bgColor={'#0085E4'} mr={3}>
              Cancel
            </Button>
            <Button
              isLoading={loading_update_status}
              bgColor={'white'}
              color={'#0085E4'}
              border={'solid 1px #0085E4'}
              onClick={() => {
                updateStatusTransaction(transaction);
                setCallbackUrl('');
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
      <Modal isOpen={modalFraud.isOpen} onClose={modalFraud.onClose} isCentered size={'lg'}>
        <ModalOverlay />
        <ModalContent>
          <Flex pt={10} pb={5}>
            <Image src={'/icons/money-remove.svg'} mr={4} width={'80px'} pl={6}></Image>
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
            <Button onClick={modalFraud.onClose} color={'white'} bgColor={'#0085E4'} mr={3}>
              Cancel
            </Button>
            <Button
              isLoading={loading_fraud_status}
              bgColor={'white'}
              color={'#0085E4'}
              border={'solid 1px #0085E4'}
              onClick={() => {
                updateFraudStatus(transaction);
                setFraudTransaction('');
              }}
            >
              Fraud
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  }

  function modalLogStatus(transaction: Transaction) {
    return (
      <Modal
        isOpen={modalLog.isOpen}
        onClose={modalLog.onClose}
        size="5xl" // Increased modal size to fit the additional column
      >
        <ModalOverlay />
        <ModalContent>
          <Flex pt={10} pb={5}>
            <Text my={'auto'} fontWeight={'bold'} fontSize={'3xl'} pl={5}>
              Log Status
            </Text>
            <Flex direction="column" ml={4}>
              <Text fontSize={'sm'} color="gray.600">
                {`Partner Ref: ${transaction.partner_reff || 'N/A'}`}
              </Text>
              <Text fontSize={'sm'} color="gray.600">
                {`Transaction ID: ${transaction.identifier_id || 'N/A'}`}
              </Text>
              <Text fontSize={'xs'} color="gray.500" mt={1}>
                Shows logs containing either value
              </Text>
            </Flex>
          </Flex>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <XTable
              loading={loading}
              data={{
                header: [
                  {
                    label: 'To',
                    key: 'from',
                    renderValue(log: CoreLog) {
                      if (log.url.includes('oyindonesia')) {
                        return 'OY';
                      } else if (log.url.includes('paylabs')) {
                        return 'PAYLABS';
                      } else if (log.url.includes('onebrick')) {
                        return 'ONEBRICK';
                      } else if (log.url.includes('1-pay')) {
                        return 'ONEPAY';
                      } else {
                        return 'MERCHANT';
                      }
                    },
                  },
                  {
                    label: 'Date Created',
                    key: 'id',
                    renderValue(log: CoreLog) {
                      return moment(log.created_at).format('DD MMMM YYYY, HH:mm');
                    },
                  },
                  {
                    label: 'Method',
                    key: 'method',
                    renderValue(log: CoreLog) {
                      switch (log.method?.toUpperCase()) {
                        case 'GET':
                          return <Badge colorScheme="blue">{log.method}</Badge>;
                        case 'POST':
                          return <Badge colorScheme="green">{log.method}</Badge>;
                        case 'PUT':
                          return <Badge colorScheme="orange">{log.method}</Badge>;
                        case 'DELETE':
                          return <Badge colorScheme="red">{log.method}</Badge>;
                        case 'PATCH':
                          return <Badge colorScheme="purple">{log.method}</Badge>;
                        default:
                          return <Badge>{log.method || 'UNKNOWN'}</Badge>;
                      }
                    },
                  },
                  {
                    label: 'Request Body',
                    key: 'request_body',
                    renderValue(log: CoreLog) {
                      if (!log?.request_body) return '-';

                      try {
                        const data = JSON.parse(log.request_body || '{}');
                        return <ChakraJsonDisplay data={data} />;
                      } catch (error) {
                        return (
                          <Box color="red.500" p={2} fontSize="sm">
                            <Text fontWeight="bold">Error parsing JSON</Text>
                            <Code
                              colorScheme="gray"
                              p={2}
                              mt={1}
                              borderRadius="md"
                              whiteSpace="pre-wrap"
                              display="block"
                              maxH="150px"
                              overflowY="auto"
                              width="100%"
                              fontSize="xs"
                            >
                              {log.request_body}
                            </Code>
                          </Box>
                        );
                      }
                    },
                  },
                  {
                    label: 'Response Data',
                    key: 'response_data',
                    renderValue(log: CoreLog) {
                      if (!log?.response_data) return '-';

                      try {
                        let data;

                        // Parse and format JSON data based on source
                        if (log.url.includes('onebrick')) {
                          const rawData = JSON.parse(log.response_data || '{}');
                          // Structure the data for better readability
                          data = {
                            status: rawData.status,
                            data: rawData.data,
                          };
                        } else {
                          data = JSON.parse(log.response_data || '{}');
                        }

                        return <ChakraJsonDisplay data={data} isLimit maxChars={50} />;
                      } catch (error) {
                        return (
                          <Box color="red.500" p={2} fontSize="sm">
                            <Text fontWeight="bold">Error parsing JSON</Text>
                            <Code
                              colorScheme="gray"
                              p={2}
                              mt={1}
                              borderRadius="md"
                              whiteSpace="pre-wrap"
                              display="block"
                              maxH="150px"
                              overflowY="auto"
                              width="100%"
                              fontSize="xs"
                            >
                              {log.response_data}
                            </Code>
                          </Box>
                        );
                      }
                    },
                  },
                  {
                    label: 'URL',
                    key: 'url',
                    renderValue(log: CoreLog) {
                      return (
                        <Box maxW="250px" overflow="hidden" textOverflow="ellipsis">
                          <Tooltip label={log?.url || ''}>
                            <Text>{log?.url || ''}</Text>
                          </Tooltip>
                        </Box>
                      );
                    },
                  },
                  {
                    label: 'Status',
                    key: 'status',
                    renderValue(log: CoreLog) {
                      if (log?.status === 'success') {
                        return <Badge colorScheme="green">SUCCESS</Badge>;
                      } else if (log?.status === 'pending') {
                        return <Badge colorScheme="yellow">PENDING</Badge>;
                      } else if (log?.status === 'failed') {
                        return <Badge colorScheme="red">FAILED</Badge>;
                      } else if (log?.status === 'error') {
                        return <Badge colorScheme="red">ERROR</Badge>;
                      } else {
                        return (
                          <Badge colorScheme="red">
                            {(log?.status ?? 'UNKNOWN').toUpperCase()}
                          </Badge>
                        );
                      }
                    },
                  },
                ],
                data: core_log.data,
              }}
            />
          </ModalBody>
          <ModalFooter>
            <Button onClick={modalLog.onClose} color={'white'} bgColor={'grey'} mx={'auto'}>
              Close
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  }

  function modalVoidTransaction(transaction: Transaction) {
    // Get payment method
    const getPaymentMethod = () => {
      if (transaction.data_qris && transaction.data_qris.length > 0) {
        return 'QRIS';
      } else if (transaction.data_ewallet && transaction.data_ewallet.length > 0) {
        return 'E-Wallet';
      } else if (transaction.data_ovo && transaction.data_ovo.length > 0) {
        return 'OVO';
      } else if (transaction.data_virtual_account && transaction.data_virtual_account.length > 0) {
        return `${transaction.type?.assign_payment_method?.channel?.name?.toUpperCase()} - ${transaction.data_virtual_account[0].virtual_account_number
          }`;
      } else {
        return '-';
      }
    };

    // Get payment gateway
    const getPaymentGateway = () => {
      return (
        transaction?.pg_name?.toLocaleUpperCase() ||
        transaction?.type?.assign_payment_method?.pg?.name?.toLocaleUpperCase() ||
        '-'
      );
    };

    return (
      <Modal isOpen={modalVoid.isOpen} onClose={modalVoid.onClose} isCentered>
        <ModalOverlay />
        <ModalContent maxW="450px">
          <ModalHeader
            fontSize="20px"
            fontWeight="bold"
            color="#000"
            // borderBottom="1px dashed #E0E0E0"
            pb={4}
          >
            Void Transaction
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody py={6}>
            <Flex direction="column" gap={3}>
              <Text fontSize="14px" color="#666" mb={2}>
                Please check the following details:
              </Text>
              <Box bgColor="#F5F5F5" borderRadius="8px" p={4}>
                <Flex direction="column" gap={2}>
                  <Flex>
                    <Text fontSize="14px" color="#000" minW="140px">
                      Payment Gateway
                    </Text>
                    <Text fontSize="14px" color="#000" mr={2}>
                      :
                    </Text>
                    <Text fontSize="14px" color="#000" fontWeight="500">
                      {getPaymentGateway()}
                    </Text>
                  </Flex>
                  <Flex>
                    <Text fontSize="14px" color="#000" minW="140px">
                      Transaction ID
                    </Text>
                    <Text fontSize="14px" color="#000" mr={2}>
                      :
                    </Text>
                    <Text fontSize="14px" color="#000" fontWeight="500">
                      {transaction.id}
                    </Text>
                  </Flex>
                  <Flex>
                    <Text fontSize="14px" color="#000" minW="140px">
                      Partner Reff
                    </Text>
                    <Text fontSize="14px" color="#000" mr={2}>
                      :
                    </Text>
                    <Text fontSize="14px" color="#000" fontWeight="500">
                      {transaction.partner_reff || '-'}
                    </Text>
                  </Flex>
                  <Flex>
                    <Text fontSize="14px" color="#000" minW="140px">
                      Payment Method
                    </Text>
                    <Text fontSize="14px" color="#000" mr={2}>
                      :
                    </Text>
                    <Text fontSize="14px" color="#000" fontWeight="500">
                      {getPaymentMethod()}
                    </Text>
                  </Flex>
                  <Flex>
                    <Text fontSize="14px" color="#000" minW="140px">
                      Fee Final
                    </Text>
                    <Text fontSize="14px" color="#000" mr={2}>
                      :
                    </Text>
                    <Text fontSize="14px" color="#000" fontWeight="500">
                      {formatRupiah(
                        Number(transaction.fee_final) + Number(transaction.aditional_fee_final)
                      )}
                    </Text>
                  </Flex>
                  <Flex>
                    <Text fontSize="14px" color="#000" minW="140px">
                      Amount
                    </Text>
                    <Text fontSize="14px" color="#000" mr={2}>
                      :
                    </Text>
                    <Text fontSize="14px" color="#000" fontWeight="500">
                      {formatRupiah(transaction.amount)}
                    </Text>
                  </Flex>
                </Flex>
              </Box>
              <Text fontSize="14px" color="#666" mt={3} pt={4}>
                Ensure all information is correct before void the transaction
              </Text>
            </Flex>
          </ModalBody>
          <ModalFooter gap={3}>
            <Button
              onClick={modalVoid.onClose}
              bgColor="#FF0000"
              color="white"
              _hover={{ bgColor: '#CC0000' }}
              borderRadius="25px"
              px={8}
              width="48%"
            >
              Cancel
            </Button>
            <Button
              onClick={() => voidTransaction(transaction)}
              isLoading={loading_void}
              bgColor="white"
              color="#000"
              borderWidth="1px"
              borderColor="#E0E0E0"
              _hover={{ bgColor: '#F5F5F5' }}
              borderRadius="25px"
              px={8}
              width="48%"
            >
              Yes, Void
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  }
}
