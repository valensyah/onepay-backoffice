import { AButton } from '@/components/button/AButton';
import { currencyFormatter } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination } from '@/util';
import axios from 'axios';
import { Badge, Flex, Image, Text, useToast } from '@chakra-ui/react';
import moment from 'moment';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../cookies.util';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import { BindingAccount } from 'data-design/src/entity/BindingAccount.entity';

export const getServerSideProps = generateGetServerSideProps('Daftar Account Binding');

export namespace SendMoneyTransactionData {
  export interface SummaryTransfer {
    total: number;
    volume: number;
  }
}

export default function (props: WithAdminPageProps) {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const router = useRouter();
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [accountBinding, setAccountBindingList] = useState<
    IPagination<BindingAccount>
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

  const [queryStatus, setQueryStatus] = useState<string>('');

  const [q, setQ] = useState<string>('');

  const [optionsMerchant, setOptionsMerchant] = useState<
    { label: string; value: string }[]
  >([]);

  const [optionsStatus] = useState<{ label: string; value: string }[]>([
    {
      label: 'ACTIVE',
      value: 'true',
    },
    {
      label: 'INACTIVE',
      value: 'false',
    },
  ]);

  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate(),
  ]);

  const total_page = Math.ceil(accountBinding.total / limit);
  const toast = useToast();

  async function getAccountBinding() {
    setLoading(true);

    const params = {
      limit,
      offset: page * limit,
      merchant_id: queryMerchant,
      status: queryStatus,
      search: q,
    };

    try {
      const response = await axios.get('/account-binding', {
        params,
      });
      setAccountBindingList(response.data);
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.response.data,
        status: 'error',
        duration: 2000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
      setIsLoadedDataInit(true);
    }
  }

  async function getMerchantList() {
    setLoading(true);

    try {
      const response = await axios.get('/merchant-prod-list', {
        params: {
          menu: 'account-binding',
        },
      });
      setMerchant(response.data);
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.response.data,
        status: 'error',
        duration: 2000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getMerchantList();
    getAccountBinding();
  }, []);

  useEffect(() => {
    if (isLoadedDataInit) {
      getAccountBinding();
    }
  }, [page, limit]);

  useEffect(() => {
    if (isLoadedDataInit) {
      setPage(0);
      getAccountBinding();
    }
  }, [queryMerchant, queryStatus, q]);

  useEffect(() => {
    // Save the options data in the state
    const merchantOption: any = [];
    merchant.data.map((data: Merchant) => {
      merchantOption.push({
        label: data.name,
        value: data.id,
      });
    });

    setOptionsMerchant(merchantOption);
  }, [merchant]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Account Binding',
              href: '/main/account-binding',
            },
          ]}
        />
        <Flex justify={'space-between'}>
          <Text fontSize={'1.9em'} fontWeight={900}>
            Account Binding
          </Text>
          <AButton
            borderRadius={10}
            onClick={() => (window.location.href = '/main/account-binding/add')}
            isLoading={loading_download}
            leftIcon={<Image src={'/icons/icon-add2.svg'} />}
          >
            Create Account Binding
          </AButton>
        </Flex>
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex p={'12px'} justify={'space-between'} align={'center'}>
              <Flex direction={'column'} gap={'16px'}>
                <Flex direction={'row'} gap={'12px'}>
                  <TableSearchFilter
                    query={q}
                    onQueryChange={setQ}
                    onDatesChange={setRangeDate}
                    dates={range_date}
                    placeholder={'Account name / number'}
                    disabledDateFilter={true}
                    clearValue={q === ''}
                  />
                  <TableSearchFilter
                    query={queryStatus}
                    onQueryChange={setQueryStatus}
                    onDatesChange={setRangeDate}
                    dates={range_date}
                    enabledDropdownFilter={true}
                    placeholder={'Status'}
                    options={optionsStatus}
                    disabledDateFilter={true}
                    clearValue={queryStatus === ''}
                  />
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
                  onRowClick(ba: BindingAccount) {
                    window.location.href = `/main/account-binding/${ba.id}`;
                  },
                  header: [
                    {
                      label: 'No',
                      key: 'id',
                      renderValue(ba: BindingAccount) {
                        return ba?.id;
                      },
                    },
                    {
                      label: 'Account Name',
                      key: 'account_name',
                      renderValue(ba: BindingAccount) {
                        return ba?.account_name;
                      },
                    },
                    {
                      label: 'Channel',
                      key: 'channel',
                      renderValue(ba: BindingAccount) {
                        return ba?.master_channel?.name.toUpperCase();
                      },
                    },
                    {
                      label: 'Account Number',
                      key: 'account_number',
                      renderValue(ba: BindingAccount) {
                        return ba?.account_number;
                      },
                    },
                    {
                      label: 'Fee',
                      key: 'fee',
                      renderValue(ba: BindingAccount) {
                        return currencyFormatter.format(ba?.fee);
                      },
                    },
                    {
                      label: 'Additional Fee',
                      key: 'additional_fee',
                      renderValue(ba) {
                        return parseFloat(ba?.aditional_fee).toString() + ' %';
                      },
                    },
                    {
                      label: 'Status',
                      key: 'status',
                      renderValue(ba: BindingAccount) {
                        return ba?.active === true ? (
                          <Badge colorScheme="green">Active</Badge>
                        ) : (
                          <Badge colorScheme="red">Inactive</Badge>
                        );
                      },
                    },
                    {
                      label: 'Merchant',
                      key: 'merchant',
                      renderValue(ba: BindingAccount) {
                        return ba?.merchant?.name;
                      },
                    },
                  ],
                  data: accountBinding.data,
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
    </TemplateAuth>
  );
}
