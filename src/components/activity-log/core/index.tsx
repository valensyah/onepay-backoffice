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
import moment from 'moment';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { OptionData } from '@/components/form/interface';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { OnModalReady } from '@/components/modal/ModalInfo';

export default function ActivityCore (props: any) {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const router = useRouter();
  // const { type } = router.query;

  const [loading, setLoading] = useState<boolean>(false);
  const [list_transaction, setListTransaction] = useState<any>({
    pagination: {},
    data: [],
  });
  // const [summary, setSummary] =
  //   useState<SendMoneyTransactionData.SummaryTransfer>({
  //     total: 0,
  //     volume: 0,
  //   });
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
      label: "Error",
      value: "Error",
    },
  ]);
  const [queryStats, setQueryStats] = useState<string>('')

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
      }
      modalExport?.open();
      const limitData: number | any = process.env.LIMIT_EXPORT_DATA ?? 2;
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
            merchant_name: querymerchantId,
            status: queryStatus,
            bank_name: queryBank,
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
        saveAs(content, `Transfer List ${moment().format('DD-MM-YYYY HH-mm-ss')}.zip`,);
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
    <Flex
      borderRadius={'12px'}
      bg={'#FFF'}
      direction={'column'}
      gap={'12px'}
    >
      <XTable
        loading={props.loading}
        data={{
          onRowClick(row: any) {
            return
          },
          header: [
            {
              label: 'Ref ID',
              key: 'id',
              // renderValue(trx: SendMoneyTransaction) {
              //   return moment(trx.created_at).format(
              //     'DD/MM/YYYY HH:mm',
              //   );
              // },
            },
            {
              label: 'Merchant',
              key: 'merchant.name',
              renderValue(trx: any) {
                return trx.merchant.name;
              },
            },
            {
              label: 'Status',
              key: 'status',
              renderValue(trx: any) {
                return trx.status_code === 200 ? (
                  <Badge colorScheme="green">{trx.status}</Badge>
                ) : trx.status_code === 400 || trx.status_code === 401 || trx.status_code === 403 || trx.status_code === 500 || trx.status_code === 502  ? (
                  <Badge colorScheme="red">{trx.status}</Badge>
                ) : (
                  <Badge colorScheme="green">-</Badge>
                );
              },
            },
            {
              label: 'IP',
              key: 'ip',
              renderValue(trx: any) {
                return trx.ip ? trx.ip : '-';
              },
            },
            {
              label: 'User Agent',
              key: 'user_agent',
              renderValue(trx: any) {
                return trx.user_agent ? trx.user_agent : '-';
              },
            },
            {
              label: 'Status Code',
              key: 'status_code',
              renderValue(trx: any) {
                return trx.status_code;
              },
            },
            {
              label: 'Request Method',
              key: 'method',
              renderValue(trx: any) {
                return trx.method;
              },
            },
            {
              label: 'Description',
              key: 'status_code',
              renderValue(trx: any) {
                return trx.status_code === 200 ? (
                  <p>Success</p>
                ) : trx.status_code === 400 || trx.status_code === 401 || trx.status_code === 403 || trx.status_code === 500 || trx.status_code === 502  ? (
                  <p>Error</p>
                ) : (
                  <p>-</p>
                );
              },
            },
            {
              label: 'URL',
              key: 'url',
              renderValue(trx: any) {
                return trx.url;
              },
            },
            {
              label: 'Headers',
              key: 'request_header',
              renderValue(trx: any) {
                return trx.request_header;
              },
            },
            {
              label: 'Request Body',
              key: 'request_body',
              renderValue(trx: any) {
                return trx.request_body;
              },
            },
            {
              label: 'Response',
              key: 'response_data',
              renderValue(trx: any) {
                return trx.response_data || '-';
              },
            },
            {
              label: 'Request Param',
              key: 'param',
              renderValue(trx: any) {
                return trx.param;
              },
            },
            {
              label: 'Request Query',
              key: 'query',
              renderValue(trx: any) {
                return trx.query;
              },
            },
            {
              label: 'Date Created',
              key: 'account_number',
              renderValue(trx: any) {
                return moment(trx.created_at).format(
                  'DD/MM/YYYY HH:mm',
                );
              },
            },
          ],
          data: props.data,
        }}
      />
      <Flex p={'12px 18px'}>
        <Pagination
          page={props.page}
          numberOfPages={props.total_page}
          limit={props.limit}
          onLimitChange={props.setLimit}
          onPageChange={props.setPage}
        />
      </Flex>
    </Flex>
  )
}