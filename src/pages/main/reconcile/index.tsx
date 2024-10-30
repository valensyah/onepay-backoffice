import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { currencyFormatter } from '@/components/input-number';
import { Pagination } from '@/components/pagination/Pagination';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination, openExcelBuffer } from '@/util';
import { Flex, Image, Skeleton, Text } from '@chakra-ui/react';
import axios from 'axios';
import { Reconcile } from 'data-design/src/entity/Reconcile.entity';
import { ReconcileTransaction } from 'data-design/src/entity/ReconcileTransaction.entity';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, initAuthorizationToken, useTokenCookie, WithAdminPageProps } from '../../../../cookies.util';
export const getServerSideProps = generateGetServerSideProps('Daftar Rekonsiliasi');

export default function(props: WithAdminPageProps) {
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [list_reconcile, setListReconcile] = useState<IPagination<Reconcile>>({
    total: 0,
    data: []
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(list_reconcile.total / limit);

  async function getListReconcile() {
    setLoading(true);
    try {
      setListReconcile((await axios.get('/reconcile', {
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
    getListReconcile();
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
            Reconcile
          </Text>
          <AButton 
            borderRadius={10}
            onClick={() => window.location.href = '/main/reconcile/add'}
            isLoading={loading_download}
            leftIcon={<Image src={'/icons/icon-add2.svg'} />}>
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
            onRowClick(row: Reconcile) {
              window.location.href = `/main/reconcile/${row.id}`;
            },
            header: [{
              label: 'Ref ID',
              key: 'id'
            }, {
              label: 'Admin',
              key: 'admin',
              renderValue(trx: Reconcile) {
                return trx.admin.name;
              }
            }, {
              label: 'Transaction Qty',
              key: 'qty',
              renderValue(trx: Reconcile) {
                return '';
              }
            }, {
              label: 'Amount',
              key: 'amount',
              renderValue(trx: Reconcile) {
                return '';
              }
            }, {
              label: 'Date Created',
              key: 'created_at'
            }],
            data: list_reconcile.data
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
