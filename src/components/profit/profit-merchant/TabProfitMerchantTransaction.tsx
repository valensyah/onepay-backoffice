import { AButton } from '@/components/button/AButton';
import { formatRupiah } from '@/components/input-number';
import { Pagination } from '@/components/pagination/Pagination';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { defaultErrorToastProps, IPagination, openExcelBuffer } from '@/util';
import { Badge, Flex, useToast } from '@chakra-ui/react';
import axios from 'axios';
import { Transaction as Trx } from 'data-design/src/entity/Transaction.entity';
import { generateGetServerSideProps } from 'cookies.util';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import moment from 'moment';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { ModalExportLoading } from '@/components/modal/ModalExportLoading';
import { OnModalReady } from '@/components/modal/ModalInfo';

export const getServerSideProps =
  generateGetServerSideProps('Daftar Transaksi');

interface Transaction extends Trx {
  item_qty?: number;
}

export function TabProfitMerchantTransaction() {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const router = useRouter();
  const { id } = router.query;
  const { pg } = router.query;
  const { range_date } = router.query;
  const { partner, mid } = router.query;
  const [loading, setLoading] = useState<boolean>(false);
  const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
  const [progressExport, setProgressExport] = useState<number>(0);
  const [list_data, setListData] = useState<IPagination<Transaction>>({
    total: 0,
    data: [],
  });

  const [q, setQ] = useState<string>('');
  const [queryPaymentChannel, setQueryPaymentChannel] = useState<string>('');

  const [range_date_init, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate(),
  ]);

  const [optionsPaymentChannel, setOptionsPaymentChannel] = useState<
    { label: string; value: string }[]
  >([]);

  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(list_data.total / limit);
  const toast = useToast();
  async function getListData() {
    setLoading(true);
    try {
      if (range_date && typeof range_date === 'string') {
        const dateStrings = range_date.split(',');
        const dates = dateStrings.map((dateStr) => new Date(dateStr));

        const start_date = moment(dates[0]).format('YYYY-MM-DD')
        const end_date = moment(dates[1]).format('YYYY-MM-DD')

        const response = await axios.get('/profit-merchant-transaction', {
          params: {
            limit,
            offset: page * limit,
            start_date: start_date,
            end_date: end_date,
            id: q,
            merchant_id: id,
            status: 'SETTLED',
            type: queryPaymentChannel && Number(queryPaymentChannel),
            pg_id: pg,
            ...(partner && partner !== 'undefined' && { partner_id: Number(partner) }),
            ...(mid && mid !== 'undefined' && { mid: mid }),
          },
        });

        setListData(response.data);

        if (response.data.data.length === 0) {
          console.log('Data tidak ditemukan atau tidak ada transaksi');
        }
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

  async function getOptionsPaymentChannel() {
    setLoading(true);
    try {
      let response;
      let mappedOptions;

      response = await axios.get(`/master-channel?type=MENU`);
      mappedOptions = response.data.map((item: any) => ({
        label: item.name,
        value: item.id,
      }));

      setOptionsPaymentChannel(mappedOptions);
    } catch (err: any) {
      alert(err);
    } finally {
      setLoading(false);
      setIsLoadedDataInit(true);
    }
  }

  async function exportList() {
    setLoading(true);
    try {
      if (range_date && typeof range_date === 'string') {
        const dateStrings = range_date.split(',');
        const dates = dateStrings.map((dateStr) => new Date(dateStr));

        const start_date = moment(dates[0]).format('YYYY-MM-DD')
        const end_date = moment(dates[1]).format('YYYY-MM-DD')

        const totalData = list_data.total ?? 0;

        if (totalData === 0) {
          console.log(process.env.LIMIT_EXPORT_DATA ?? 25000);
          toast({
            description: "No data found for export.",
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
          const data = await axios.get('/profit-export-transaction', {
            params: {
              limit: take,
              offset: skip,
              type: queryPaymentChannel && Number(queryPaymentChannel),
              start_date: start_date,
              end_date: end_date,
              id: q,
              merchant_id: id,
              status: 'SETTLED',
              pg_id: pg,
              ...(partner && partner !== 'undefined' && { partner_id: Number(partner) }),
              ...(mid && mid !== 'undefined' && { mid: mid }),
            }
          });

          bufferList.push(data.data.buffer)
          skip = skip + take;
          setProgressExport((i / totalFile) * 100);
        }

        const zip = new JSZip();

        let i = 1;
        bufferList.forEach((file: any) => {
          zip.file(`Transaction Profit List Part ${i}.xlsx`, file.data);
          i = i + 1;
        });

        const content = await zip.generateAsync({ type: 'blob' });
        setTimeout(() => {
          saveAs(content, `Transaction Profit List ${moment().format("DD-MM-YYYY HH-mm-ss")}.zip`);
        }, 1000);
      }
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

  useEffect(() => {
    getOptionsPaymentChannel();
    getListData();
  }, []);

  useEffect(() => {
    if (isLoadedDataInit) {
      getListData();
    }
  }, [page, limit]);

  useEffect(() => {
    if (isLoadedDataInit) {
      setPage(0);
      getListData();
    }
  }, [q, queryPaymentChannel]);

  return (
    <Flex borderRadius={'12px'} bg={'#FFF'} direction={'column'} gap={'12px'}>
      <Flex
        direction={'row'}
        justifyContent={'space-between'}
        p={'29px 27px'}
        align={'center'}
        borderTop={'1px'}
        borderColor={'#D7E1E4'}
      >
        <Flex gap={'10px'}>
          <TableSearchFilter
            query={q}
            onQueryChange={setQ}
            onDatesChange={setRangeDate}
            placeholder="Search id"
            dates={range_date_init}
            disabledDateFilter={true}
            enableTooltip={true}
            tooltipText="Search Merchant Name"
          />
          <TableSearchFilter
            query={queryPaymentChannel}
            onQueryChange={setQueryPaymentChannel}
            onDatesChange={setRangeDate}
            dates={range_date_init}
            enabledDropdownFilter={true}
            placeholder={'All Payment Channel'}
            options={optionsPaymentChannel}
            disabledDateFilter={true}
            clearValue={queryPaymentChannel === null}
          />
        </Flex>
        <AButton
          isLoading={loading}
          onClick={exportList}
          bgColor={'white'}
          color={'#E70000'}
          borderWidth={'1px'}
          borderColor={'#E70000'}
        >
          Export
        </AButton>
      </Flex>
      <XTable
        loading={loading}
        data={{
          header: [
            {
              label: 'Transaction ID',
              key: 'identifier_id',
            },
            {
              label: 'Partner Reff',
              key: 'partner_reff',
              renderValue(trx: Transaction) {
                return trx.partner_reff ?? '-';
              },
            },
            {
              label: 'Time',
              key: 'created_at',
              renderValue(trx: Transaction) {
                return moment(trx.created_at).format('YYYY-MM-DD HH:mm');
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
              label: 'Total Fee',
              key: 'total_fee',
              renderValue(trx: Transaction) {
                return formatRupiah(
                  Number(trx.fee_final) + Number(trx.aditional_fee_final),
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
              label: 'Payment Channel',
              key: 'payment_channel',
              renderValue(trx: Transaction) {
                return trx.type.assign_payment_method.channel.name;
              },
            },
            {
              label: 'Profit OnePay',
              key: 'one_pay_fee',
              renderValue(trx: Transaction) {
                return formatRupiah(
                  Number(trx.company_fee_final) +
                  Number(trx.company_additional_fee_final),
                );
              },
            },
            {
              label: 'Profit Partner',
              key: 'partner_fee',
              renderValue(trx: Transaction) {
                return formatRupiah(
                  Number(trx.partner_fee_final) +
                  Number(trx.partner_additional_fee_final),
                );
              },
            },
            {
              label: 'Profit Third Party',
              key: 'third_party_fee',
              renderValue(trx: Transaction) {
                return formatRupiah(
                  Number(trx.third_party_fee_final) +
                  Number(trx.third_party_additional_fee_final),
                );
              },
            },
            {
              label: 'Profit Aggregator',
              key: 'aggregator_fee',
              renderValue(trx: Transaction) {
                return formatRupiah(
                  Number(trx.aggregator_fee) +
                  Number(trx.aggregator_additional_fee_final),
                );
              },
            },
            {
              label: 'Profit Team',
              key: 'team_fee',
              renderValue(trx: Transaction) {
                return formatRupiah(
                  Number(trx.team_fee_final) +
                  Number(trx.team_additional_fee_final),
                );
              },
            },
            {
              label: 'Cashback Third Party',
              key: 'third_party_cashback',
              renderValue(trx: Transaction) {
                return formatRupiah(
                  Number(trx.third_party_cashback),
                );
              },
            },
          ],
          data: list_data.data,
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
      <ModalExportLoading
        setOnModalReady={setModalExport}
        progressExport={progressExport}
      />
    </Flex>
  );
}
