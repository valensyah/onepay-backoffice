import { AButton } from '@/components/button/AButton';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { defaultErrorToastProps, IPagination } from '@/util';
import axios from 'axios';
import { Flex, Image, Text, useToast } from '@chakra-ui/react';
import { SendMoneyTransaction as Trx } from 'data-design/src/entity/SendMoneyTransaction.entity';
import moment from 'moment';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../cookies.util';
import { PartnerManagement } from 'data-design/src/entity/PartnerManagement.entity';

export const getServerSideProps =
  generateGetServerSideProps('partner');

export namespace SendMoneyTransactionData {
  export interface SummaryTransfer {
    total: number;
    volume: number;
  }
}

interface SendMoneyTransaction extends Trx { }

export default function (props: WithAdminPageProps) {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const router = useRouter();
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [available_balance, setAvailableBalance] = useState<
    IPagination<PartnerManagement>
  >({
    total: 0,
    data: [],
  });

  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [queryMerchant, setQueryMerchant] = useState<string>('');
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate(),
  ]);

  const total_page = Math.ceil(available_balance.total / limit);
  const toast = useToast();

  // reset to first page when limit changes
  function handleLimitChange(newLimit: number) {
    setLimit(newLimit);
    setPage(0);
  }

  async function getPartner() {
    setLoading(true);

    const params = {
      limit,
      offset: page * limit,
      name: queryMerchant,
    };

    try {
      const response = await axios.get('/partner', {
        params,
      });
      setAvailableBalance(response.data);
    } catch (err: any) {
      toast({
        ...defaultErrorToastProps,
        description: err.response.data.toString(),
      });
    } finally {
      setLoading(false);
      setIsLoadedDataInit(true);
    }
  }

  useEffect(() => {
    getPartner();
  }, []);

  useEffect(() => {
    if (isLoadedDataInit) {
      getPartner();
    }
  }, [page, limit]);

  useEffect(() => {
    if (isLoadedDataInit) {
      setPage(0);
      getPartner();
    }
  }, [queryMerchant]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Partner Management',
              href: '/main',
            },
          ]}
        />
        <Flex justify={'space-between'}>
          <Text fontSize={'1.9em'} fontWeight={900}>
            Partner Management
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
                    placeholder={'Search Name'}
                    disabledDateFilter={true}
                    clearValue={queryMerchant === ''}
                  />
                </Flex>
              </Flex>
              <Flex gap={'12px'}>
                <AButton
                  borderRadius={10}
                  onClick={() => (window.location.href = '/main/partner/add')}
                  isLoading={loading_download}
                  leftIcon={<Image src={'/icons/icon-add2.svg'} />}
                >
                  Add Partner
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
                  onRowClick(row: PartnerManagement) {
                    window.location.href = `/main/partner/${row.id}`;
                  },
                  header: [
                    {
                      label: 'No',
                      key: 'id',
                      renderValue(partner: PartnerManagement) {
                        return partner.id;
                      },
                    },
                    {
                      label: 'Created At',
                      key: 'created_at',
                      renderValue(partner: PartnerManagement) {
                        return moment(partner.created_at).format('DD/MM/YYYY');
                      },
                    },
                    {
                      label: 'Name',
                      key: 'name',
                      renderValue(partner: PartnerManagement) {
                        return partner.name;
                      },
                    },
                    {
                      label: 'Email',
                      key: 'email',
                      renderValue(partner: PartnerManagement) {
                        return partner.email;
                      },
                    },
                    {
                      label: 'Type',
                      key: 'type',
                      renderValue(partner: PartnerManagement) {
                        return partner.type;
                      },
                    },
                    {
                      label: 'Total Merchant',
                      key: 'action',
                      renderValue(partner: PartnerManagement) {
                        return partner.merchant_partner.length;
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
                  onLimitChange={handleLimitChange}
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
