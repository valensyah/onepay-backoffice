import { Back } from '@/components/back/Back';
import { PageStep } from '@/components/page-step/PageStep';
import {
  FormTransactionInformation
} from "@/components/upgrade-account-forms-and-tabs/transaction/TransactionInformation";
import { TemplateAuth } from '@/template-auth';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { Flex } from '@chakra-ui/react';
import axios from 'axios';
import { Transaction } from 'data-design/src/entity/Transaction.entity';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../../cookies.util';

export const getServerSideProps = generateGetServerSideProps('transaction-detail');


export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const [isGetData, setGetData] = useState<boolean>(false);
  const [transaction, setTransaction] = useState<Transaction>();

  async function init() {
    try {
      setTransaction((await axios.get(`/transaction/${id}`)).data);
      console.log(id)
      console.log(transaction);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setGetData(true);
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
        gap={'20px'}>
        <PageStep
          items={[{
            label: 'Transaction',
            href: '/main/transaction'
          }, {
            label: 'Detail'
          }]} />
        <Back />
        <ShadowContainer
          p={0}>
          <Flex direction={'column'}
            w={'100%'}
            gap={'30px'}>
            {
              isGetData === true && <FormTransactionInformation merchant_base_url={String(props.merchant_base_url)} transaction={transaction} />
            }
          </Flex>
        </ShadowContainer>
      </Flex>
    </TemplateAuth>
  );
}
