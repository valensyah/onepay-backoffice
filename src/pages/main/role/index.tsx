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
import { Role } from 'data-design/src/entity/Role.entity';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, initAuthorizationToken, useTokenCookie, WithAdminPageProps } from '../../../../cookies.util';
export const getServerSideProps = generateGetServerSideProps('Daftar Role');

export default function(props: WithAdminPageProps) {
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [list_role, setListRole] = useState<IPagination<Role>>({
    total: 0,
    data: []
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(list_role.total / limit);

  async function getListRole() {
    setLoading(true);
    try {
      setListRole((await axios.get('/role', {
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
    getListRole();
  }, [page, limit]);

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex 
        direction={'column'}
        gap={'20px'}>
        <PageStep 
          items={[{
            label: 'Role Management'
          }]} />
        <Flex
          justify={'space-between'}>
          <Text 
            fontSize={'1.9em'}
            fontWeight={900}>
            Role Management
          </Text>
          <AButton 
            borderRadius={10}
            onClick={() => window.location.href = '/main/role/add'}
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
            onRowClick(row: Role) {
              window.location.href = `/main/role/${row.id}`;
            },
            header: [{
              label: 'Ref ID',
              key: 'id'
            }, {
              label: 'Group Role',
              key: 'group_role',
              renderValue(role: Role) {
                return role.group_role?.name;
              },
            }, {
              label: 'Name',
              key: 'name'
            }, {
              label: 'Date Created',
              key: 'created_at'
            }],
            data: list_role.data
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
