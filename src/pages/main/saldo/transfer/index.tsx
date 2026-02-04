import { AButton } from '@/components/button/AButton';
import { currencyFormatter, formatRupiah } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { defaultErrorToastProps, defaultSuccessToastProps, IPagination } from '@/util';
import {
  Badge,
  Box,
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
  Tag,
  Text,
  Tooltip,
  useDisclosure,
  useToast,
  Code,
  Popover,
  PopoverTrigger,
  PopoverBody,
  Portal,
  PopoverContent,
  Link,
  Card,
  ModalHeader,
  TagCloseButton,
  TagLabel,
  Divider,
  Skeleton,
} from '@chakra-ui/react';
import axios from 'axios';
import { SendMoneyTransaction as Trx } from 'data-design/src/entity/SendMoneyTransaction.entity';
import { CoreLog } from 'data-design/src/entity/CoreLog.entity';
import moment from 'moment';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../../cookies.util';
import { OptionData } from '@/components/form/interface';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import { XForm } from '@/components/form/XForm';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { Type } from 'data-design/src/entity/AssignPaymentMethod.entity';
import { ModalExportLoading } from '@/components/modal/ModalExportLoading';
import { OnModalReady } from '@/components/modal/ModalInfo';
import { ChakraJsonDisplay } from '@/components/json/json-formatter';
import { MasterPG } from 'data-design/src/entity/MasterPG.entity';
import { RolePermission } from 'data-design/src/entity/RolePermission.entity';
import { XInputRangeDate } from '@/components/form/input/XInputRangeDate';
import { XInputSelect } from '@/components/form/input/XInputSelect';
import { channel } from 'diagnostics_channel';
import { XInputRangeDateCustomDialog } from '@/components/form/input/XInputRangeDateCustomDialog';

export const getServerSideProps = generateGetServerSideProps('transfer');

export namespace SendMoneyTransactionData {
  export interface SummaryTransfer {
    total: number;
    volume: number;
  }
}

export namespace TransactionData {
  export interface detailSummary {
    count: number;
    vol: number;
    fee_final: number;
  }
  export interface SummaryTransaction {
    volume_total: detailSummary;
    volume_success: detailSummary;
    volume_on_process: detailSummary;
    volume_failed: detailSummary;
  }
}

interface SendMoneyTransaction extends Trx { }

