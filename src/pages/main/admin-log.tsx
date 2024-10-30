import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { currencyFormatter } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { AdminLogData, IPagination, openExcelBuffer } from '@/util';
import { Flex, Image, Skeleton, Text } from '@chakra-ui/react';
import axios from 'axios';
import { AdminLog } from 'data-design/src/entity/AdminLog.entity';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, initAuthorizationToken, useTokenCookie, WithAdminPageProps } from '../../../cookies.util';
export const getServerSideProps = generateGetServerSideProps('Daftar Admin Log');

export default function (props: WithAdminPageProps) {
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [list_merchant, setListAdminLog] = useState<IPagination<AdminLog>>({
    total: 0,
    data: []
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(list_merchant.total / limit);

  async function getListAdminLog() {
    setLoading(true);
    try {
      setListAdminLog((await axios.get('/admin-log', {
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
    getListAdminLog();
  }, [page, limit]);

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex
        direction={'column'}
        gap={'12px'}>
        <PageStep
          items={[{
            label: 'Activities Log'
          }]} />
        <Flex
          justify={'space-between'}>
          <Text
            fontSize={'1.9em'}
            fontWeight={900}>
            Activities Log
          </Text>
          {/* <AButton
            borderRadius={10}
            onClick={() => window.location.href = '/main/merchant-sandbox/add'}
            isLoading={loading_download}
            leftIcon={<Image src={'/icons/icon-export.svg'} />}>
            Add
          </AButton> */}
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
              label: 'Name',
              key: 'admin.name',
              renderValue(log: AdminLog) {
                return <Text maxW={'200px'} whiteSpace={'break-spaces'}>{log.admin.name}</Text>;
              },
            }, {
              label: 'IP',
              key: 'ip'
            }, {
              label: 'User Agent',
              key: 'user_agent',
              renderValue(log: AdminLog) {
                return <Text maxW={'200px'} whiteSpace={'break-spaces'}>{log.user_agent}</Text>;
              },
            }, {
              label: 'Deskripsi',
              key: 'deskripsi',
              renderValue(log: AdminLog) {
                try {
                  const log_data: AdminLogData = JSON.parse(log.log);
                  return <pre style={{ fontSize: 10 }}>{`${log_data.method} ${log_data.path}\n${[
                    `Params: ${JSON.stringify(log_data.params, null, 2)}`,
                    `Query: ${JSON.stringify(log_data.query, null, 2)}`,
                    `Body: ${JSON.stringify(log_data.body, null, 2)}`,
                  ].join('\n')}`}</pre>;
                } catch (err: any) {
                  return `Membuka halaman ${log.log}`;
                }
              }
            }, {
              label: 'Date Created',
              key: 'created_at',
              renderValue(log: AdminLog) {
                return moment(log.created_at).format('DD MMMM YYYY, HH:mm')
              }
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
