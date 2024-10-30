import { AButton } from '@/components/button/AButton';
import { currencyFormatter } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination, defaultErrorToastProps, openExcelBuffer } from '@/util';
import axios from 'axios';
import {
  Box,
  Flex,
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverTrigger,
  Portal,
  Text,
  Image,
  useToast,
  Link,
} from '@chakra-ui/react';
import { SendMoneyTransaction as Trx } from 'data-design/src/entity/SendMoneyTransaction.entity';
import moment from 'moment';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../../cookies.util';
import { set } from 'lodash';
import { MerchantTopup } from 'data-design/src/entity/MerchantTopup.entity';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import JSZip from 'jszip';
import saveAs from 'file-saver';
import { OnModalReady } from '@/components/modal/ModalInfo';
import { ModalExportLoading } from '@/components/modal/ModalExportLoading';

export const getServerSideProps =
  generateGetServerSideProps('Saldo');

export namespace SendMoneyTransactionData {
  export interface SummaryTransfer {
    total: number;
    volume: number;
  }
}

interface SendMoneyTransaction extends Trx {}

export default function (props: WithAdminPageProps) {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false)
  const router = useRouter();
  const { type } = router.query;
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [available_balance, setAvailableBalance] = useState<
    IPagination<MerchantTopup>
  >({
    total: 0,
    data: [],
  });

  const [merchant, setMerchant] = useState<IPagination<Merchant>>({
    total: 0,
    data: [],
  });

  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [queryMerchant, setQueryMerchant] = useState<string>('');
  const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
  const [progressExport, setProgressExport] = useState<number>(0);

  const [optionsMerchant, setOptionsMerchant] = useState<
    { label: string; value: string }[]
  >([]);

  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate(),
  ]);

  const total_page = Math.ceil(available_balance.total / limit);
  const toast = useToast();

  async function getMerchantAvailableBalance() {
    setLoading(true);

    const params = {
      limit,
      offset: page * limit,
      merchant_id: queryMerchant,
    };

    try {
      const response = await axios.get('/merchant-available-balance', {
        params,
      });
      setAvailableBalance(response.data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function getMerchantList() {
    setLoading(true);

    try {
      const response = await axios.get('/merchant-prod-list', {
        params: {
          menu: 'balance',
        },
      });

      const list_merchant = response.data.data
      const merchantOption: any = [];
      list_merchant.map((data: Merchant) => {
        merchantOption.push({
          label: data.name,
          value: data.id,
        });
      });

      setOptionsMerchant(merchantOption);

    } catch (err: any) {
      alert(err.response.data.toString());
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

      if (available_balance.total === 0) {
        toast({
          description: 'No transactions found for export.',
          ...defaultErrorToastProps,
        });
      }
      modalExport?.open()
      const limitData: number | any = process.env.LIMIT_EXPORT_DATA ?? 2;
      const totalFile = Math.ceil(available_balance.total / limitData);

      const take = parseInt(limitData);
      let skip = 0;

      const bufferList = [];

      for (let i = 1; i <= totalFile; i++) {
        const data = await axios.get('/merchant-available-balance/export', {
          params: {
            limit: take,
            offset: skip,
            merchant_id: queryMerchant,
          },
        });
        bufferList.push(data.data.buffer);
        skip = skip + take;
        setProgressExport((i / totalFile) *100);
      }

      const zip = new JSZip();

      let i = 1;
      bufferList.forEach((file: any) => {
          zip.file(`Merchant Balance List Part ${i}.xlsx`, file.data);
          i = i +  1;
      });

      const content = await zip.generateAsync({ type: 'blob' });
      setTimeout(() => {
        saveAs(content, `Merchant Balance List ${moment().format("DD-MM-YYYY HH-mm-ss")}.zip`);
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

  useEffect(() => {
    getMerchantAvailableBalance();
    getMerchantList();
  }, []);


  useEffect(() => {
    if (isLoadedDataInit) {
      getMerchantAvailableBalance();
    }
  }, [page, limit]);

  useEffect(() => {
    if (isLoadedDataInit) {
      setPage(0);
      getMerchantAvailableBalance();
    }
  }, [queryMerchant]);


  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Balance',
              href: '/main',
            },
            {
              label: 'Merchants',
              href: '/main/balance/merchant',
            },
          ]}
        />
        <Flex justify={'space-between'}>
          <Text fontSize={'1.9em'} fontWeight={900}>
            Merchant Balance
          </Text>
        </Flex>
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex p={'12px'} justify={'space-between'} align={'center'}>
              <Flex direction={'column'} gap={'16px'}>
                <Flex direction={'row'} gap={'12px'}>
                  <TableSearchFilter
                    query={queryMerchant}
                    onQueryChange={setQueryMerchant}
                    onDatesChange={setRangeDate}
                    dates={range_date}
                    enabledDropdownFilter={true}
                    placeholder={'Search Merchant'}
                    options={optionsMerchant}
                    disabledDateFilter={true}
                    clearValue={queryMerchant === ''}
                  />
                </Flex>
              </Flex>
              <Flex gap={'12px'}>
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
                      key: 'id',
                      renderValue(mtop: MerchantTopup) {
                        return mtop?.id;
                      },
                    },
                    {
                      label: 'Merchant Name',
                      key: 'merchant_name',
                      renderValue(mtop: MerchantTopup) {
                        return mtop?.merchant?.name;
                      },
                    },
                    {
                      label: 'Available Balance',
                      key: 'available_balance',
                      renderValue(mtop: MerchantTopup) {
                        return currencyFormatter.format(mtop?.balance);
                      },
                    },
                    {
                      label: 'Balance Last Update',
                      key: 'balance_last_update',
                      renderValue(mtop: MerchantTopup) {
                        return moment(mtop?.balance_last_update).format(
                          'DD/MM/YYYY HH:mm',
                        );
                      },
                    },
                    {
                      label: 'Action',
                      key: 'action',
                      renderValue(mtop: MerchantTopup) {
                        return action(mtop);
                      },
                    },
                  ],
                  data: available_balance.data,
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

  function action(mtop: MerchantTopup) {
    return (
      <Popover variant={'responsive'}>
        <PopoverTrigger>
          <Text ml={1} cursor={'pointer'}>
            ...
          </Text>
        </PopoverTrigger>
        <Portal>
          <PopoverContent maxWidth="200px" maxHeight="300px">
            <PopoverBody>
              <Flex direction={'column'} gap={3} mr={2}>
                <Flex align={'center'} position={'relative'} cursor={'pointer'}>
                  <Link href={`/main/balance/history/${mtop.merchant.id}`}>
                    <Box position={'absolute'} zIndex={99}>
                      <Image
                        ml={1}
                        w={'20px'}
                        h={'20px'}
                        objectFit={'contain'}
                        src={'/icons/wallet-search.svg'}
                      />
                    </Box>
                    <Text ml={8}>History Balance</Text>
                  </Link>
                </Flex>
                <Flex
                  align={'center'}
                  position={'relative'}
                  cursor={'pointer'}
                  onClick={() => {
                    console.log(mtop.id);
                  }}
                >
                  <Link href={`/main/balance/merchant/${mtop.merchant.id}`}>
                    <Box position={'absolute'} zIndex={99}>
                      <Image
                        ml={1}
                        w={'20px'}
                        h={'20px'}
                        objectFit={'contain'}
                        src={'/icons/receipt-edit.svg'}
                      />
                    </Box>
                    <Text ml={8}>Add Transfer</Text>
                  </Link>
                </Flex>
              </Flex>
            </PopoverBody>
          </PopoverContent>
        </Portal>
      </Popover>
    );
  }
}
