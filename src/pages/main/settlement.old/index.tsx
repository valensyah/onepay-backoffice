import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { currencyFormatter } from '@/components/input-number';
import { Pagination } from '@/components/pagination/Pagination';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination, openExcelBuffer } from '@/util';
import { Flex, Image, Skeleton, Text } from '@chakra-ui/react';
import axios from 'axios';
import { Disbursement } from 'data-design/src/entity/Disbursement.entity';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, initAuthorizationToken, useTokenCookie, WithAdminPageProps } from '../../../../cookies.util';
export const getServerSideProps = generateGetServerSideProps('Daftar Settlement');

export default function(props: WithAdminPageProps) {
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [list_disbursement, setListDisbursement] = useState<IPagination<Disbursement>>({
    total: 0,
    data: []
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(list_disbursement.total / limit);

  async function getListDisbursement() {
    setLoading(true);
    try {
      setListDisbursement((await axios.get('/disbursement', {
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

  async function downloadListDisbursement() {
    setLoadingDownload(true);
    try {
      const data = (await axios.get('/disbursement/export')).data;
      openExcelBuffer(data, `List Disbursement ${moment().toISOString()}`);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoadingDownload(false);
    }
  }

  useEffect(() => {
    getListDisbursement();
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
            Settlement
          </Text>
          <AButton
            borderRadius={10}
            onClick={() => window.location.href = '/main/settlement/add'}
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
            header: [{
              label: 'Ref ID',
              key: 'id'
            }, {
              label: 'Merchant',
              key: 'merchant',
              renderValue(row: Disbursement) {
                return row.merchant.name;
              }
            }, {
              label: 'Transaction Qty',
              key: 'merchant',
              renderValue(row: Disbursement) {
                return row.list_settlement_transaction.length;
              }
            }, {
              label: 'Amount',
              key: 'amount',
              renderValue(row: Disbursement) {
                return currencyFormatter.format(row.amount);
              }
            }, {
              label: 'Account',
              key: 'bank_account',
              renderValue(row: Disbursement) {
                return `${row.bank_account_number} (${row.bank_name})`;
              }
            }, {
              label: 'Status',
              key: 'status'
            }, {
              label: 'Date Created',
              key: 'created_at'
            }],
            data: list_disbursement.data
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
