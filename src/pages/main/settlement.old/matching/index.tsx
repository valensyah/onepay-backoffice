import { AButton } from '@/components/button/AButton';
import { DashboardCard } from '@/components/dashboard-card/DashboardCard';
import { XForm } from '@/components/form/XForm';
import { currencyFormatter } from '@/components/input-number';
import { MatchingSearch } from '@/components/matching-search/MatchingSearch';
import {
  FindMatchingTransactionModal,
  MatchingTrxSearchType,
} from '@/components/modal/kind/FindMatchingTransactionModal';
import { ModalInfo, OnModalReady } from '@/components/modal/ModalInfo';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableMatchingSettlementFilter } from '@/components/table-search-filter/TableMatchingSettlementFilter';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { downloadBlob, IPagination, menuData, openExcelBuffer } from '@/util';
import { Flex, Image, Skeleton, Text } from '@chakra-ui/react';
import axios from 'axios';
import { Transaction } from 'data-design/src/entity/Transaction.entity';
import moment from 'moment';
import { Parser, parse } from 'csv-parse';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  initAuthorizationToken,
  useTokenCookie,
  WithAdminPageProps,
} from '../../../../../cookies.util';
import { AvailablePaymentMethod } from 'data-design/src/entity/AvailablePaymentMethod.entity';
import {
  CSVUploadItem,
  DANACSVFile,
  ReconcileItem,
  TransactionAndCSV,
  TransactionManualAssign,
} from '../../../../csv-types.data';
import {
  MenuData,
  MenuItems,
  UploadButton,
} from '@/components/button/UploadButton';
import { UploadZone } from '@/components/modal/kind/UploadZone';
export const getServerSideProps =
  generateGetServerSideProps('Daftar Transaksi');

