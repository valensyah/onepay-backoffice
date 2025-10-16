import { AButton } from '@/components/button/AButton';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination, defaultErrorToastProps } from '@/util';
import axios from 'axios';
import { Flex, Text, useToast, Link, Badge } from '@chakra-ui/react';
import { SendMoneyTransaction as Trx } from 'data-design/src/entity/SendMoneyTransaction.entity';
import moment from 'moment';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../cookies.util';
import { MerchantTopup } from 'data-design/src/entity/MerchantTopup.entity';
import { MasterChannel } from 'data-design/src/entity/MasterChannel.entity';
import { OptionData } from '@/components/form/interface';

export const getServerSideProps =
  generateGetServerSideProps('master-channel');

export namespace SendMoneyTransactionData {
  export interface SummaryTransfer {
    total: number;
    volume: number;
  }
}

interface SendMoneyTransaction extends Trx {}

export default function (props: WithAdminPageProps) {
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

  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [queryName, setQueryName] = useState<string>('');
  const [queryStatus, setQueryStatus] = useState<string>('');

  const [optionsStatus] = useState<OptionData[]>([
    // { label: 'All', value: '' },
    { label: 'Virtual Account', value: 'VIRTUAL_ACCOUNT' },
    { label: 'QRIS', value: 'QRIS' },
    { label: 'E-Wallet', value: 'EWALLET' },
    { label: 'Debit Card', value: 'DEBIT' },
    { label: 'Credit Card', value: 'CREDIT' },
    { label: 'Top Up', value: 'TOP_UP' },
    { label: 'Transfer', value: 'TRANSFER' },
    { label: 'Transfer VA', value: 'TRANSFER_VA' },
    { label: 'OTC', value: 'OTC' },
    { label: 'Withdraw', value: 'WITHDRAW' },
  ]);

  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate(),
  ]);

  const total_page = Math.ceil(available_balance.total / limit);
  const toast = useToast();

  const getMerchantAvailableBalance = useCallback(async (resetPage = false) => {
    setLoading(true);

    const currentPage = resetPage ? 0 : page;
    
    const params = {
      limit,
      offset: currentPage * limit,
      name: queryName,
      group: queryStatus,
    };

    try {
      const response = await axios.get('/multi-biller/channel', { params });
      setAvailableBalance(response.data);
      if (response.data.data.length === 0 && !queryName && !queryStatus) {
        toast({
          description: 'Data tidak ditemukan atau tidak ada transaksi',
          ...defaultErrorToastProps,
        });
      }
      
      if (resetPage && page !== 0) {
        setPage(0);
      }
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }, [limit, page, queryName, queryStatus, toast]);

  useEffect(() => {
    getMerchantAvailableBalance(true);
  }, [queryName, queryStatus]);

  useEffect(() => {
    getMerchantAvailableBalance(false);
  }, [page, limit]);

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
              label: 'Master Channel',
              href: '/main/multi-biller-channel',
            },
          ]}
        />
        <Flex justify={'space-between'}>
          <Text fontSize={'1.9em'} fontWeight={900}>
            Master Channel
          </Text>
          <AButton borderWidth={'1px'}>
            <Link href={`/main/multi-biller-channel/add`}>Add New Channel</Link>
          </AButton>
        </Flex>
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex p={'12px'} justify={'space-between'} align={'center'}>
              <Flex direction={'column'} gap={'16px'}>
                <Flex direction={'row'} gap={'12px'}>
                  <TableSearchFilter
                    query={queryName}
                    onQueryChange={setQueryName}
                    onDatesChange={setRangeDate}
                    dates={range_date}
                    placeholder={'Search Master Channel'}
                    disabledDateFilter={true}
                    clearValue={queryName === ''}
                  />
                  <TableSearchFilter
                    query={queryStatus}
                    onQueryChange={setQueryStatus}
                    onDatesChange={setRangeDate}
                    dates={range_date}
                    enabledDropdownFilter={true}
                    placeholder={'Select Group'}
                    options={optionsStatus}
                    value={queryStatus}
                    disabledDateFilter={true}
                    clearValue={queryStatus === ''}
                  />
                </Flex>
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
                      renderValue(mc: MasterChannel) {
                        return mc?.id;
                      },
                    },
                    {
                      label: 'Bank Name',
                      key: 'bank_name',
                      renderValue(mc: MasterChannel) {
                        return mc?.name;
                      },
                    },
                    {
                      label: 'Bank Code',
                      key: 'bank_code',
                      renderValue(mc: MasterChannel) {
                        return mc?.channel_code;
                      },
                    },
                    {
                      label: 'Photo File Name',
                      key: 'photo_file_name',
                      renderValue(mc: MasterChannel) {
                        return mc?.photo_file_name;
                      },
                    },
                    {
                      label: 'Group Channel',
                      key: 'group_channel',
                      renderValue(mtop: MasterChannel) {
                        return mtop?.group;
                      },
                    },
                    {
                      label: 'Channel Status',
                      key: 'channel_status',
                      renderValue(mc: MasterChannel) {
                        if (mc?.status === 'ACTIVE') {
                          return <Badge colorScheme="green">Active</Badge>;
                        } else {
                          return <Badge colorScheme="red">Inactive</Badge>;
                        }
                      },
                    },
                    {
                      label: 'Action',
                      key: 'action',
                      renderValue(mc: MasterChannel) {
                        return (
                          <Link
                            href={`/main/multi-biller-channel/${mc.id}`}
                            color={'#2394E5'}
                            fontWeight={'bold'}
                          >
                            Edit
                          </Link>
                        );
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
                  onLimitChange={(newLimit) => {
                    setLimit(newLimit);
                    setPage(0);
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
    </TemplateAuth>
  );
}
