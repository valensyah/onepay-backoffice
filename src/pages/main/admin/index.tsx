import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { currencyFormatter } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination, openExcelBuffer } from '@/util';
import { Flex, Image, Skeleton, Text } from '@chakra-ui/react';
import axios from 'axios';
import { Admin } from 'data-design/src/entity/Admin.entity';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, initAuthorizationToken, useTokenCookie, WithAdminPageProps } from '../../../../cookies.util';
export const getServerSideProps = generateGetServerSideProps('Daftar Admin');

export default function(props: WithAdminPageProps) {
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [list_admin, setListAdmin] = useState<IPagination<Admin>>({
    total: 0,
    data: []
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(list_admin.total / limit);

  async function getListAdmin() {
    setLoading(true);
    try {
      setListAdmin((await axios.get('/admin', {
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
    getListAdmin();
  }, [page, limit]);

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex 
        direction={'column'}
        gap={'20px'}>
        <PageStep 
          items={[{
            label: 'User Management'
          }]} />
        <Flex
          justify={'space-between'}>
          <Text 
            fontSize={'1.9em'}
            fontWeight={900}>
            User Management
          </Text>
          <AButton 
            borderRadius={10}
            onClick={() => window.location.href = '/main/admin/add'}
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
            onRowClick(row: Admin) {
              window.location.href = `/main/admin/${row.id}`;
            },
            header: [{
              label: 'Ref ID',
              key: 'id'
            }, {
              label: 'Name',
              key: 'name'
            }, {
              label: 'Email',
              key: 'email'
            }, {
              label: 'Role',
              key: 'role_id',
              renderValue(row: Admin) {
                return row.role?.name;
              }
            }, {
              label: 'Date Created',
              key: 'created_at'
            }],
            data: list_admin.data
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