let parser: Parser;
let parser_ongoing: boolean = false;
export default function (props: WithAdminPageProps) {
  const [csv_file, setCSVFile] = useState<any>();
  const [progress, setProgress] = useState<number>(0);
  const [uploaded, setUploaded] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [loading_search, setLoadingSearch] = useState<boolean>(false);
  const [loading_submit, setLoadingSubmit] = useState<boolean>(false);
  const [modal, setModal] = useState<OnModalReady>();
  const [range_date, setRangeDate] = useState<Date[]>([new Date(), new Date()]);
  const [data, setData] = useState<TransactionAndCSV>({
    list_csv: [],
    list_transaction: [],
  });
  const [manual_assign, setManualAssign] = useState<TransactionManualAssign[]>(
    [],
  );
  const [list_available_payment_method, setListAvailablePaymentMethod] =
    useState<AvailablePaymentMethod[]>([]);
  const [list_search_transaction, setListSearchTransaction] = useState<
    Transaction[]
  >([]);
  const [active_manual_csv, setActiveManualCSV] =
    useState<CSVUploadItem | null>(null);
  const [payment_method_id, setPaymentMethodID] = useState<number | null>(null);
  const [modalTitle, setModalTitle] = useState<string>('');
  const [modalType, setModalType] = useState<string>('');
  const [file, setFile] = useState<any>();
  const [uploadType, setUploadType] = useState<string>('');
  const has_data_to_submit = data.list_csv.length > 0;

  async function init() {
    try {
      setListAvailablePaymentMethod(
        (await axios.get('/available-payment-method')).data,
      );
    } catch (err: any) {
      alert(err.response.data.toString());
    }
  }

  function onManualAssigned(transaction: Transaction) {
    const found = manual_assign.find(
      (item: TransactionManualAssign) =>
        item.csv_item.trx_id == active_manual_csv?.trx_id,
    );
    const new_item: TransactionManualAssign = {
      csv_item: active_manual_csv!,
      transaction,
    };
    if (!found) {
      setManualAssign([...manual_assign, new_item]);
    } else {
      setManualAssign([
        ...manual_assign.filter(
          (item: TransactionManualAssign) =>
            item.csv_item.trx_id != active_manual_csv?.trx_id,
        ),
        new_item,
      ]);
    }
    modal?.close();
  }

  useEffect(() => {}, [manual_assign]);

  async function searchTransaction(type: MatchingTrxSearchType, q: string) {
    setLoadingSearch(true);
    try {
      const _list_transaction: Transaction[] = (
        await axios.get('/search-transaction', {
          params: { q, type },
        })
      ).data;
      setListSearchTransaction(_list_transaction);
    } catch (err: any) {
    } finally {
      setLoadingSearch(false);
    }
  }

  async function processCSVData(csv_data: CSVUploadItem[]) {
    setLoading(true);
    try {
      const list_transaction: Transaction[] = (
        await axios.post('/settlement/matching', {
          data: csv_data,
          payment_method_id,
        })
      ).data;
      setData({
        list_csv: csv_data,
        list_transaction,
      });
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function submit() {
    setLoadingSubmit(true);
    try {
      const reconcile_data: (ReconcileItem | null)[] = data.list_csv
        .map<ReconcileItem | null>((item: CSVUploadItem) => {
          const trx = data.list_transaction.find(
            (t: Transaction) => String(t.id) == item.trx_id,
          );
          return trx && trx.reconcile.length === 0
            ? {
                trx_id: trx.id,
                csv_row: JSON.stringify(item),
              }
            : null;
        })
        .filter((item: ReconcileItem | null) => item !== null);
      const additional_reconcile_data: (ReconcileItem | null)[] =
        manual_assign.map<ReconcileItem>((item: TransactionManualAssign) => ({
          trx_id: item.transaction.id,
          csv_row: JSON.stringify(item.csv_item),
        }));
      await axios.post('/settlement/reconcile', {
        data: [...reconcile_data, ...additional_reconcile_data],
      });
      parseCSVFile();
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoadingSubmit(false);
    }
  }

  function downloadSampleUploadCSV() {
    const sample_data: CSVUploadItem = {
      trx_id: '1',
      date: '2022-02-02',
      amount: '25000',
    };
    const keys = Object.keys(sample_data);
    const buffer: string = [
      keys.join(','),
      keys.map((k: string) => (sample_data as any)[k]).join(','),
    ].join('\n');
    downloadBlob(buffer, 'sample-upload.csv');
  }

  function cleanParser() {
    if (!parser) {
      return;
    }
    parser_ongoing = false;
    parser.removeAllListeners();
    parser.end();
    parser.destroy();
  }

  function parseCSVFile() {
    const reader = new FileReader();
    reader.onload = (event: any) => {
      const csv_string: string = event.target.result as string;
      const lines = csv_string.split('\n');
      const size = lines.length;
      let temp_data: CSVUploadItem[] = [];

      // Initialize the parser
      cleanParser();
      setProgress(0);
      setUploaded(false);
      parser = parse({ delimiter: ',', columns: true });

      // Use the readable stream api to consume records
      parser.on('readable', function () {
        parser_ongoing = true;
        let record: CSVUploadItem | any;
        const parseData = async () => {
          if (!parser_ongoing) {
            return;
          }
          record = parser.read();
          if (!record) {
            return;
          }

          temp_data.push(record);
          const percentage = Math.ceil((100 * temp_data.length) / size);
          if (percentage !== progress) {
            setProgress(percentage);
          }
          requestAnimationFrame(parseData);
        };
        requestAnimationFrame(parseData);
      });
      
      // Catch any error
      parser.on('error', function (err) {
        console.error(err.message);
      });
      
      // Test that the parsed records matched the expected records
      parser.on('end', async function () {
        setProgress(100);
        cleanParser();
        temp_data = await proccessData(temp_data, uploadType);
        processCSVData(temp_data);
      });

      // Write data to the stream
      parser.write(csv_string);

      // Close the readable stream
      parser.end();
    };
    reader.onerror = (error) => console.error(error);
    reader.readAsText(csv_file);
  }

  function uploadButton(item: MenuData) {
    setUploadType(item.value);
    setPaymentMethodID(item.paymentMethodId);
    setModalTitle('Upload File');
    setModalType('upload');
    modal?.open();
  }

  function handleUpload(file: any) {
    setFile(file);
  }

  function handleFooterUpload() {
    setCSVFile(file);
    modal?.close();
  }

  async function proccessData(csvData: any, type: string) {
    let temp_data: CSVUploadItem[] = [];
    switch (type) {
      case 'dana':
        csvData.forEach((item:DANACSVFile) => {
          temp_data.push({
            trx_id: item.MERCHANT_TRANS_ID.trim(),
            date: item.TXN_DATE,
            amount: item.SETTLE_AMOUNT.trim(),
          })
        });
        break;
      default:
        console.log('csv',csvData)
        csvData.forEach((item:CSVUploadItem) => {
          temp_data.push({
            trx_id: item.trx_id.trim(),
            date: item.date,
            amount: item.amount.trim(),
          })
        });
        break;
    }
    return temp_data;
  }

  async function handleSearch() {
    // setLoading(true);
    // try {
    //   const list_transaction: Transaction[] = (
    //     await axios.post('/settlement/matching-search', {
    //       payment_method_id,
    //       start_date: moment(range_date[0]).format('YYYY-MM-DD 00:00:00'),
    //       end_date: moment(range_date[1]).format('YYYY-MM-DD 23:59:59')
    //     })
    //   ).data;
    //   console.log('list', list_transaction)
    //   // setData({
    //   //   list_csv: csv_data,
    //   //   list_transaction,
    //   // });
    // } catch (err: any) {
    //   alert(err.response.data.toString());
    // } finally {
    //   setLoading(false);
    // }
  }

  useEffect(() => {
    if (!csv_file) {
      return;
    }
    parseCSVFile();
  }, [csv_file]);

  useEffect(() => {
    init();
  }, []);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex
        display={has_data_to_submit ? 'block' : 'none'}
        zIndex={999}
        position={'fixed'}
        right={'48px'}
        bottom={'24px'}
      >
        <AButton onClick={submit} isLoading={loading_submit} fontWeight={400}>
          Process Settle Data
        </AButton>
      </Flex>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Settlement',
              href: '#',
            },
            {
              label: 'Matching Data Trx & Settle',
            },
          ]}
        />
        <Flex justify={'space-between'}>
          <Text fontSize={'1.9em'} fontWeight={900}>
            Matching Data Trx & Settle
          </Text>
          <UploadButton
            isMenu={true}
            menu={menuData}
            clickHandle={uploadButton}
          />
        </Flex>
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex p={'12px'} justify={'space-between'} align={'center'}>
              <TableMatchingSettlementFilter
                onFileChange={setCSVFile}
                selectedPaymentMethod={payment_method_id}
                listAvailablePaymentMethod={list_available_payment_method}
                onPaymentMethodChange={setPaymentMethodID}
                onDownloadSample={downloadSampleUploadCSV}
                rangeDate={range_date}
                onRangeDateChange={setRangeDate}
                onSearch={handleSearch}
              />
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
                  header: [
                    {
                      label: 'No',
                      key: 'index',
                    },
                    {
                      label: 'Trx Id',
                      key: 'trx_id',
                    },
                    {
                      label: 'Date',
                      key: 'date',
                    },
                    {
                      label: 'Merchant',
                      key: 'merchant',
                      renderValue(row: CSVUploadItem) {
                        const trx: Transaction | undefined =
                          data.list_transaction.find(
                            (t: Transaction) => String(t.id) == row.trx_id,
                          );
                        return trx ? (
                          trx.merchant.name
                        ) : (
                          <Text color={'red'}>Not Found</Text>
                        );
                      },
                    },
                    {
                      label: 'Amount (IDR)',
                      key: 'amount',
                    },
                    {
                      label: 'Customer Name',
                      key: 'customer_name',
                      renderValue(row: CSVUploadItem) {
                        const trx: Transaction | undefined =
                          data.list_transaction.find(
                            (t: Transaction) => String(t.id) == row.trx_id,
                          );
                        return trx && trx.contact.length > 0
                          ? trx.contact[0].contact?.fullname ?? '-'
                          : '-';
                      },
                    },
                    {
                      label: 'Status',
                      key: 'status',
                      renderValue(row: CSVUploadItem) {
                        let trx: Transaction | undefined =
                          data.list_transaction.find(
                            (t: Transaction) => String(t.id) == row.trx_id,
                          );
                        if (!trx) {
                          const is_item_manual_assigned:
                            | TransactionManualAssign
                            | undefined = manual_assign.find(
                            (item: TransactionManualAssign) =>
                              item.csv_item.trx_id === row.trx_id,
                          );
                          if (is_item_manual_assigned) {
                            trx = is_item_manual_assigned.transaction;
                          }
                        }
                        if (trx) {
                          const has_reconcile = trx.reconcile.length > 0;
                          const has_settled = trx.settlement.length > 0;
                          return (
                            <Flex>
                              <Text
                                bg={'#EAF9DE'}
                                p={'4px 6px'}
                                fontSize={'.9em'}
                                fontWeight={600}
                                borderRadius={5}
                                color={'#008A00'}
                              >
                                {has_settled
                                  ? 'Settled'
                                  : has_reconcile
                                  ? 'Reconciled'
                                  : 'Found'}
                              </Text>
                            </Flex>
                          );
                        } else {
                          return (
                            <Flex>
                              <Text
                                bg={'#FFF2F1'}
                                p={'4px 6px'}
                                fontSize={'.9em'}
                                fontWeight={600}
                                borderRadius={5}
                                color={'#E61B00'}
                              >
                                Not Found
                              </Text>
                            </Flex>
                          );
                        }
                      },
                    },
                    {
                      label: 'Refer to Ref ID/ Trx ID',
                      key: 'ref',
                      renderValue(row: CSVUploadItem) {
                        const trx: Transaction | undefined =
                          data.list_transaction.find(
                            (t: Transaction) => String(t.id) == row.trx_id,
                          );
                        if (trx) {
                          return '-';
                        }

                        return (
                          <MatchingSearch
                            data={manual_assign.find(
                              (item: TransactionManualAssign) =>
                                item.csv_item.trx_id === row.trx_id,
                            )}
                            onPress={() => {
                              setActiveManualCSV(row);
                              setModalTitle('Find');
                              setModalType('search');
                              modal?.open();
                            }}
                          />
                        );
                      },
                    },
                  ],
                  data: data.list_csv,
                }}
              />
            </Flex>
          </Flex>
        </ShadowContainer>
      </Flex>
      <br />
      <br />
      <ModalInfo
        title={modalTitle}
        setOnModalReady={setModal}
        headerBorder
        mdWidth={'75%'}
        isFooter={modalType == 'upload' ? true : false}
        footerOkTitle={'upload'}
        handleFooterOk={handleFooterUpload}
      >
        {modalType == 'upload' ? (
          <UploadZone
            onFileChange={setCSVFile}
            parser={parseCSVFile}
            modal={modal}
            callbackFile={handleUpload}
          />
        ) : (
          <FindMatchingTransactionModal
            listTransaction={list_search_transaction}
            onChangeSearch={searchTransaction}
            loading={loading_search}
            onSelected={onManualAssigned}
          />
        )}
      </ModalInfo>
    </TemplateAuth>
  );
}
