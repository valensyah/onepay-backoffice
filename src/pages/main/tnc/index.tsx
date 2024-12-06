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
import { Tnc } from 'data-design/src/entity/TNC.entity';
export const getServerSideProps = generateGetServerSideProps('Daftar Konstanta');

export default function (props: WithAdminPageProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [list_tnc, setListTnc] = useState<IPagination<Tnc>>({
    total: 0,
    data: []
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(list_tnc.total / limit);

  async function getListTnc() {
    setLoading(true);
    try {
      setListTnc((await axios.get('/tnc', {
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

  async function deleteTnc(row: Tnc) {
    setLoading(true);
    try {
      await axios.delete(`/tnc/${row.id}`);
      getListTnc();
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getListTnc();
  }, [page, limit]);

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex
        direction={'column'}
        gap={'20px'}>
        <PageStep
          items={[{
            label: 'TnC & Privacy Policy'
          }]} />
        <Flex
          justify={'space-between'}>
          <Text
            fontSize={'1.9em'}
            fontWeight={900}>
            TnC & Privacy Policy
          </Text>
          <AButton
            borderRadius={10}
            onClick={() => window.location.href = '/main/tnc/add'}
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
            onRowClick(row: Tnc) {
              window.location.href = `/main/tnc/${row.id}`;
            },
            header: [{
              label: 'Type',
              key: 'type'
            }, {
              label: 'Date Created',
              key: 'created_at'
            }],
            data: list_tnc.data,
            action: [{
              label: 'Delete',
              type: 'danger',
              onClick(row: Tnc) {
                if (confirm(`Delete ${row.type}`)) {
                  deleteTnc(row);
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
