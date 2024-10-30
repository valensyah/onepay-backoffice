import { AButton } from '@/components/button/AButton';
import { DashboardCard } from '@/components/dashboard-card/DashboardCard';
import { XForm } from '@/components/form/XForm';
import { currencyFormatter, numberFormatter } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination, openExcelBuffer } from '@/util';
import { Flex, Image, Skeleton, Text } from '@chakra-ui/react';
import axios from 'axios';
import { Merchant, MerchantPaymentMethodStatus, MerchantStatus, MerchantType } from 'data-design/src/entity/Merchant.entity';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, initAuthorizationToken, useTokenCookie, WithAdminPageProps } from '../../../../cookies.util';
import { MerchantData } from '../merchant-production';
export const getServerSideProps = generateGetServerSideProps('Daftar Merchant Sandbox');

export default function(props: WithAdminPageProps) {
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [list_merchant, setListMerchant] = useState<IPagination<Merchant>>({
    total: 0,
    data: []
  });
  const [summary, setSummary] = useState<MerchantData.SummaryMerchant>({
    verified_merchant: 0,
    basic_merchant: 0,
    inactive_merchant: 0
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(list_merchant.total / limit);

  async function getListMerchant() {
    setLoading(true);
    try {
      setListMerchant((await axios.get('/merchant', {
        params: {
          limit,
          offset: page * limit,
          only_sandbox: true
        }
      })).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function init() {
    setLoading(true);
    try {
      setSummary((await axios.get('/summary/merchant')).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getListMerchant();
  }, [page, limit]);

  useEffect(() => {
    init();
  }, []);

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex 
        direction={'column'}
        gap={'20px'}>
        <PageStep 
          items={[{
            label: 'Merchant',
            href: '#',
          }, {
            label: 'Basic Merchant'
          }]} />
        <Text 
          fontSize={'1.9em'}
          fontWeight={900}>
          Basic Merchant
        </Text>
        <Flex
          gap={'12px'}>
          <Flex
            flex={1}>
            <DashboardCard
              title={'Total Merchant'}
              description={numberFormatter.format(summary.basic_merchant + summary.verified_merchant + summary.inactive_merchant)}
              bgGradient={'linear-gradient(93.03deg, #CA024F 15.16%, #FF75CB 99.91%)'}
              icon={'/icons/icon-dashboard-merchant.svg'} />
          </Flex>
          <Flex
            flex={2}
            gap={'12px'}>
            <DashboardCard
              w={''}
              title={'Basic Merchant'}
              description={numberFormatter.format(summary.basic_merchant)}
              cleanBg />
            <DashboardCard
              w={''}
              title={'Verified Merchant'}
              description={numberFormatter.format(summary.verified_merchant)}
              cleanBg />
            <DashboardCard
              w={''}
              title={'Inactive Merchant'}
              description={numberFormatter.format(summary.inactive_merchant)}
              cleanBg />
          </Flex>
        </Flex>
        <ShadowContainer
          p={0}>
          <Flex 
            direction={'column'}
            w={'100%'}
            gap={'12px'}>
            <Flex
              p={'12px'}
              justify={'space-between'}
              align={'center'}>
              <TableSearchFilter
                dates={[]} 
                onDatesChange={() => {}} 
                query={''} 
                onQueryChange={() => {}} />
              <AButton>
                Export
              </AButton>
            </Flex>
            <XTable loading={loading} data={{
              onRowClick(row: Merchant) {
                window.location.href = `/main/merchant-sandbox/${row.id}`;
              },
              header: [{
                label: 'MID',
                key: 'id'
              }, {
                label: 'Approval Status',
                key: 'approval-status',
                renderValue(row: Merchant) {
                  return row.status;
                }
              }, {
                label: 'Payment Status',
                key: 'payment-status',
                renderValue(row: Merchant) {
                  return row.payment_method_status;
                }
              }, {
                label: 'Logo',
                key: 'logo',
                renderValue(row: Merchant) {
                  return (
                    <Image 
                      w={'50px'}
                      h={'50px'}
                      objectFit={'contain'}
                      src={row.logo} />
                  );
                }
              }, {
                label: 'Name',
                key: 'name'
              }, {
                label: 'Date Created',
                key: 'created_at',
                renderValue(row: Merchant) {
                  return moment(row.created_at).format('YYYY-MM-DD HH:mm');
                },
              }],
              data: list_merchant.data
            }} />
            <Flex
              p={'12px 18px'}>
              <Pagination 
                page={page} 
                numberOfPages={total_page} 
                limit={limit}
                onLimitChange={setLimit}
                onPageChange={setPage} />
            </Flex>
          </Flex>
        </ShadowContainer>
      </Flex>
    </TemplateAuth>
  );
}
