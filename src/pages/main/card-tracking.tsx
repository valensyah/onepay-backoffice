import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { currencyFormatter } from '@/components/input-number';
import { Pagination } from '@/components/pagination/Pagination';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination, openExcelBuffer } from '@/util';
import { Flex, Image, Skeleton, Text } from '@chakra-ui/react';
import axios from 'axios';
import { FDSCardTracking } from 'data-design/src/entity/FDSCardTracking.entity';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, initAuthorizationToken, useTokenCookie, WithAdminPageProps } from '../../../cookies.util';
export const getServerSideProps = generateGetServerSideProps('Daftar Card Tracking');

export default function(props: WithAdminPageProps) {
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [list_merchant, setListFDSCardTracking] = useState<IPagination<FDSCardTracking>>({
    total: 0,
    data: []
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(list_merchant.total / limit);

  async function getListFDSCardTracking() {
    setLoading(true);
    try {
      setListFDSCardTracking((await axios.get('/fds-card-tracking', {
        params: {
          limit,
          offset: page * limit
        }
      })).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getListFDSCardTracking();
  }, [page, limit]);

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex 
        direction={'column'}
        gap={'12px'}>
        <Flex 
          borderRadius={'12px'}
          bg={'#FFF'}
          p={'18px'}
          alignItems={'center'}
          justify={'space-between'}>
          <Text fontSize={'24px'}>
            Card Tracking
          </Text>
          <AButton 
            borderRadius={10}
            onClick={() => window.location.href = '/main/merchant-sandbox/add'}
            isLoading={loading_download}
            leftIcon={<Image src={'/icons/icon-export.svg'} />}>
            Add
          </AButton>
        </Flex>
        <Flex 
          borderRadius={'12px'}
          bg={'#FFF'}
          p={'18px'}
          direction={'column'}
          gap={'12px'}>
          <XTable loading={loading} data={{
            header: [{
              label: 'Ref ID',
              key: 'id'
            }, {
              label: 'Card Number',
              key: 'card_number'
            }, {
              label: 'Blacklist',
              key: 'blacklist',
              renderValue(cd: FDSCardTracking) {
                return cd.blacklist ? 'Blacklisted' : 'No'
              }
            }, {
              label: 'Number of Transaction',
              key: 'number_of_transaction'
            }, {
              label: 'Last Transaction Time',
              key: 'last_transaction_time'
            }, {
              label: 'Date Created',
              key: 'created_at'
            }],
            data: list_merchant.data
          }} />
          <Pagination 
            page={page} 
            numberOfPages={total_page} 
            limit={limit}
            onLimitChange={setLimit}
            onPageChange={setPage} />
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
