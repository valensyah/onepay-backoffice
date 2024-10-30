import { Back } from '@/components/back/Back';
import { PageStep } from '@/components/page-step/PageStep';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { Flex } from '@chakra-ui/react';
import axios from 'axios';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../../cookies.util';
import { useToast, Text } from '@chakra-ui/react';
import { TopupTransaction } from 'data-design/src/entity/TopupTransaction.entity';
import { currencyFormatter } from '@/components/input-number';
import moment from 'moment';
import { TemplateAuth } from '@/template-auth';
import { XForm } from '@/components/form/XForm';

export const getServerSideProps =
  generateGetServerSideProps('transaction-detail');

export default function (props: any) {
  const router = useRouter();
  const { id } = router.query;
  const toast = useToast();
  const [isGetData, setGetData] = useState<boolean>(false);
  const [top_up_transaction, setTopUpTransaction] =
    useState<TopupTransaction>();

  async function init() {
    try {
      setTopUpTransaction((await axios.get(`/top-up/${id}`)).data);
      console.log(id);
      console.log(top_up_transaction);
    } catch (err: any) {
      toast({
        description: err.toString(),
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top',
      });
    } finally {
      setGetData(true);
    }
  }

  useEffect(() => {
    init();
  }, []);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Topup',
              href: 'main/saldo/topup',
            },
            {
              label: 'Detail',
            },
          ]}
        />
        <Back />
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'30px'}>
            <Flex p={'8px 24px'} direction={'column'} gap={'6px'}>
              <Text fontWeight={600}>Payment Detail</Text>
              <XForm
                type={'spec1'}
                gap={0}
                forms={[
                  {
                    label: 'Partner Reff',
                    key: '',
                    prefix: ':',
                    type: 'constant',
                    value: String(top_up_transaction?.partner_reff),
                  },
                  {
                    label: 'Payment Gateway',
                    key: '',
                    prefix: ':',
                    type: 'badge',
                    value: String(
                      top_up_transaction?.pg_name || top_up_transaction?.pra_topup?.assign_payment_method?.pg?.name,
                    ),
                    placeholder: 'Reference',
                  },
                  {
                    label: 'PG Code',
                    key: '',
                    prefix: ':',
                    type: 'constant',
                    value: String(
                      top_up_transaction?.pra_topup?.assign_payment_method?.pg.pg_code || '-',
                    ),
                    placeholder: 'Reference',
                  },
                  {
                    label: 'Virtual Account Number',
                    key: '',
                    prefix: ':',
                    type: 'constant',
                    value: String(top_up_transaction?.virtual_account),
                  },
                ]}
              />
              <Text fontWeight={600}>Transaction Detail</Text>
              <XForm
                type={'spec1'}
                gap={0}
                forms={[
                  {
                    label: 'Transaction Date ',
                    key: '',
                    prefix: ':',
                    type: 'constant',
                    value: moment(
                      String(top_up_transaction?.created_at),
                    ).format('YYYY-MM-DD HH:mm:ss'),
                    placeholder: 'Reference',
                  },
                  {
                    label: 'Amount (IDR)',
                    key: '',
                    prefix: ':',
                    type: 'constant',
                    value: Number(top_up_transaction?.amount).toString(),
                    placeholder: 'Reference',
                  },
                  {
                    label: 'Fee (IDR)',
                    key: '',
                    prefix: ':',
                    type: 'constant',
                    value: Number(
                      top_up_transaction?.fee_final,
                    ).toString(),
                  },
                  {
                    label: 'Aditional Fee (IDR)',
                    key: '',
                    prefix: ':',
                    type: 'constant',
                    value: Number(
                      top_up_transaction?.aditional_fee_final,
                    ).toString(),
                  },
                  {
                    label: 'Fee Final (IDR)',
                    key: '',
                    prefix: ':',
                    type: 'constant',
                    value: (
                      Number(top_up_transaction?.aditional_fee_final) +
                      Number(top_up_transaction?.fee_final)
                    ).toString(),
                  },
                  {
                    label: 'Status',
                    key: '',
                    prefix: ':',
                    type: 'badge',
                    color:
                      top_up_transaction?.status === 'SUCCESS'
                        ? 'green'
                        : 'red',
                    value: String(top_up_transaction?.status),
                    placeholder: 'Reference',
                  },
                ]}
              />
              <Text fontWeight={600}>Customer Detail</Text>
              <XForm
                type={'spec1'}
                gap={0}
                forms={[
                  {
                    label: 'Merchant',
                    key: '',
                    prefix: ':',
                    type: 'constant',
                    value: String(top_up_transaction?.merchant.name),
                    placeholder: 'Reference',
                  },
                  {
                    label: 'Customer Name',
                    key: '',
                    prefix: ':',
                    type: 'constant',
                    value: top_up_transaction?.customer_name ? String(top_up_transaction?.customer_name) : '-',
                    placeholder: 'Reference',
                  },
                  {
                    label: 'Payment Type',
                    key: '',
                    prefix: ':',
                    type: 'constant',
                    value: top_up_transaction?.pra_topup?.assign_payment_method?.channel.name ? String(top_up_transaction?.pra_topup?.assign_payment_method?.channel.name) : '-',
                    placeholder: 'Reference',
                  },
                  {
                    label: 'Account Number',
                    key: '',
                    prefix: ':',
                    type: 'constant',
                    value: String(top_up_transaction?.virtual_account),
                    placeholder: 'Reference',
                  }
                ]}
              />
            </Flex>
          </Flex>
        </ShadowContainer>
      </Flex>
    </TemplateAuth>
  );
}
