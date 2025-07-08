import { AButton } from '@/components/button/AButton';
import { OptionData } from '@/components/form/interface';
import { currencyFormatter } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { defaultErrorToastProps, defaultSuccessToastProps, IPagination } from '@/util';
import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Badge,
  Button,
  Flex,
  GridItem,
  Image,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalOverlay,
  Portal,
  Text,
  useDisclosure,
  useToast,
} from '@chakra-ui/react';
import axios from 'axios';
import { MasterChannel } from 'data-design/src/entity/MasterChannel.entity';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import { Transaction as Trx } from 'data-design/src/entity/Transaction.entity';
import moment from 'moment';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../cookies.util';
import { Progress } from '@chakra-ui/react';
import { CalendarFilter } from '@/components/table-search-filter/CalendarFilter';
import { DateFilter } from '@/components/table-search-filter/DateFilter';
import { MasterPG, PGStatus } from 'data-design/src/entity/MasterPG.entity';
import FileUploadModal from '@/components/settlement/FileUploadModal';
import { set } from 'lodash';
import { TransactionServiceAcordionItem } from '@/components/merchant-forms-and-tabs/transaction-service/TransactionServiceAcordionItem';
import { Between } from 'typeorm';
import { usePathname } from 'next/navigation';

export const getServerSideProps = generateGetServerSideProps('Settlement');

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
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const router = useRouter();
  const { type } = router.query;
  const [loading, setLoading] = useState<boolean>(false);
  const [loading_settlement_process, setLoadingSettlementProcess] = useState<boolean>(false);
  const [queryPg, setQueryPg] = useState<string>('');
  const [pgCode, setPgCode] = useState<string>('');

  const [optionsDataPaymentGateway, setOptionsDataPaymentGateway] = useState<
    { label: string; value: string }[]
  >([]);
  const [queryChannel, setQueryChannel] = useState<string>('');
  // const [idMerchant, setIdMerchant] = useState<number>();
  const [queryMerchant, setQueryMerchant] = useState<string>('');
  const [list_transaction, setListTransaction] = useState<IPagination<Transaction>>({
    total: 0,
    data: [],
  });
  const [transaction, setTransaction] = useState<Transaction>({} as any);
  const [fileSelected, setFileSelected] = useState<File | null>(null);
  const [modalUploadIsOpen, setModalUploadIsOpen] = useState(false);

  // const modalSettlement = useDisclosure();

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
  const [optionsChannel, setOptionsChannel] = useState<{ label: string; value: string }[]>([]);
  const [optionsMerchant, setOptionsMerchant] = useState<{ label: string; value: string }[]>([]);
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
    DEFAULT_SUMMARY_TRANSACTION
  );
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [q, setQ] = useState<string>('');
  const [range_date, setRangeDate] = useState<Date[]>([moment().toDate(), moment().toDate()]);
  const [callback_url, setCallbackUrl] = useState<string>('');
  const [checkedTransactions, setCheckedTransactions] = useState<Transaction[]>([]);
  const [progress, setProgress] = useState(0);
  const total_page = Math.ceil(list_transaction.total / limit);
  const toast = useToast();
  const [index, setIndex] = useState<any>(null);
  // PAYLABS
  const [modalSettlement, setModalSettlement] = useState({
    isOpen: false,
    onClose: () => setModalSettlement({ ...modalSettlement, isOpen: false }),
  });
  const pathname = usePathname();
  const [progressBar, setProgressBar] = useState({
      "message": "Settlement retrieved successfully",
      "success": true,
      "data": {
          "id": 7,
          "pg_id": 13,
          "pg_name": "JATELINDO",
          "admin_id": 1,
          "admin_name": "Admin",
          "admin_email": "uat.onepay@gmail.com",
          "status": "PROCESSING",
          "method_type": "UPLOAD",
          "notes": "Processing completed successfully: 12 successful, 0 failed",
          "total_amount": "7050000.000000",
          "total_records_all": 100000,
          "total_records_processed": 22000,
          "progress_percentage": 22,
          "created_at": "2025-07-01 15:01:46"
      }
  })

  const [settlement, setSettlement] = useState({"data": [
          {
              "id": 7,
              "status": "PROCESSING",
              "method_type": "UPLOAD",
              "notes": "Processing completed successfully: 12 successful, 0 failed",
              "total_amount": "7050000.000000",
              "total_fee": "0.000000",
              "total_aditional_fee": "0.000000",
              "net_amount": "7050000.000000",
              "file_name": "settlement-2025-07-01T08:01:46.439Z.csv",
              "file_type": "CSV",
              "file_path": "",
              "created_at": "2025-07-01T08:01:46.450Z",
              "admin": {
                  "id": 1,
                  "name": "Admin",
                  "email": "uat.onepay@gmail.com"
              },
              "pg": {
                  "id": 13,
                  "name": "JATELINDO"
              }
          },
          {
              "id": 6,
              "status": "DONE",
              "method_type": "API",
              "notes": "Processing completed successfully: 12 successful, 0 failed",
              "total_amount": "7050000.000000",
              "total_fee": "0.000000",
              "total_aditional_fee": "0.000000",
              "net_amount": "7050000.000000",
              "file_name": "settlement-2025-07-01T07:51:17.002Z.csv",
              "file_type": "CSV",
              "file_path": "",
              "created_at": "2025-07-01T07:51:17.010Z",
              "admin": {
                  "id": 1,
                  "name": "Admin",
                  "email": "uat.onepay@gmail.com"
              },
              "pg": {
                  "id": 13,
                  "name": "JATELINDO"
              }
          },
          {
              "id": 5,
              "status": "DONE",
              "method_type": "API",
              "notes": "Processing completed successfully: 12 successful, 0 failed",
              "total_amount": "7050000.000000",
              "total_fee": "0.000000",
              "total_aditional_fee": "0.000000",
              "net_amount": "7050000.000000",
              "file_name": "settlement-2025-07-01T07:50:47.501Z.csv",
              "file_type": "CSV",
              "file_path": "",
              "created_at": "2025-07-01T07:50:47.519Z",
              "admin": {
                  "id": 1,
                  "name": "Admin",
                  "email": "uat.onepay@gmail.com"
              },
              "pg": {
                  "id": 13,
                  "name": "JATELINDO"
              }
          },
          {
              "id": 4,
              "status": "DONE",
              "method_type": "API",
              "notes": "Processing completed successfully: 12 successful, 0 failed",
              "total_amount": "7050000.000000",
              "total_fee": "0.000000",
              "total_aditional_fee": "0.000000",
              "net_amount": "7050000.000000",
              "file_name": "settlement-2025-07-01T07:49:40.577Z.csv",
              "file_type": "CSV",
              "file_path": "",
              "created_at": "2025-07-01T07:49:40.590Z",
              "admin": {
                  "id": 1,
                  "name": "Admin",
                  "email": "uat.onepay@gmail.com"
              },
              "pg": {
                  "id": 13,
                  "name": "JATELINDO"
              }
          },
          {
              "id": 3,
              "status": "DONE",
              "method_type": "API",
              "notes": "Processing completed successfully: 12 successful, 0 failed",
              "total_amount": "7050000.000000",
              "total_fee": "0.000000",
              "total_aditional_fee": "0.000000",
              "net_amount": "7050000.000000",
              "file_name": "settlement-2025-07-01T07:43:51.818Z.csv",
              "file_type": "CSV",
              "file_path": "",
              "created_at": "2025-07-01T07:43:51.839Z",
              "admin": {
                  "id": 1,
                  "name": "Admin",
                  "email": "uat.onepay@gmail.com"
              },
              "pg": {
                  "id": 13,
                  "name": "JATELINDO"
              }
          },
          {
              "id": 2,
              "status": "FAILED",
              "method_type": "API",
              "notes": "Processing failed: 0 successful, 1 failed",
              "total_amount": "0.000000",
              "total_fee": "0.000000",
              "total_aditional_fee": "0.000000",
              "net_amount": "0.000000",
              "file_name": "settlement-2025-07-01T06:48:53.309Z.csv",
              "file_type": "CSV",
              "file_path": "",
              "created_at": "2025-07-01T06:48:53.320Z",
              "admin": {
                  "id": 1,
                  "name": "Admin",
                  "email": "uat.onepay@gmail.com"
              },
              "pg": {
                  "id": 8,
                  "name": "PAYLABS SIT"
              }
          },
          {
              "id": 1,
              "status": "FAILED",
              "method_type": "API",
              "notes": "Processing failed: 0 successful, 1 failed",
              "total_amount": "0.000000",
              "total_fee": "0.000000",
              "total_aditional_fee": "0.000000",
              "net_amount": "0.000000",
              "file_name": "settlement-2025-07-01T06:34:16.759Z.csv",
              "file_type": "CSV",
              "file_path": "",
              "created_at": "2025-07-01T06:34:16.769Z",
              "admin": {
                  "id": 1,
                  "name": "Admin",
                  "email": "uat.onepay@gmail.com"
              },
              "pg": {
                  "id": 8,
                  "name": "PAYLABS SIT"
              }
          }
      ],
      "pagination": {
          "page": 1,
          "limit": 10,
          "total": 7,
          "total_pages": 1
      }})   

  const getPgCodeByName = async (pgName: string) => {
    const pg = optionsDataPaymentGateway.find((option) => option.label === pgName);
    if (pg) {
      const response = await axios.get('/assign-payment-method-pg', {
        params: {
          limit: 1000,
          offset: 0,
        },
      });
      const list: any = response.data;
      const pgData = list.data.find(
        (pg: MasterPG) => pg.name.toUpperCase() === pgName && pg.status === PGStatus.ACTIVE
      );
      for (const pg of list.data) {
        if (pg.name.toUpperCase() === pgName && pg.status === PGStatus.ACTIVE) {
          return pg.pg_code.toUpperCase();
        }
      }
    }
    return '';
  };

  const generateSettlementProcess = async () => {
    setLoading(true);
    setModalSettlement({ ...modalSettlement, isOpen: true });

    try {
      const response = await axios.post(`/generate-settlement`, {
        end_date: moment(range_date[1]).format('YYYY-MM-DD'),
        pg_name: queryPg,
      });

      if (response.data.details?.files) {
        console.log('Found files:', response.data.details.files);

        for (const [index, fileUrl] of response.data.details.files.entries()) {
          try {
            const filename =
              fileUrl.split('/').pop()?.split('?')[0] || `settlement-${index + 1}.zip`;

            const downloadResponse = await axios({
              url: `/api/download-settlement`, // Your backend proxy endpoint
              method: 'POST',
              data: {
                fileUrl,
                filename,
              },
              responseType: 'blob',
              timeout: 30000,
            });

            // Create blob URL and trigger download
            const blob = new Blob([downloadResponse.data], {
              type: 'application/zip',
            });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            toast({
              ...defaultSuccessToastProps,
              description: `File ${index + 1} downloaded successfully`,
            });
          } catch (downloadError) {
            toast({
              ...defaultErrorToastProps,
              description: `Error downloading file ${index + 1}`,
            });
          }
        }
      }

      toast({
        ...defaultSuccessToastProps,
        description: 'Settlement process has been generated successfully.',
      });
    } catch (error) {
      toast({
        ...defaultErrorToastProps,
        description: 'An error occurred while generating the settlement process',
      });
      handleError(error);
    } finally {
      setLoading(false);
      setModalSettlement({ ...modalSettlement, isOpen: false });
    }
  };

  const handleError = (error: any) => {
    let errorMessage = 'An unexpected error occurred. Please try again later.';

    if (axios.isAxiosError(error)) {
      if (error.response) {
        const errorData = error.response.data;

        const errorFiles = errorData.details?.files;
        if (errorFiles?.length) {
          errorFiles.forEach(async (fileUrl: string, index: number) => {
            try {
              const fileResponse = await axios.get(fileUrl, {
                responseType: 'blob',
                timeout: 30000,
              });

              const url = window.URL.createObjectURL(new Blob([fileResponse.data]));
              const link = document.createElement('a');
              link.href = url;
              const filename =
                fileUrl.split('/').pop()?.split('?')[0] || `settlement-${index + 1}.zip`;
              link.setAttribute('download', filename);
              document.body.appendChild(link);
              link.click();
              link.parentNode?.removeChild(link);
              window.URL.revokeObjectURL(url);
            } catch (downloadError) {
              console.error(`Error downloading file ${index + 1}:`, downloadError);
            }
          });
        }

        if (errorData.code === 'ERROR') {
          errorMessage = errorData.message;
          if (errorData.details) {
            if (typeof errorData.details === 'string') {
              errorMessage += `: ${errorData.details}`;
            } else if (errorData.details.totalProcessed) {
              errorMessage += ` (${errorData.details.successCount} succeeded, ${errorData.details.failedCount} failed)`;
            }
          }
        } else {
          errorMessage = errorData.message || error.response.statusText;
        }
      } else if (error.request) {
        errorMessage =
          'No response received from the server. Please check your network connection.';
      } else {
        errorMessage = error.message;
      }
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }

    console.error(`Error: ${errorMessage}`);
    toast({
      description: errorMessage,
      ...defaultErrorToastProps,
    });
  };

  const getListPg = async () => {
    try {
      const response = await axios.get('/assign-payment-method-pg', {
        params: {
          limit: 1000,
          offset: 0,
        },
      });
      const list: any = response.data;
      const uniquePGs = Array.from<string>(
        new Set(
          list.data.map((pg: MasterPG) => {
            if (pg.status === PGStatus.ACTIVE) {
              return pg.name.toUpperCase();
            }
          })
        )
      ).map((pgName) => ({
        label: pgName,
        value: pgName,
      }));
      setOptionsDataPaymentGateway(uniquePGs);
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    }
  };

  // LINKQU
  const handleCheckboxChange = (trx: Transaction, isChecked: boolean) => {
    if (isChecked) {
      setCheckedTransactions([...checkedTransactions, trx]);
    } else {
      setCheckedTransactions(checkedTransactions.filter((transactionId) => transactionId !== trx));
    }
  };

  const updateSettlementProcess = async () => {
    setLoading(true);
    setModalSettlement({ ...modalSettlement, isOpen: true });
    const totalTransactions = checkedTransactions.length;
    console.log(`Total Transaction: ${totalTransactions}`);
    for (const [index, trx] of checkedTransactions.entries()) {
      try {
        const response = await axios.put(`/check-status/transaction/${trx.id}`, {
          callback_url: callback_url,
          merchant_id: trx.merchant.id,
        });

        // Hanya perbarui progress jika status respons adalah 200 (berhasil)
        if (response.status === 200) {
          console.log(`Webhook resent for transaction ID: ${trx.id}`);

          // Update progres berdasarkan transaksi yang berhasil diproses
          const currentProgress = ((index + 1) / totalTransactions) * 100;
          setProgress(currentProgress);
        } else {
          console.error(`Failed to resend webhook for transaction ID: ${trx.id}`);
        }
      } catch (error) {
        console.error(`Error resending webhook for transaction ID: ${trx.id}`, error);
      }
    }

    setTimeout(() => {
      setLoading(false);
      setModalSettlement({ ...modalSettlement, isOpen: false });
      setProgress(0);
      getListTransaction();

      // Uncheck all checkboxes
      const checkboxes = document.querySelectorAll(
        '.transaction-checkbox'
      ) as NodeListOf<HTMLInputElement>;
      checkboxes.forEach((checkbox) => {
        checkbox.checked = false;
      });
      // Uncheck the "Select All" checkbox
      const checkAll = document.querySelector('#check-all') as HTMLInputElement;
      if (checkAll) {
        checkAll.checked = false;
      }
    }, 2000);
  };

  const handleCheckAll = (isChecked: boolean) => {
    const checkboxes = document.querySelectorAll(
      '.transaction-checkbox'
    ) as NodeListOf<HTMLInputElement>;
    const allTransactions = list_transaction.data; // Mendapatkan semua transaksi dari list_transaction.data

    if (isChecked) {
      // Jika checkbox "Select All" dicentang, tambahkan semua transaksi ke state checkedTransactions
      setCheckedTransactions(allTransactions);
    } else {
      // Jika checkbox "Select All" tidak dicentang, kosongkan checkedTransactions
      setCheckedTransactions([]);
    }

    checkboxes.forEach((checkbox, index) => {
      checkbox.checked = isChecked;
      // handleCheckboxChange(allTransactionIds[index], isChecked);
    });
  };

  const uploadAndProcessSettlement = async () => {
    setLoading(true);
    
    try {
      const formData = new FormData();
      formData.append('end_date', moment(range_date[1]).format('YYYY-MM-DD'));
      formData.append('pg_name', queryPg);
      
      if (!fileSelected) {
        toast({
          title: 'Failed to upload settlement file',
          description: 'Please select a file',
          status: 'error',
          ...defaultErrorToastProps,
        });
        return;
      }

      if (fileSelected.size > 10000000) {
        toast({
          title: 'Failed to upload settlement file',
          description: 'File size exceeds 10MB',
          status: 'error',
          ...defaultErrorToastProps,
        });
        setFileSelected(null);
        return;
      }

      const validCSVTypes = [
        'text/csv',
        'application/csv',
        'text/x-csv',
        'application/x-csv',
        'application/vnd.ms-excel',
        '', // Some browsers don't set a type for .csv files
      ];

      const isValidCSV = validCSVTypes.includes(fileSelected.type) || 
                        fileSelected.name.toLowerCase().endsWith('.csv');

      if (!isValidCSV) {
        toast({
          title: 'Failed to upload settlement file',
          description: 'File must be a CSV File',
          status: 'error',
          ...defaultErrorToastProps,
        });
        setFileSelected(null);
        return;
      }

      if (fileSelected instanceof File) {
        formData.append('file', fileSelected);
      }

      const response = await axios.post('/generate-settlement', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.status === 200 && response.data.code === 'SUCCESS') {
        toast({
          title: 'Settlement file uploaded',
          status: 'success',
          description: response.data.message || 'Settlement file uploaded successfully, please wait for the process to complete',
          ...defaultSuccessToastProps,
        });
        setModalUploadIsOpen(false);
        setFileSelected(null);
      } else {
        // Handle unexpected success response format
        toast({
          title: 'Settlement upload status unclear',
          status: 'warning',
          description: 'Upload completed but response format was unexpected',
          ...defaultErrorToastProps,
        });
      }
    } catch (error: any) {
      let errorMessage = 'Failed to upload settlement file';
      
      if (axios.isAxiosError(error)) {
        if (error.response) {
          // Server responded with error status
          const errorData = error.response.data;
          if (errorData.message) {
            errorMessage = errorData.message;
          } else if (errorData.code === 'ERROR') {
            errorMessage = errorData.message || 'Settlement upload failed';
          } else {
            errorMessage = `Server error: ${error.response.status} ${error.response.statusText}`;
          }
        } else if (error.request) {
          // Request was made but no response received
          errorMessage = 'No response from server. Please check your connection.';
        } else {
          // Error in request setup
          errorMessage = error.message || 'Request setup error';
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      toast({
        title: 'Upload Failed',
        description: errorMessage,
        status: 'error',
        ...defaultErrorToastProps,
      });
    } finally {
      setLoading(false); // Always reset loading state
    }
  };

  async function getListTransaction() {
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
    setLoading(true);

    try {
      const response = await axios.get('/transaction', {
        params: {
          limit,
          offset: page * limit,
          type,
          start_date: moment(range_date[0]).format('YYYY-MM-DD'),
          end_date: moment(range_date[1]).format('YYYY-MM-DD'),
          id: q,
          merchant_id: queryMerchant,
          pg_name: queryPg,
          channel_name: queryChannel,
          status: 'PAID',
          status_except: '',
        },
      });

      if (queryPg) {
        setListTransaction(response.data);
      } else {
        setListTransaction({
          total: 0,
          data: [],
        });
      }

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
              label: merchant.name.toUpperCase(),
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

  async function getListChannel() {
    try {
      const response = await axios.get('/multi-biller/channel', {
        params: {
          limit: 1000,
          offset: 0,
          only_production: true,
          q: '',
          groups: ['VIRTUAL_ACCOUNT', 'QRIS', 'EWALLET', 'DEBIT', 'CREDIT', 'OTC'],
        },
      });

      const channels: any = response.data;
      const uniqueChannelNames = Array.from(
        new Set<string>(
          channels.data.map((channel: MasterChannel) => {
            if (
              channel.assign_payment_method.some(
                (assign_payment_method: any) => assign_payment_method.type === 'TRANSACTION'
              )
            ) {
              return channel.name.toUpperCase();
            }
          })
        )
      );
      setOptionsChannel(
        uniqueChannelNames.map((channelName: string) => ({
          label: channelName,
          value: channelName,
        }))
      );
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    }
  }

  const handleChange = (expandedIndex: any) => {
    // expandedIndex is either a number or null (if all collapsed)
    setIndex(expandedIndex);
    console.log('Accordion open index:', expandedIndex);
  };

  useEffect(() => {
    getListMerchant();
    getListChannel();
    getListPg();
    // getListTransaction();
    setIsLoadedDataInit(true);
  }, []);

  useEffect(() => {
    if (isLoadedDataInit) {
      getListTransaction();
    }
  }, [page, limit]);

  useEffect(() => {
    if (!queryPg) {
      const today = new Date();
      setRangeDate([today, today]);
    }
  }, [queryPg]);

  useEffect(() => {
    if (isLoadedDataInit) {
      getListTransaction();
    }
  }, [queryMerchant, queryChannel]);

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
              label: 'Settlement',
              href: '/main/settlement'
            },
            {
              label: 'Records'
            }
          ]}
        />
        <Flex w={'100%'} justify={'space-between'}>
          <Text fontSize={'1.9em'} fontWeight={900}>
            Settlement
          </Text>
          {
            pathname === "/main/settlement" && <AButton 
              border={'1px'} 
              borderColor={'#0085E4'} 
              color={'#0085E4'} 
              borderRadius={'full'}
              bg={'white'}
            >
              <Flex direction={'row'} gap={'8px'} alignItems={'center'}>
                <Text>{ iconRecords() }</Text>
                <Text>Settlement Records</Text>
              </Flex>
            </AButton>
          }
        </Flex>
        {/* <Portal> */}

        {/* {modalSettlementProcess()} */}

        <Accordion
          allowToggle
          index={index}
          onChange={handleChange}
        >
          <AccordionItem
            marginBottom={'24px'}
            p={'20px 16px'}
            borderColor={'#D9DBE9'}
            bg={'#FFF'}
            border={'1px solid #D9DBE9'}
            borderRadius={'xl'}
            >
            <Flex direction={'column'} w={'100%'} gap={'10px'} bgColor={'white'}>
              <Flex direction={'row'} w={'100%'} justifyContent={'space-between'}>
                <Text fontSize={'1.2em'} fontWeight={900}>Settlement in Progress</Text>
                <h2>
                  <AccordionButton _hover={{ background: "white" }} >
                    <AccordionIcon />
                  </AccordionButton>
                </h2>
              </Flex>
            </Flex>
            <AccordionPanel py={"12px"} px={0}>
              <Flex direction={'row'} gap={'20px'} alignItems={'center'}>
                <Progress 
                  w={'100%'} 
                  hasStripe={false} 
                  value={progressBar.data.total_records_processed} 
                  max={progressBar.data.total_records_all} 
                  isAnimated={true} 
                  borderRadius={'full'} 
                  colorScheme='green' 
                  bg="#EFF6F7"
                />
                <Flex direction={'row'} gap={"2px"}>
                  <Text color={'#555770'}>{progressBar.data.total_records_processed}</Text>
                  <Text color={'#555770'}>/</Text>
                  <Text color={'#555770'}>{progressBar.data.total_records_all}</Text>
                </Flex>
              </Flex>
            </AccordionPanel>
            <Flex direction={'row'} justifyContent={'space-between'} w={'100%'} alignItems={'center'}>
              <Flex direction={'row'} gap={'12px'} w={'100%'} alignItems={'center'}>
                <Flex direction={'row'} gap={'8px'}>
                  <Text>Date :</Text>
                  <Text color={'black'}>{ moment(progressBar.data.created_at).format("DD MMM YYYY") }</Text>
                </Flex>
                <Flex direction={'row'} gap={'8px'}>
                  <Text>Order by :</Text>
                  <Text color={'black'}>{ progressBar.data.admin_name }</Text>
                </Flex>
                <Text paddingX={'16px'} paddingY={'4px'} bgColor={'#EFEFF0'} color={'#14142B'} borderRadius={'md'} fontWeight={700}>Paylabs Prod #2</Text>
              </Flex>
              <Flex hidden={index === -1 || index === null} direction={'row'} gap={'8px'}>
                <AButton bg={'white'} border={'1px'} borderColor={'#0085E4'} color={'#0085E4'}>
                  <Flex gap={'4px'}>
                    <Text>Refresh</Text>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M9.33438 3.675C8.79063 3.5125 8.19063 3.40625 7.52813 3.40625C4.53438 3.40625 2.10938 5.83125 2.10938 8.825C2.10938 11.825 4.53438 14.25 7.52813 14.25C10.5219 14.25 12.9469 11.825 12.9469 8.83125C12.9469 7.71875 12.6094 6.68125 12.0344 5.81875" stroke="#0085E4" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                      <path d="M10.1109 3.825L8.30469 1.75" stroke="#0085E4" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                      <path d="M10.1141 3.82507L8.00781 5.36257" stroke="#0085E4" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </Flex>
                </AButton>
                <AButton bg={'white'} border={'1px'} borderColor={'#FF3355'} color={'#FF3355'}>
                  <Flex gap={'4px'}>
                    <Text>Cancel</Text>
                    <svg width="17" height="18" viewBox="0 0 17 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M4.27344 4.75696L12.7587 13.2422" stroke="#FF3355" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                      <path d="M4.27253 13.2422L12.7578 4.75696" stroke="#FF3355" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </Flex>
                </AButton>
              </Flex>
            </Flex>
          </AccordionItem>
        </Accordion>

        {/* </Portal> */}
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex p={'12px'} align={'center'} gap={'10px'}>
              <TableSearchFilter
                query={queryPg}
                onQueryChange={setQueryPg}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={'Select PG'}
                options={optionsDataPaymentGateway}
                disabledDateFilter={true}
                clearValue={queryPg === ''}
              />
              <TableSearchFilter
                query={queryChannel}
                onQueryChange={setQueryChannel}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={'Select Channel'}
                options={optionsChannel}
                disabledDateFilter={true}
                clearValue={queryChannel === ''}
              />
              <TableSearchFilter
                query={queryChannel}
                onQueryChange={setQueryChannel}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={'Select Merchant'}
                options={optionsChannel}
                disabledDateFilter={true}
                clearValue={queryChannel === ''}
              />
              <DateFilter
                date={range_date[1]}
                onDateChange={(date) => {
                  setRangeDate([date, date]);
                }}
                pgName={queryPg}
              />
            </Flex>
            <Flex borderRadius={'12px'} bg={'#FFF'} direction={'column'} gap={'12px'}>
              {(pgCode === 'LINKQU' || pgCode === 'ONEBRICK') && (
                <div style={{ marginLeft: '20px' }}>
                  <input
                    id="check-all"
                    style={{ marginRight: '10px' }}
                    type="checkbox"
                    onChange={(e) => handleCheckAll(e.target.checked)}
                  />
                  <span>Select All</span>
                </div>
              )}

              <XTable
                loading={loading}
                data={{
                  header: [
                    {
                      label: '',
                      key: 'checkbox',
                      renderValue(trx: Transaction) {
                        return pgCode === 'LINKQU' || pgCode === 'ONEBRICK' ? (
                          <input
                            type="checkbox"
                            className="transaction-checkbox"
                            onChange={(e) => handleCheckboxChange(trx, e.target.checked)}
                          />
                        ) : null; // Hanya tampilkan checkbox jika pg_name = 'LINKQU' atau 'ONEBRICK'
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
                      label: 'Success Date',
                      key: 'created_at',
                      renderValue(trx: Transaction) {
                        return trx.created_at ? moment(trx.created_at).format('YYYY-MM-DD HH:mm') : '-';
                      },
                    },
                    {
                      label: 'Order By',
                      key: 'order_by',
                      renderValue(trx: Transaction) {
                        // return trx;
                      },
                    },
                    {
                      label: 'File Name',
                      key: 'file_name',
                      renderValue(trx: Transaction) {
                        return
                      },
                    },
                    {
                      label: 'Total Amount (IDR)',
                      key: 'amount',
                      renderValue(trx: Transaction) {
                        return currencyFormatter.format(trx.amount);
                      },
                    },
                    {
                      label: 'Status',
                      key: 'status',
                      renderValue(trx: Transaction) {
                        return
                      },
                    },
                    {
                      label: 'Entries',
                      key: 'entries',
                      renderValue(trx: Transaction) {
                        return currencyFormatter.format(trx.aditional_fee_final);
                      },
                    },
                    {
                      label: 'Source',
                      key: 'source',
                      renderValue(trx: Transaction) {
                        return
                      },
                    },
                    {
                      label: 'PG Name',
                      key: 'pg_name',
                      renderValue(trx: Transaction) {
                        return
                      },
                    },
                    {
                      label: 'Note',
                      key: 'note',
                      renderValue(trx: Transaction) {
                        return '-';
                      },
                    },
                  ],
                  data: settlement.data.filter((trx) => trx.status !== 'FAILED'),
                }}
              />

              {!queryPg && (
                <div>
                  <div style={{ textAlign: 'center', marginBottom: '100px' }}>
                    Please select PG first
                  </div>
                </div>
              )}
              {queryPg &&
                (queryPg.toLowerCase().includes('paylabs') ||
                  queryPg.toLowerCase().includes('jatelindo')) && (
                  <Flex p={'12px 18px'} justify={'flex-end'} gap={4}>
                    <Button
                      isLoading={loading}
                      onClick={() => setModalUploadIsOpen(true)}
                      bgColor={' #0085E4'}
                      color={'white'}
                      p={'18px'}
                      pl={'22px'}
                      pr={'19px'}
                      borderRadius={999}
                    >
                      Upload Settlement
                    </Button>
                    <FileUploadModal
                      isOpen={modalUploadIsOpen}
                      onClose={() => {
                        setModalUploadIsOpen(false);
                        setFileSelected(null);
                      }}
                      handleUpload={() => {
                        uploadAndProcessSettlement();
                      }}
                      onFileChange={(file) => {
                        setFileSelected(file);
                      }}
                      selectedFile={fileSelected}
                      pgName={queryPg}
                    />
                    {queryPg && queryPg.toLowerCase().includes('paylabs') && (
                      <Button
                        isLoading={loading}
                        onClick={() => {
                          generateSettlementProcess();
                        }}
                        bgColor={'#0085E4'}
                        color={'white'}
                        p={'18px'}
                        pl={'22px'}
                        pr={'19px'}
                        borderRadius={999}
                      >
                        Generate Settlement Process
                      </Button>
                    )}
                  </Flex>
                )}
              {(pgCode === 'LINKQU' || pgCode === 'ONEBRICK') && (
                <AButton
                  isLoading={loading}
                  onClick={updateSettlementProcess}
                  bgColor={'red'}
                  color={'white'}
                  borderWidth={'1px'}
                  borderColor={'#E70000'}
                  width={'300px'}
                  marginRight={'20px'}
                  ml={'auto'}
                  isDisabled={checkedTransactions.length === 0} // Disable jika tidak ada transaksi yang dicek
                >
                  Update Settlement Process
                </AButton>
              )}
              <Modal
                isOpen={modalSettlement.isOpen}
                onClose={modalSettlement.onClose}
                isCentered
                closeOnOverlayClick={false} // Mencegah penutupan modal saat mengklik overlay
              >
                <ModalOverlay />
                <ModalContent maxW={'600px'}>
                  <Flex py={6}>
                    <Image
                      className="animate-spin"
                      src={'/icons/repeat-circle.svg'}
                      mr={3}
                      width={'80px'}
                      pl={6}
                    />
                    <Text my={'auto'} fontWeight={'bold'} fontSize={'xl'}>
                      Generate Settlement
                    </Text>
                  </Flex>
                  {/* Hapus ModalCloseButton */}
                  <ModalBody pb={6}>
                    <Text mb={4}>
                      Settlement is being processed. Do not close or refresh the page.
                    </Text>
                    {/* Progress Bar hanya muncul jika pg_name bukan PAYLABS */}
                    {queryPg !== 'PAYLABS' && (
                      <>
                        <Progress value={progress} size="sm" colorScheme="blue" />{' '}
                        {/* Progress Bar */}
                        <Text mt={2} fontSize="sm">
                          {Math.round(progress)}% Complete
                        </Text>
                      </>
                    )}
                  </ModalBody>
                </ModalContent>
              </Modal>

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
    </TemplateAuth>
  );
}

const iconRecords = () => {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M9 22H15C20 22 22 20 22 15V9C22 4 20 2 15 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22Z" stroke="#0085E4" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M7.32812 14.49L9.70813 11.4C10.0481 10.96 10.6781 10.88 11.1181 11.22L12.9481 12.66C13.3881 13 14.0181 12.92 14.3581 12.49L16.6681 9.51001" stroke="#0085E4" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
  
}
