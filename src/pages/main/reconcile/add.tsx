import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { TemplateAuth } from '@/template-auth';
import { Box, Flex, Image, Link, Text } from '@chakra-ui/react';
import axios from 'axios';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, initAuthorizationToken, useTokenCookie, WithAdminPageProps } from '../../../../cookies.util';
import { currencyFormatter } from '@/components/input-number';
import moment from 'moment';
import { Transaction } from 'data-design/src/entity/Transaction.entity';
export const getServerSideProps = generateGetServerSideProps('Tambah Rekonsiliasi');

export namespace ReconcileCreateDTO {
  export interface ReconcileCreateRequestData {
    notes: string
    list_transaction_id: number[]
  }
}

export default function(props: WithAdminPageProps) {
  const [data, setData] = useState<ReconcileCreateDTO.ReconcileCreateRequestData>({
    notes: '',
    list_transaction_id: []
  });
  const [list_transaction, setListTransaction] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  async function init() {
    setLoading(true);
    try {
      setListTransaction((await axios.get('/transaction', {
        params: {
          limit: Number.MAX_SAFE_INTEGER,
          success: true,
          reconciled: false,
          settled: false
        }
      })).data.data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function createReconcile() {
    setLoading(true);
    try {
      await axios.post(`/reconcile`, data);
      window.location.href = '/main/reconcile';
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    init();
  }, []);

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex 
        direction={'column'}
        gap={'12px'}>
        <Flex 
          align={'center'}
          gap={'12px'}>
          <Link onClick={() => window.history.back()}>
            <Image 
              src={'/icons/icon-arrow-down-2.svg'}
              w={'40px'}
              h={'40px'}
              p={'8px'}
              transform={'rotate(90deg)'} />
          </Link>
          <Text 
            fontSize={'1.9em'}
            fontWeight={900}>
            Create Reconcile
          </Text>
        </Flex>
        <Flex
          direction={'column'} 
          bg={'#FFF'}
          p={'24px 24px'}
          gap={'8px'}
          borderRadius={12}>
          <XForm gap={'8px'} forms={[{
            label: 'Notes',
            key: 'notes',
            placeholder: 'Notes',
            type: 'textarea',
            value: data.notes,
            onChange(notes: string) {
              setData({
                ...data,
                notes
              });
            }
          }, {
            label: 'List Transaction',
            key: 'name',
            placeholder: 'List Transaction',
            type: 'multiple-check',
            options: list_transaction.map((p: Transaction) => ({
              label: `${p.id} - ${p.merchant.name} - ${currencyFormatter.format(p.amount)} - ${moment(p.created_at).format('DD/MM/YYYY')}`,
              value: p.id
            })),
            values: data.list_transaction_id ?? [],
            onChange(list_transaction_id: number[]) {
              setData({
                ...data,
                list_transaction_id
              });
            }
          }]} />
          <Flex mt={'8px'}>
            <AButton 
              isLoading={loading}
              onClick={createReconcile}>
              Simpan
            </AButton>
          </Flex>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
