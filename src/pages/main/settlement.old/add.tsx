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
import { Merchant, MerchantType } from 'data-design/src/entity/Merchant.entity';
import { BankAccount } from 'data-design/src/entity/BankAccount.entity';
export const getServerSideProps = generateGetServerSideProps('Tambah Settlement');

export namespace DisbursementCreateDTO {
  export interface DisbursementCreateRequestData {
    notes: string
    merchant_id: number
    bank_account_id: number
    list_transaction_id: number[]
  }
}

export default function(props: WithAdminPageProps) {
  const [data, setData] = useState<DisbursementCreateDTO.DisbursementCreateRequestData>({
    notes: '',
    merchant_id: '' as any,
    bank_account_id: '' as any,
    list_transaction_id: []
  });
  const [list_transaction, setListTransaction] = useState<Transaction[]>([]);
  const [list_merchant, setListMerchant] = useState<Merchant[]>([]);
  const [list_bank_account, setListBankAccount] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  async function init() {
    setLoading(true);
    try {
      setListMerchant((await axios.get('/merchant', {
        params: {
          limit: Number.MAX_SAFE_INTEGER
        }
      })).data.data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function refreshTransaction() {
    setLoading(true);
    try {
      setListTransaction((await axios.get('/transaction', {
        params: {
          limit: Number.MAX_SAFE_INTEGER,
          merchant_id: data.merchant_id,
          success: true,
          reconciled: true,
          settled: false
        }
      })).data.data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function createDisbursement() {
    setLoading(true);
    try {
      await axios.post(`/disbursement`, data);
      window.location.href = '/main/settlement';
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    init();
  }, []);

  useEffect(() => {
    if (!data.merchant_id) {
      return;
    }
    refreshTransaction();
  }, [data.merchant_id]);

  useEffect(() => {
    const selected_merchant = list_merchant.find((m: Merchant) => m.id === data.merchant_id);
    setListBankAccount(selected_merchant?.list_bank_account ?? []);
  }, [list_transaction]);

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
            Create Settlement
          </Text>
        </Flex>
        <Flex
          direction={'column'} 
          bg={'#FFF'}
          p={'24px 24px'}
          gap={'8px'}
          borderRadius={12}>
          <XForm gap={'8px'} forms={[{
            label: 'Merchant',
            key: 'type',
            placeholder: 'Merchant',
            type: 'dropdown',
            options: list_merchant.map((role: Merchant) => ({
              label: role.name,
              value: role.id
            })),
            value: data.merchant_id,
            onChange(merchant_id: number) {
              setData({
                ...data,
                merchant_id
              });
            }
          }, {
            label: 'Bank Account',
            key: 'type',
            placeholder: 'Bank Account',
            type: 'dropdown',
            options: list_bank_account.map((role: BankAccount) => ({
              label: `${role.bank_name} ${role.bank_branch} - ${role.bank_account_name} ${role.bank_account_number} - ${moment(role.created_at).format('DD/MM/YYYY')}`,
              value: role.id
            })),
            value: data.bank_account_id,
            onChange(bank_account_id: number) {
              setData({
                ...data,
                bank_account_id
              });
            }
          }, {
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
              label: `${p.id} - ${p.merchant.name} - ${currencyFormatter.format(p.amount)}`,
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
              onClick={createDisbursement}>
              Simpan
            </AButton>
          </Flex>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
