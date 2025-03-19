import { OnModalReady } from '@/components/modal/ModalInfo';
import { PageStep } from '@/components/page-step/PageStep';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TabGeneral } from '@/components/tab-general/TabGeneral';
import { TemplateAuth } from '@/template-auth';
import { Flex, Spinner, Text, useToast } from '@chakra-ui/react';
import axios from 'axios';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../cookies.util';
import { MerchantData } from '@/components/merchant-badge/interface';
import ActivitiesLog from '../activities-log';

export const getServerSideProps = generateGetServerSideProps(
  'merchant-production',
);

enum ActivitesTabType {
    ACTIVITIES_USER = 'ACTIVITIES_USER',
    ACTIVITIES_CORE = 'ACTIVITIES_CORE',
}

export default function MerchantActivities(props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const [merchant, setMerchant] = useState<MerchantData>();
  const [loading, setLoading] = useState<boolean>(false);
  const [topup_bank, setTopupBank] = useState<any>();
  const [loading_top_up, setLoadingTopUp] = useState<boolean>(false);
  const [loading_confirm, setLoadingConfirm] = useState<boolean>(false);
  const [active_tab, setActiveTab] = useState<ActivitesTabType>(
    ActivitesTabType.ACTIVITIES_USER,
  );
  const [modal_approve, setModalApprove] = useState<OnModalReady>();
  const [modal_decline, setModalDecline] = useState<OnModalReady>();
  const toast = useToast();

  async function init() {
    setLoading(true);
    try {
      setMerchant((await axios.get(`/merchant/${id}`)).data);
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.response.data.toString(),
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    init();
  }, []);

  return (
    <TemplateAuth admin={props.admin}>
      {loading && (
        <Flex
          position={'absolute'}
          height={'75vh'}
          width={'75vw'}
          zIndex={'1000'}
          bg={'transparent'}
          direction={'column'}
          justify={'center'}
          align={'center'}
        >
          <Spinner />
        </Flex>
      )}

      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Merchant',
              href: '#',
            },
            {
              label: 'Verified Merchant',
              href: `/main/merchant-production`,
            },
            {
              label: 'Detail',
            },
          ]}
        />
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <TabGeneral
              active={active_tab}
              onChange={setActiveTab}
              tabs={[
                {
                  label: 'Activities User',
                  key: ActivitesTabType.ACTIVITIES_USER,
                },
                {
                  label: 'Activities Core',
                  key: ActivitesTabType.ACTIVITIES_CORE,
                },
              ]}
            />

            {active_tab === ActivitesTabType.ACTIVITIES_USER && (
              <Flex direction={'column'} gap={'20px'} p={'12px'}>
                <Text fontSize={'1.9em'} fontWeight={900} color={'#555770'}>
                  Activities Log
                </Text>
                <ShadowContainer p={'12px'}>
                  <ActivitiesLog admin={props.admin} cookie={props.cookie} />
                </ShadowContainer>
              </Flex>
            )}
            
            {active_tab === ActivitesTabType.ACTIVITIES_CORE && (
              <Flex p={'12px'}>
                {/* Core activities content will go here */}
                <Text>Core activities data will be displayed here</Text>
              </Flex>  
            )}
            <br />
          </Flex>
        </ShadowContainer>
      </Flex>
    </TemplateAuth>
  );
}