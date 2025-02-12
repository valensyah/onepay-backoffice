import { Back } from '@/components/back/Back';
import { PageStep } from '@/components/page-step/PageStep';
import { TabProfitMerchantSendMoney } from '@/components/profit/profit-merchant/TabProfitMerchantSendMoney';
import { TabProfitMerchantTopup } from '@/components/profit/profit-merchant/TabProfitMerchantTopup';
import { TabProfitMerchantTransaction } from '@/components/profit/profit-merchant/TabProfitMerchantTransaction';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TabGeneral } from '@/components/tab-general/TabGeneral';
import { TemplateAuth } from '@/template-auth';
import { Flex } from '@chakra-ui/react';
import { generateGetServerSideProps, WithAdminPageProps } from 'cookies.util';
import { useState } from 'react';

export const getServerSideProps = generateGetServerSideProps('Detail Profit Merchant');

enum MerchantTabType {
  TRANSACTION = 'TRANSACTION',
  TOP_UP = 'TOP_UP',
  SEND_MONEY = 'SEND_MONEY',
}

export default function (props: WithAdminPageProps) {
  const [active_tab, setActiveTab] = useState<MerchantTabType>(MerchantTabType.TRANSACTION);
  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex
        direction={'column'}
        gap={'20px'}>
        <PageStep
          items={[{
            label: 'Profit',
            href: '#'
          }, {
            label: 'Merchant Profit',
            href: `/main/profit/merchant`
          }, {
            label: 'Detail'
          }]}/>
        <Back/>
        <ShadowContainer
          p={0}>
          <Flex
            direction={'column'}
            w={'100%'}
            gap={'12px'}>
            <Flex
              direction={'column'}
              w={'100%'}
              gap={'12px'}>
              <TabGeneral
                active={active_tab}
                onChange={setActiveTab}
                tabs={ [
                  {
                    label: 'Transaction',
                    key: MerchantTabType.TRANSACTION
                  }, {
                    label: 'Top Up',
                    key: MerchantTabType.TOP_UP
                  }, {
                    label: 'Send Money',
                    key: MerchantTabType.SEND_MONEY
                  }
                ]}/>

              {
                active_tab === MerchantTabType.TRANSACTION && <TabProfitMerchantTransaction/>
              }
              {
                active_tab === MerchantTabType.TOP_UP && <TabProfitMerchantTopup/>
              }
              {
                active_tab === MerchantTabType.SEND_MONEY && <TabProfitMerchantSendMoney/>
              }
              <br/>
            </Flex>
          </Flex>
        </ShadowContainer>
      </Flex>
    </TemplateAuth>
  );
}
