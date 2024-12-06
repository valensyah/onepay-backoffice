import { AButton } from '@/components/button/AButton';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination } from '@/util';
import { Flex, Image, Text } from '@chakra-ui/react';
import axios from 'axios';
import { GeneralConstant } from 'data-design/src/entity/GeneralConstant.entity';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../cookies.util';
export const getServerSideProps = generateGetServerSideProps('Daftar Konstanta');

export default function(props: WithAdminPageProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [list_general_constant, setListGeneralConstant] = useState<IPagination<GeneralConstant>>({
    total: 0,
    data: []
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(list_general_constant.total / limit);

  async function getListGeneralConstant() {
    setLoading(true);
    try {
      setListGeneralConstant((await axios.get('/general-constant', {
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

  async function deleteGeneralConstant(row: GeneralConstant) {
    setLoading(true);
    try {
      await axios.delete(`/general-constant/${row.id}`);
      getListGeneralConstant();
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getListGeneralConstant();
  }, [page, limit]);

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex 
        direction={'column'}
        gap={'20px'}>
        <PageStep 
          items={[{
            label: 'Constants'
          }]} />
        <Flex
          justify={'space-between'}>
          <Text 
            fontSize={'1.9em'}
            fontWeight={900}>
            Constants
          </Text>
          <AButton 
            borderRadius={10}
            onClick={() => window.location.href = '/main/constants/add'}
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
            onRowClick(row: GeneralConstant) {
              window.location.href = `/main/constants/${row.id}`;
            },
            header: [{
              label: 'Ref ID',
              key: 'id'
            }, {
              label: 'Type',
              key: 'type'
            }, {
              label: 'Label',
              key: 'label'
            }, {
              label: 'Date Created',
              key: 'created_at'
            }],
            data: list_general_constant.data,
            action: [{
              label: 'Delete',
              type: 'danger',
              onClick(row: GeneralConstant) {
                if (confirm(`Delete ${row.type} : ${row.label}`)) {
                  deleteGeneralConstant(row);
                }
              }
            }]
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