export default function (props: WithAdminPageProps) {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const router = useRouter();
  const { type } = router.query;
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading_log_status, setLoadingLogStatus] = useState<boolean>(false);

  const [callback_url, setCallbackUrl] = useState<string>('');
  const [description_fraud, setDescriptionFraud] = useState<string>('');
  const [transaction, setTransaction] = useState<SendMoneyTransaction>({} as any);
  const [core_log, setCoreLog] = useState<IPagination<CoreLog>>({
    total: 0,
    data: [],
  });

  const [loading_update_status, setLoadingUpdateStatus] = useState<boolean>(false);
  const [loading_resend_webhook, setLoadingResendWebhook] = useState<boolean>(false);
  const [loading_update_fraud, setLoadingUpdateFraud] = useState<boolean>(false);
  const [loading_void, setLoadingVoid] = useState<boolean>(false);

  const modalResend = useDisclosure();
  const modalUpdate = useDisclosure();
  const modalFraud = useDisclosure();
  const modalLog = useDisclosure();
  const modalVoid = useDisclosure();

  const [loading, setLoading] = useState<boolean>(true);
  const [loadingSummary, setLoadingSummary] = useState<boolean>(true);
  const [list_transaction, setListTransaction] = useState<IPagination<SendMoneyTransaction>>({
    total: 0,
    data: [],
  });
  const [list_merchant, setListMerchant] = useState<IPagination<SendMoneyTransaction>>({
    total: 0,
    data: [],
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [q, setQ] = useState<string>('');
  const [queryBank, setQueryBank] = useState<string>('');
  const [queryStatus, setQueryStatus] = useState<string>('');
  const [querymerchantName, setQueryMerchantName] = useState<string>('');
  const [optionsBank, setOptionsBank] = useState<{ label: string; value: string }[]>([]);
  const [type_date, setTypeDate] = useState<string>('CREATED_DATE');

  const getChannelOptions = async () => {
    try {
      const response = await axios.get('/multi-biller/channel/filter', {
        params: {
          limit: 9999,
          offset: 0,
          group: 'TRANSFER',
        },
      });
      if (response.data.data) {
        setOptionsBank(
          response.data.data.map((channel: any) => ({
            label: channel.name,
            value: channel.channel_code,
          }))
        );
      }
    } catch (error) {
      console.error('Failed to fetch channel options:', error);
    }
  };
  const [pg, setPg] = useState<string[]>([]);
  const [pgList, setPGList] = useState<any>([]);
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

  const [optionsMerchant, setOptionsMerchant] = useState<{ label: string; value: string }[]>([]);
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().toDate(),
    moment().toDate(),
  ]);
  const total_page = Math.ceil(list_transaction.total / limit);
  const toast = useToast();
  const DEFAULT_DETAIL_SUMMARY: TransactionData.detailSummary = {
    count: 0,
    vol: 0,
    fee_final: 0,
  };
  const DEFAULT_SUMMARY_TRANSACTION: TransactionData.SummaryTransaction = {
    volume_total: { ...DEFAULT_DETAIL_SUMMARY },
    volume_success: { ...DEFAULT_DETAIL_SUMMARY },
    volume_on_process: { ...DEFAULT_DETAIL_SUMMARY },
    volume_failed: { ...DEFAULT_DETAIL_SUMMARY },
  };
  const [summary, setSummary] = useState<TransactionData.SummaryTransaction>(
    DEFAULT_SUMMARY_TRANSACTION
  );

  const FRAUD_VARIABLE = {
    UP: 95,
    DOWN: 75,
  };

  const [isAdvanceFilter, setAdvance] = useState<boolean>(false);
  const [validRange, setValidRange] = useState<boolean>(true);

  async function getSummaryTransaction() {
    setLoadingSummary(true);
    if (!range_date[0] || !range_date[1]) {
      return;
    }

    if (moment(range_date[1]).diff(range_date[0], 'days') >= 90) {
      return;
    }

    const params = {
      limit,
      offset: page * limit,
      start_date: moment(range_date[0]).format('YYYY-MM-DD'),
      end_date: moment(range_date[1]).format('YYYY-MM-DD'),
      account_name: q,
      merchant_name: querymerchantName,
      status: queryStatus,
      bank_code: queryBank,
      pg_name: pg,
      type_date: type_date,
    };

    try {
      const response = await axios.get('/send-money/summary', { params });
      setSummary(response.data.data);
    } catch (err: any) {
      console.error(err);
      toast({
        description: 'Failed to fetch summary: ' + err.toString(),
        ...defaultErrorToastProps,
      });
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

    const params = {
      limit,
      offset: page * limit,
      start_date: moment(range_date[0]).format('YYYY-MM-DD'),
      end_date: moment(range_date[1]).format('YYYY-MM-DD'),
      account_name: q,
      merchant_name: querymerchantName,
      status: queryStatus,
      bank_code: queryBank,
      pg_name: pg,
      type_date: type_date,
    };

    try {
      const response = await axios.get('/send-money', { params });
      setListTransaction(response.data);
      // setSummary(response.data.summary); // Removed: Handled by getSummaryTransaction now
      if (response.data.total === 0) {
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

  async function showLogStatus(transaction: SendMoneyTransaction) {
    setLoadingLogStatus(true);
    try {
      const params = {
        merchant_id: transaction.merchant.id,
        q: transaction.partner_reff,
      };

      const response = await axios.get('/core-log', { params });
      const logItems = response.data;

      setCoreLog(logItems);
      if (response.data.data.length === 0) {
        toast({
          description: 'Data tidak ditemukan atau tidak ada transaksi',
          ...defaultErrorToastProps,
        });
        return;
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
      if (list_transaction.total === 0) {
        toast({
          description: 'No transactions found for export.',
          ...defaultErrorToastProps,
        });
        return;
      }

      modalExport?.open();
      const limitData: number | any = process.env.LIMIT_EXPORT_DATA ?? 1000;
      const totalFile = Math.ceil(list_transaction.total / limitData);

      const take = parseInt(limitData);
      let skip = 0;

      const bufferList = [];

      for (let i = 1; i <= totalFile; i++) {
        const data = await axios.get('/send-money/export', {
          params: {
            offset: skip,
            limit: take,
            start_date: moment(range_date[0]).format('YYYY-MM-DD'),
            end_date: moment(range_date[1]).format('YYYY-MM-DD'),
            account_name: q,
            merchant_name: querymerchantName,
            status: queryStatus,
            bank_code: queryBank,
            pg_name: pg,
            type_date: type_date,
          },
        });

        bufferList.push(data.data.buffer);
        skip += take;
        setProgressExport((i / totalFile) * 100);
      }

      const zip = new JSZip();

      let i = 1;
      bufferList.forEach((file: any) => {
        zip.file(`Transfer List Part ${i}.xlsx`, file.data);
        i = i + 1;
      });

      const content = await zip.generateAsync({ type: 'blob' });
      setTimeout(() => {
        saveAs(content, `Transfer List ${moment().format('DD-MM-YYYY HH-mm-ss')}.zip`);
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

  async function getListMerchant() {
    try {
      const response = await axios.get('/merchant/filter', {
        params: {
          limit: 9999,
          offset: 0,
          only_production: true,
          q: '',
          menu: 'TRANSFER',
        },
      });

      const merchants: any = response?.data;
      setOptionsMerchant(
        Array.from(
          new Set(
            merchants.data.map((merchant: Merchant) => ({
              label: merchant.name,
              value: merchant.name,
            }))
          )
        )
      );
    } catch (err: any) {
      toast({
        description: err.toString(),
        ...defaultErrorToastProps,
      });
    }
  }

  async function updateStatusTransaction(transaction: SendMoneyTransaction) {
    setLoadingUpdateStatus(true);
    try {
      await axios.put(`/check-status/transfer/${transaction.id}`, {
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

  async function resendWebhookTransaction(transaction: SendMoneyTransaction) {
    setLoadingResendWebhook(true);
    try {
      await axios.put(`/resend-webhook/transfer/${transaction.id}`, {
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
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingResendWebhook(false);
    }
  }

  async function updateStatusFraud(transaction: SendMoneyTransaction) {
    setLoadingUpdateFraud(true);
    try {
      await axios.put(`/insert-fraud-list/${transaction.id}`, {
        description_fraud: description_fraud,
        merchant_id: transaction.merchant.id,
      });
      toast({
        description: 'Insert Fraud Success',
        ...defaultSuccessToastProps,
      });
      modalFraud.onClose();
      getListTransaction();
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingUpdateFraud(false);
    }
  }

  async function voidTransfer(transaction: SendMoneyTransaction) {
    setLoadingVoid(true);
    try {
      const response = await axios.post('/void-refund', {
        partner_reff: [transaction.partner_reff],
        type:
          transaction.pra_disburse?.assign_payment_method?.type === 'WITHDRAW'
            ? 'WITHDRAW'
            : 'TRANSFER',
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
        description: err.response?.data?.toString() || 'Failed to void transfer',
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingVoid(false);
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

  const handleRemovePg = (pg: string) => {
    setPg((prev) => prev.filter((item) => item !== pg));
  };

  const resetFilter = async () => {
    setLoading(true);
    setLoadingSummary(true);

    const params = {
      limit,
      offset: 0,
      start_date: moment(moment().toDate()).format('YYYY-MM-DD'),
      end_date: moment(moment().toDate()).format('YYYY-MM-DD'),
    };

    try {
      const response = await axios.get('/send-money', { params });
      setListTransaction(response.data);
      getSummaryTransaction(); // Refresh summary on reset
      if (response.data.total === 0) {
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
      setLoadingSummary(false);
      setIsLoadedDataInit(true);
      setAdvance(false);
      setRangeDate([moment().toDate(), moment().toDate()]);
      setQueryBank('');
      setQueryStatus('');
      setQueryMerchantName('');
      setPg([]);
    }
  };

  useEffect(() => {
    (async () => {
      await getListTransaction();
      await getSummaryTransaction(); // Init fetch
    })();
  }, []);

  const handleOpenFilter = () => {
    if (pgList.length === 0) getListPG();
    if (optionsBank.length === 0) getChannelOptions();
    if (optionsMerchant.length === 0) getListMerchant();
    setAdvance(true);
  };

  useEffect(() => {
    if (isLoadedDataInit) {
      (async () => {
        await getListTransaction();
      })();
    }
  }, [page]);

  useEffect(() => {
    if (isLoadedDataInit) {
      setPage(0);
    }
  }, [limit]);

  useEffect(() => {
    if (isLoadedDataInit) {
      setPage(0);
      (async () => {
        await getListTransaction();
        await getSummaryTransaction();
      })();
    }
  }, [q]);

  useEffect(() => {
    if (range_date.length < 2) {
      return;
    }

    const start_date = range_date[0];
    const end_date = moment(range_date[1]);
    end_date.set({ h: 23, m: 59, s: 59 });

    const diff_day = end_date.diff(start_date, 'days');
    if (diff_day < 90) {
      setValidRange(true);
      return;
    }
    if (diff_day >= 90) {
      setValidRange(false);
      toast({
        description: 'Date cannot over than 3 month',
        ...defaultErrorToastProps,
      });
      return;
    }
  }, [range_date]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Send Money',
              href: '/main',
            },
            {
              label: 'History Transfer',
              href: '/main/saldo/transfer',
            },
          ]}
        />
        <Flex justify={'space-between'}>
          <Flex w={'100%'} direction={'column'} gap={'24px'}>
            <Text fontSize={'1.9em'} fontWeight={900}>
              History Transfer Merchant
            </Text>
            <Skeleton
              isLoaded={!loadingSummary}
              borderRadius={10}
            >
              <Card w={'100%'} h={'154px'} bg={'white'} borderRadius={'8px'}>
                <Flex w={'100%'} h={'100%'} direction={'column'} justifyContent={'space-between'}>
                  <Flex direction={'row'} w={'100%'} h={'82px'} py={'16px'} px={'30px'}>
                    <Box w={'100%'} h={'100%'}>
                      <Flex direction={'row'} gap={'8px'} mb={'6px'}>
                        <Text color={'gray.400'} fontWeight={'bold'}>
                          Total Volume Success Transfer
                        </Text>
                      </Flex>
                      <Text color={'black'} fontSize={'26px'} fontWeight={'bold'}>
                        {formatRupiah(summary?.volume_success.vol)}
                      </Text>
                      <Text color={'gray.400'} fontSize={'12px'}>
                        Fee Final{' '}
                        <Text as={'span'} fontWeight={'bold'}>
                          {formatRupiah(summary?.volume_success?.fee_final || 0)}
                        </Text>
                      </Text>
                    </Box>
                    <Box w={'100%'} h={'100%'}>
                      <Flex direction={'row'} gap={'8px'} mb={'6px'}>
                        <Text color={'gray.400'} fontWeight={'bold'}>
                          Total Volume Process Transfer
                        </Text>
                      </Flex>
                      <Text color={'black'} fontSize={'26px'} fontWeight={'bold'}>
                        {formatRupiah(summary?.volume_on_process.vol)}
                      </Text>
                      <Text color={'gray.400'} fontSize={'12px'}>
                        Fee Final{' '}
                        <Text as={'span'} fontWeight={'bold'}>
                          {formatRupiah(summary?.volume_on_process?.fee_final || 0)}
                        </Text>
                      </Text>
                    </Box>
                  </Flex>
                  <Flex
                    direction={'row'}
                    w={'100%'}
                    h={'46px'}
                    bg={'#0085E4'}
                    borderBottomRadius={'8px'}
                  >
                    <Flex
                      justifyContent={'center'}
                      alignItems={'center'}
                      w={'100%'}
                      h={'100%'}
                      gap={'8px'}
                    >
                      <Text fontWeight={'thin'} color={'#FFFFFF'} fontSize={'15px'}>
                        Total
                      </Text>
                      <Text fontWeight={'semibold'} color={'#FFFFFF'}>
                        {summary?.volume_total.count}
                      </Text>
                    </Flex>
                    <Flex
                      justifyContent={'center'}
                      alignItems={'center'}
                      w={'100%'}
                      h={'100%'}
                      gap={'8px'}
                    >
                      <Text fontWeight={'thin'} color={'#FFFFFF'} fontSize={'15px'}>
                        Success
                      </Text>
                      <Text fontWeight={'semibold'} color={'#FFFFFF'}>
                        {summary?.volume_success.count}
                      </Text>
                    </Flex>
                    <Flex
                      justifyContent={'center'}
                      alignItems={'center'}
                      w={'100%'}
                      h={'100%'}
                      gap={'8px'}
                    >
                      <Text fontWeight={'thin'} color={'#FFFFFF'} fontSize={'15px'}>
                        On Process
                      </Text>
                      <Text fontWeight={'semibold'} color={'#FFFFFF'}>
                        {summary?.volume_on_process.count}
                      </Text>
                    </Flex>
                    <Flex
                      justifyContent={'center'}
                      alignItems={'center'}
                      w={'100%'}
                      h={'100%'}
                      gap={'8px'}
                    >
                      <Text fontWeight={'thin'} color={'#FFFFFF'} fontSize={'15px'}>
                        Failed
                      </Text>
                      <Text fontWeight={'semibold'} color={'#FFFFFF'}>
                        {summary?.volume_failed.count}
                      </Text>
                    </Flex>
                  </Flex>
                </Flex>
              </Card>
            </Skeleton>
          </Flex>
          <Portal>
            {modalResendWebhook(transaction)}
            {modalUpdateStatus(transaction)}
            {modalUpdateFraud(transaction)}
            {modalLogStatus(transaction)}
            {modalVoidTransfer(transaction)}
            {modalAdvanceFilter()}
          </Portal>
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
                    placeholder={'Search by name, reff'}
                    disabledDateFilter={true}
                    clearValue={q === ''}
                  />
                </Flex>
              </Flex>
              <Flex gap={'12px'}>
                <AButton
                  onClick={handleOpenFilter}
                  bgColor={'white'}
                  color={'#2394E5'}
                  borderWidth={'1px'}
                  borderColor={'#2394E5'}
                  gap={'10px'}
                >
                  <Image
                    src="/icons/icon-advance-filter.svg"
                    width={18}
                    height={18}
                    alt="advance-filter"
                  />
                  Advance filter
                </AButton>
                <AButton
                  isLoading={loading}
                  onClick={exportList}
                  bgColor={'white'}
                  color={'#2394E5'}
                  borderWidth={'1px'}
                  borderColor={'#2394E5'}
                  gap={'10px'}
                >
                  <Image src={'/icons/icon-export-new.svg'} width={17} height={17} alt={'export'} />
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
                  <>
                    <Badge
                      fontSize="sm"
                      px={3}
                      py={1}
                      borderRadius="10px"
                      bg="#EDF6FF"
                      color="#0085E4"
                      fontWeight="600"
                    >
                      {type_date === 'CREATED_DATE' && 'Created Date'}
                      {type_date === 'PROCESS_DATE' && 'On Process Date'}
                      {type_date === 'FAILED_DATE' && 'Failed Date'}
                      {type_date === 'SUCCESS_DATE' && 'Success Date'}{' '}
                      {moment(range_date[0]).format('DD MMM YYYY')} -{' '}
                      {moment(range_date[1]).format('DD MMM YYYY')}
                    </Badge>
                  </>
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
                {querymerchantName && (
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
                    {optionsMerchant.find((m) => m.value === querymerchantName)?.label ||
                      querymerchantName}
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
                {queryBank && (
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
                    {optionsBank.find((b) => b.value === queryBank)?.label || queryBank}
                  </Badge>
                )}
                {pg.length > 0 && (
                  <>
                    {pg.map((pg: string) => (
                      <Badge
                        key={pg}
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
              </Flex>
            </Flex>
            <Flex borderRadius={'12px'} bg={'#FFF'} direction={'column'} gap={'12px'}>
              <XTable
                loading={loading}
                data={{
                  // onRowClick(row: SendMoneyTransaction) {
                  //   window.location.href = `/main/saldo/transfer/${row.id}`;
                  // },
                  header: [
                    {
                      label: 'Created at',
                      key: 'transaction_date',
                      renderValue(trx: SendMoneyTransaction) {
                        return moment(trx.created_at).format('DD/MM/YYYY HH:mm');
                      },
                    },
                    {
                      label: 'Transaction ID',
                      key: 'id',
                      renderValue(trx: SendMoneyTransaction) {
                        return trx.id;
                      },
                    },
                    {
                      label: 'Fraud Status',
                      key: 'id',
                      renderValue(trx: SendMoneyTransaction) {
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
                      label: 'Merchant Reff',
                      key: 'merchant_ref',
                      renderValue(trx: SendMoneyTransaction) {
                        return trx.merchant_reff;
                      },
                    },
                    {
                      label: 'Partner Reff',
                      key: 'partner_reff',
                      renderValue(trx: SendMoneyTransaction) {
                        return trx.partner_reff;
                      },
                    },
                    {
                      label: 'Reference ID',
                      key: 'referenceNoThirdParty',
                      renderValue(trx: SendMoneyTransaction) {
                        return trx.referenceNoThirdParty;
                      },
                    },
                    {
                      label: 'Merchant Name',
                      key: 'merchant_name',
                      renderValue(trx: SendMoneyTransaction) {
                        return trx.merchant.name || '-';
                      },
                    },
                    {
                      label: 'Amount Transfered',
                      key: 'amount',
                      renderValue(trx: SendMoneyTransaction) {
                        return formatRupiah(trx.amount);
                      },
                    },
                    {
                      label: 'Fee',
                      key: 'fee',
                      renderValue(trx: SendMoneyTransaction) {
                        return formatRupiah(trx.fee_final);
                      },
                    },
                    {
                      label: 'Additional Fee',
                      key: 'additional_fee',
                      renderValue(trx: SendMoneyTransaction) {
                        return formatRupiah(trx.aditional_fee_final);
                      },
                    },
                    {
                      label: 'Fee Final',
                      key: 'transfer_fee',
                      renderValue(trx: SendMoneyTransaction) {
                        return formatRupiah(
                          Number(trx.fee_final) + Number(trx.aditional_fee_final)
                        );
                      },
                    },
                    {
                      label: 'A/N',
                      key: 'account_name',
                      renderValue(trx: SendMoneyTransaction) {
                        return trx.account_name || '-';
                      },
                    },
                    {
                      label: 'Status',
                      key: 'status',
                      renderValue(trx: SendMoneyTransaction) {
                        return trx.status === 'SUCCESS' ? (
                          <Badge colorScheme="green">Success</Badge>
                        ) : trx.status === 'ON_PROCESS' ? (
                          <Badge colorScheme="yellow">On Process</Badge>
                        ) : (
                          <Badge colorScheme="red">Failed</Badge>
                        );
                      },
                    },
                    {
                      label: 'Destination Bank',
                      key: 'bank_name',
                      renderValue(trx: SendMoneyTransaction) {
                        return trx.pra_disburse?.assign_payment_method.channel.name || '-';
                      },
                    },
                    {
                      label: 'Account Number',
                      key: 'account_number',
                      renderValue(trx: SendMoneyTransaction) {
                        return trx.account_number || '-';
                      },
                    },
                    {
                      label: 'Payment Gateway',
                      key: 'pg',
                      renderValue(trx: SendMoneyTransaction) {
                        return trx?.pg_name || trx?.pra_disburse?.assign_payment_method?.pg?.name;
                      },
                    },
                    {
                      label: 'Description',
                      key: 'description',
                      renderValue(trx: SendMoneyTransaction) {
                        const maxLength = 50; // Set your desired max length
                        const description = trx.remark || ''; // Assuming `remark` is the field you want to display
                        // If description length is greater than maxLength, insert a line break
                        if (description.length > maxLength) {
                          const part1 = description.slice(0, maxLength);
                          const part2 = description.slice(maxLength);
                          // If you're setting this in JSX, you might need to use an array or React.Fragment
                          return (
                            <Tag>
                              {part1}
                              <br />
                              {part2}
                            </Tag> // Corrected closing tag
                          ); // Use appropriate JSX tags for line breaks
                        }
                        return <Tag>{description}</Tag>; // No need to wrap in a Tag if it's short enough
                      },
                    },
                    {
                      label: 'Type',
                      key: 'type',
                      renderValue(trx: SendMoneyTransaction) {
                        const type = trx.pra_disburse?.assign_payment_method?.type;
                        const channel_code = trx.pra_disburse?.assign_payment_method?.channel_code;
                        const channels = [
                          'OVO',
                          'GOPAY',
                          'GOPAYDRIVER',
                          'SHOPEEPAY',
                          'LINKAJA',
                          'DANA',
                          'KASPRO',
                        ];
                        if (type === Type.TRANSFER_VA) {
                          return 'TRANSFER VA';
                        } else if (
                          (type === Type.TRANSFER || type === Type.WITHDRAW) &&
                          channels.includes(channel_code)
                        ) {
                          return 'TRANSFER EWALLET';
                        } else {
                          return 'TRANSFER BANK';
                        }
                      },
                    },
                    {
                      label: 'Action',
                      key: 'action',
                      renderValue(trx: SendMoneyTransaction) {
                        return action(trx);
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

  function action(trx: SendMoneyTransaction, getStatus?: any) {
    if (trx.status === 'SUCCESS') {
      return (
        <Popover variant={'responsive'}>
          <PopoverTrigger>
            <Text ml={1} cursor={'pointer'} onClick={(e) => e.stopPropagation()}>
              ...
            </Text>
          </PopoverTrigger>
          <Portal>
            <PopoverContent maxWidth="200px" maxHeight="300px">
              <PopoverBody>
                <Flex direction={'column'} gap={3} mr={2}>
                  {detailTransactionButton(trx)}
                  {resendWebhookButton(trx)}
                  {updateStatusButton(trx)}
                  {props.admin.role.list_role_permission
                    .map((rp: RolePermission) => rp?.permission?.label?.toLowerCase())
                    .includes('watchlist-fraud') && updateFraudButton(trx)}
                  {props.admin.role.list_role_permission
                    .map((rp: RolePermission) => rp?.permission?.label?.toLowerCase())
                    .includes('core-log') && logStatusButton(trx)}
                </Flex>
              </PopoverBody>
            </PopoverContent>
          </Portal>
        </Popover>
      );
    } else if (trx.status === 'ON_PROCESS') {
      return (
        <Popover variant={'responsive'}>
          <PopoverTrigger>
            <Text ml={1} cursor={'pointer'} onClick={(e) => e.stopPropagation()}>
              ...
            </Text>
          </PopoverTrigger>
          <Portal>
            <PopoverContent maxWidth="200px" maxHeight="300px">
              <PopoverBody>
                <Flex direction={'column'} gap={3} mr={2}>
                  {detailTransactionButton(trx)}
                  {resendWebhookButton(trx)}
                  {updateStatusButton(trx)}
                  {trx.status === 'ON_PROCESS' && voidButton(trx)}
                  {props.admin.role.list_role_permission
                    .map((rp: RolePermission) => rp?.permission?.label?.toLowerCase())
                    .includes('core-log') && logStatusButton(trx)}
                </Flex>
              </PopoverBody>
            </PopoverContent>
          </Portal>
        </Popover>
      );
    } else {
      return (
        <Popover variant={'responsive'}>
          <PopoverTrigger>
            <Text ml={1} cursor={'pointer'} onClick={(e) => e.stopPropagation()}>
              ...
            </Text>
          </PopoverTrigger>
          <Portal>
            <PopoverContent maxWidth="200px" maxHeight="300px">
              <PopoverBody>
                <Flex direction={'column'} gap={3} mr={2}>
                  {detailTransactionButton(trx)}
                  {resendWebhookButton(trx)}
                  {props.admin.role.list_role_permission
                    .map((rp: RolePermission) => rp?.permission?.label?.toLowerCase())
                    .includes('core-log') && logStatusButton(trx)}
                </Flex>
              </PopoverBody>
            </PopoverContent>
          </Portal>
        </Popover>
      );
    }
  }

  function detailTransactionButton(trx: SendMoneyTransaction) {
    return (
      <Flex align={'center'} position={'relative'} cursor={'pointer'}>
        <Link href={`/main/saldo/transfer/${trx.id}`}>
          <Box position={'absolute'} zIndex={99}>
            <Image ml={1} w={'20px'} h={'20px'} objectFit={'contain'} src={'/icons/eye.svg'} />
          </Box>
          <Text ml={8}>Detail Transaction</Text>
        </Link>
      </Flex>
    );
  }

  function updateStatusButton(trx: SendMoneyTransaction) {
    return (
      <Flex align={'center'} position={'relative'} cursor={'pointer'}>
        <Link
          onClick={(event) => {
            event.stopPropagation();
            setTransaction(trx);
            setCallbackUrl('');
            modalUpdate.onOpen();
          }}
        >
          <Box position={'absolute'} zIndex={99}>
            <Image
              ml={1}
              w={'20px'}
              h={'20px'}
              objectFit={'contain'}
              src={'/icons/update-status-transaction.svg'}
            />
          </Box>
          <Text ml={8}>Update Status</Text>
        </Link>
      </Flex>
    );
  }

  function updateFraudButton(trx: SendMoneyTransaction) {
    return (
      <Flex align={'center'} position={'relative'} cursor={'pointer'}>
        <Link
          onClick={(event) => {
            event.stopPropagation();
            setTransaction(trx);
            setDescriptionFraud('');
            modalFraud.onOpen();
          }}
        >
          <Box position={'absolute'} zIndex={99}>
            <Image
              ml={1}
              w={'20px'}
              h={'20px'}
              objectFit={'contain'}
              src={'/icons/update-status-fraud.svg'}
            />
          </Box>
          <Text ml={8}>Add Potential Fraud</Text>
        </Link>
      </Flex>
    );
  }

  function resendWebhookButton(trx: SendMoneyTransaction) {
    return (
      <Flex align={'center'} position={'relative'} cursor={'pointer'}>
        <Link
          onClick={(event) => {
            event.stopPropagation();
            setTransaction(trx);
            setCallbackUrl('');
            modalResend.onOpen();
          }}
        >
          <Box position={'absolute'} zIndex={99}>
            <Image
              ml={1}
              w={'20px'}
              h={'20px'}
              objectFit={'contain'}
              src={'/icons/resend-status-transaction.svg'}
            />
          </Box>
          <Text ml={8}>Resend Webhook</Text>
        </Link>
      </Flex>
    );
  }

  function logStatusButton(trx: SendMoneyTransaction) {
    return (
      <Flex align={'center'} position={'relative'} cursor={'pointer'}>
        <Link
          onClick={(event) => {
            event.stopPropagation();
            showLogStatus(trx);
            setCallbackUrl('');
            modalLog.onOpen();
          }}
        >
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
        </Link>
      </Flex>
    );
  }

  function voidButton(trx: SendMoneyTransaction) {
    return (
      <Flex align={'center'} position={'relative'} cursor={'pointer'}>
        <Link
          onClick={(event) => {
            event.stopPropagation();
            setTransaction(trx);
            modalVoid.onOpen();
          }}
        >
          <Box position={'absolute'} zIndex={99}>
            <Image ml={1} w={'20px'} h={'20px'} objectFit={'contain'} src={'/icons/void.svg'} />
          </Box>
          <Text ml={8}>Void</Text>
        </Link>
      </Flex>
    );
  }

  function modalResendWebhook(transaction: SendMoneyTransaction) {
    return (
      <Modal isOpen={modalResend.isOpen} onClose={modalResend.onClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <Flex py={6}>
            <Image src={'/icons/icon-popup-url-circle.svg'} mr={3} width={'80px'} pl={6}></Image>
            <Text my={'auto'} fontWeight={'bold'} fontSize={'xl'}>
              Resend Webhook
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
            <Button onClick={modalResend.onClose} color={'white'} bgColor={'#2394E5'} mr={3}>
              Cancel
            </Button>
            <Button
              isLoading={loading_resend_webhook}
              bgColor={'white'}
              color={'#2394E5'}
              border={'solid 1px #2394E5'}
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

  function modalUpdateStatus(transaction: SendMoneyTransaction) {
    return (
      <Modal isOpen={modalUpdate.isOpen} onClose={modalUpdate.onClose} isCentered>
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
            <Button onClick={modalUpdate.onClose} color={'white'} bgColor={'#2394E5'} mr={3}>
              Cancel
            </Button>
            <Button
              isLoading={loading_update_status}
              bgColor={'white'}
              color={'#2394E5'}
              border={'solid 1px #2394E5'}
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

  function modalUpdateFraud(transaction: SendMoneyTransaction) {
    console.log(transaction);
    return (
      <Modal isOpen={modalFraud.isOpen} onClose={modalFraud.onClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <Flex py={6}>
            <Image src={'/icons/update-status-fraud.svg'} mr={3} width={'80px'} pl={6}></Image>
            <Text my={'auto'} fontWeight={'bold'} fontSize={'xl'}>
              Transaction Failed
            </Text>
          </Flex>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <Text fontSize={'sm'} mb={5}>
              Has the recent transaction with reference number {transaction.partner_reff} been
              detected as suspicious activity?
            </Text>
            <FormControl>
              <XForm
                forms={[
                  {
                    type: 'text',
                    key: 'description_fraud',
                    placeholder: 'type description..',
                    label: 'Description (Optional)',
                    required: false,
                    value: description_fraud,
                    onChange(description: string) {
                      setDescriptionFraud(description);
                    },
                  },
                ]}
              />
            </FormControl>
          </ModalBody>

          <ModalFooter>
            <Button onClick={modalFraud.onClose} color={'white'} bgColor={'#2394E5'} mr={3}>
              Cancel
            </Button>
            <Button
              isLoading={loading_update_fraud}
              bgColor={'white'}
              color={'#2394E5'}
              border={'solid 1px #2394E5'}
              onClick={() => {
                updateStatusFraud(transaction);
              }}
            >
              Fraud
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  }

  function modalLogStatus(transaction: SendMoneyTransaction) {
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
            <Text my={'auto'} fontSize={'m'} ml={4}>
              {transaction.partner_reff}
            </Text>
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
                    label: 'Response Body',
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

  function modalVoidTransfer(transaction: SendMoneyTransaction) {
    // Get payment gateway
    const getPaymentGateway = () => {
      return (
        transaction?.pg_name || transaction?.pra_disburse?.assign_payment_method?.pg?.name || '-'
      );
    };

    // Get bank name
    const getBankName = () => {
      return transaction.pra_disburse?.assign_payment_method?.channel?.name || '-';
    };

    return (
      <Modal isOpen={modalVoid.isOpen} onClose={modalVoid.onClose} isCentered>
        <ModalOverlay />
        <ModalContent maxW="450px">
          <ModalHeader fontSize="20px" fontWeight="bold" color="#000" pb={4}>
            Void Transfer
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
                      Bank Name
                    </Text>
                    <Text fontSize="14px" color="#000" mr={2}>
                      :
                    </Text>
                    <Text fontSize="14px" color="#000" fontWeight="500">
                      {getBankName()}
                    </Text>
                  </Flex>
                  <Flex>
                    <Text fontSize="14px" color="#000" minW="140px">
                      A/N
                    </Text>
                    <Text fontSize="14px" color="#000" mr={2}>
                      :
                    </Text>
                    <Text fontSize="14px" color="#000" fontWeight="500">
                      {transaction.account_name || '-'}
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
              onClick={() => voidTransfer(transaction)}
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

  function iconSuccessTransfer() {
    return (
      <svg
        width="24"
        height="25"
        viewBox="0 0 24 25"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          opacity="0.4"
          d="M7.11039 6.46003L16.1304 3.45003C20.1804 2.10003 22.3804 4.31003 21.0404 8.36003L18.0304 17.38C16.0104 23.45 12.6904 23.45 10.6704 17.38L9.78039 14.7L7.10039 13.81C1.04039 11.8 1.04039 8.49003 7.11039 6.46003Z"
          fill="#0085E4"
        />
        <path d="M12.1201 12.1301L15.9301 8.31006L12.1201 12.1301Z" fill="#0085E4" />
        <path
          d="M12.1196 12.88C11.9296 12.88 11.7396 12.81 11.5896 12.66C11.2996 12.37 11.2996 11.89 11.5896 11.6L15.3896 7.78C15.6796 7.49 16.1596 7.49 16.4496 7.78C16.7396 8.07 16.7396 8.55 16.4496 8.84L12.6496 12.66C12.4996 12.8 12.3096 12.88 12.1196 12.88Z"
          fill="#0085E4"
        />
      </svg>
    );
  }

  function iconProcessTransfer() {
    return (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          opacity="0.4"
          d="M18.3505 19.68C17.8005 21.09 16.4605 22 14.9505 22H9.05047C7.53047 22 6.20047 21.09 5.65047 19.68C5.10047 18.26 5.48047 16.69 6.60047 15.67L10.6505 12H13.3605L17.4005 15.67C18.5205 16.69 18.8905 18.26 18.3505 19.68Z"
          fill="#FE6A32"
        />
        <path
          d="M13.82 18.14H10.18C9.8 18.14 9.5 17.83 9.5 17.46C9.5 17.08 9.81 16.78 10.18 16.78H13.82C14.2 16.78 14.5 17.09 14.5 17.46C14.5 17.83 14.19 18.14 13.82 18.14Z"
          fill="#FE6A32"
        />
        <path
          d="M18.3497 4.32C17.7997 2.91 16.4597 2 14.9497 2H9.04967C7.53967 2 6.19967 2.91 5.64967 4.32C5.10967 5.74 5.47967 7.31 6.60967 8.33L10.6497 12H13.3597L17.3997 8.33C18.5197 7.31 18.8897 5.74 18.3497 4.32ZM13.8197 7.23H10.1797C9.79967 7.23 9.49967 6.92 9.49967 6.55C9.49967 6.18 9.80967 5.87 10.1797 5.87H13.8197C14.1997 5.87 14.4997 6.18 14.4997 6.55C14.4997 6.92 14.1897 7.23 13.8197 7.23Z"
          fill="#FE6A32"
        />
      </svg>
    );
  }

  function modalAdvanceFilter() {
    return (
      <Modal isOpen={isAdvanceFilter} onClose={() => setAdvance(false)}>
        <ModalOverlay></ModalOverlay>
        <ModalContent>
          <ModalHeader
            borderBottom={'1px'}
            borderColor={'#D9DBE9'}
            fontSize={'16px'}
            fontWeight={700}
            color={'#6E7191'}
          >
            Advance Filter
          </ModalHeader>
          <ModalBody py={'20px'} px={'24px'}>
            <Flex direction={'column'} gap={'8px'}>
              <Flex direction={'column'} gap={'4px'}>
                <Text fontSize={'14px'} fontWeight={'semibold'} color={'#7A7575'}>
                  Range Date
                </Text>
                <Flex
                  gap={'0px'}
                  border={'1px solid #A0A3BD'}
                  rounded={'md'}
                  align={'center'}
                  justify={'space-between'}
                  pl={'12px'}
                >
                  <XInputRangeDateCustomDialog
                    leftItem={
                      <Image
                        mr={'12px'}
                        w={'20px'}
                        h={'20px'}
                        objectFit={'contain'}
                        src={'/icons/icon-calendar.svg'}
                      />
                    }
                    minDate={new Date('2024-04-07')}
                    type={'range-date'}
                    dates={range_date}
                    onDateChange={setRangeDate}
                    key={''}
                    style={{
                      paddingLeft: '36px',
                      width: '100%',
                    }}
                  />
                  <Divider
                    width={'4px'}
                    color={'black'}
                    orientation="vertical"
                    height={'100px'}
                    maxHeight={'24px'}
                  ></Divider>
                  <XInputSelect
                    isClearable={false}
                    key={''}
                    type={'dropdown'}
                    value={type_date}
                    style={{
                      width: '100%',
                      border: '0px',
                      borderColor: 'transparent',
                      borderRadius: '8px',
                    }}
                    options={[
                      { label: 'Created Date', value: 'CREATED_DATE' },
                      { label: 'Success Date', value: 'SUCCESS_DATE' },
                      { label: 'Process Date', value: 'PROCESS_DATE' },
                      { label: 'Failed Date', value: 'FAILED_DATE' },
                    ]}
                    onChange={(e) => setTypeDate(e)}
                  />
                </Flex>
                {!validRange && (
                  <Text fontSize={'12px'} fontWeight={'semibold'} color={'#E70000'}>
                    Date cannot over than 3 month
                  </Text>
                )}
              </Flex>
              <Flex direction={'column'} gap={'4px'}>
                <Text fontSize={'14px'} fontWeight={'semibold'} color={'#7A7575'}>
                  Merchant
                </Text>
                <XInputSelect
                  key={''}
                  type={'dropdown'}
                  value={querymerchantName}
                  options={optionsMerchant}
                  onChange={(e) => setQueryMerchantName(e)}
                />
              </Flex>
              <Flex direction={'column'} gap={'4px'}>
                <Text fontSize={'14px'} fontWeight={'semibold'} color={'#7A7575'}>
                  Channel
                </Text>
                <XInputSelect
                  key={''}
                  type={'dropdown'}
                  value={queryBank}
                  options={optionsBank}
                  onChange={(e) => setQueryBank(e)}
                />
              </Flex>
              <Flex direction={'column'} gap={'4px'}>
                <Text fontSize={'14px'} fontWeight={'semibold'} color={'#7A7575'}>
                  Status
                </Text>
                <XInputSelect
                  key={''}
                  type={'dropdown'}
                  value={queryStatus}
                  options={optionsStatus}
                  onChange={(e) => setQueryStatus(e)}
                />
              </Flex>
              <Flex direction={'column'} gap={'4px'}>
                <Text fontSize={'14px'} fontWeight={'semibold'} color={'#7A7575'}>
                  Multi Select PG
                </Text>
                <XInputSelect
                  key={''}
                  type={'dropdown'}
                  value={''}
                  options={pgList}
                  onChange={(e) => {
                    if (pg.includes(e)) {
                      return;
                    }
                    setPg((prev) => [...prev, e]);
                  }}
                />
              </Flex>
              <Flex flexWrap={'wrap'} gap={'10px'}>
                {pg.map((item, index) => (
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
                    <TagCloseButton color={'#2394E5'} onClick={() => handleRemovePg(item)} />
                  </Tag>
                ))}
              </Flex>
            </Flex>
          </ModalBody>
          <ModalFooter>
            <Flex gap={'10px'}>
              <AButton
                bg={'transparent'}
                color={'#7E8587'}
                border={'1px'}
                borderColor={'#7E8587'}
                _hover={{
                  color: '#FFFF',
                  bg: '#555770',
                }}
                onClick={() => {
                  resetFilter();
                }}
              >
                Reset
              </AButton>
              <AButton
                bg={'#0085E4'}
                color={'#FFFF'}
                border={'1px'}
                borderColor={'transparent'}
                _hover={{
                  color: '#0085E4',
                  bg: '#FFFF',
                  border: '1px',
                  borderColor: '#0085E4',
                }}
                onClick={async () => {
                  setPage(0);
                  setAdvance(false);
                  setLoading(true);
                  setLoadingSummary(true);
                  await getListTransaction();
                  await getSummaryTransaction();
                }}
                isDisabled={range_date.length < 2 || !validRange}
              >
                Apply Filter
              </AButton>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  }
}
