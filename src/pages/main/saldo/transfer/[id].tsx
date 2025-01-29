import { Back } from '@/components/back/Back';
import { PageStep } from '@/components/page-step/PageStep';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { Flex } from '@chakra-ui/react';
import axios from 'axios';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
} from '../../../../../cookies.util';
import { useToast, Text } from '@chakra-ui/react';
import moment from 'moment';
import { TemplateAuth } from '@/template-auth';
import { XForm } from '@/components/form/XForm';
import { SendMoneyTransaction } from 'data-design/src/entity/SendMoneyTransaction.entity';
import { DetailTransfer } from '@/components/history-transfer-detail/DetailTransfer';

export const getServerSideProps = generateGetServerSideProps('transaction-detail');

export default function (props: any) {
  const router = useRouter();
  const { id } = router.query;
  const toast = useToast();
  const [isGetData, setGetData] = useState<boolean>(false);
  const [transfer_transaction, setTransferTransaction] =
    useState<SendMoneyTransaction>();

  async function init() {
    try {
      setTransferTransaction((await axios.get(`/send-money/${id}`)).data);
      console.log(id);
      console.log(transfer_transaction);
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
              label: 'Transfer',
              href: 'main/saldo/transfer',
            },
            {
              label: 'Detail',
            },
          ]}
        />
        <Back />
        <ShadowContainer p={0}>
          <DetailTransfer transfer_transaction={transfer_transaction} />
        </ShadowContainer>
      </Flex>
    </TemplateAuth>
  );
}
