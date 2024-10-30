import { Back } from '@/components/back/Back';
import { MerchantBadge } from '@/components/merchant-badge/MerchantBadge';
import { TabPaymentServicesApproval } from '@/components/merchant-forms-and-tabs/payment-services/TabPaymentServicesApproval';
import { OnModalReady } from '@/components/modal/ModalInfo';
import { PageStep } from '@/components/page-step/PageStep';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TabGeneral } from '@/components/tab-general/TabGeneral';
import { TabBankAccount } from '@/components/upgrade-account-forms-and-tabs/bank-account/TabBankAccount';
import { TabBasicInformation } from '@/components/upgrade-account-forms-and-tabs/basic-information/TabBasicInformation';
import { TabBusinessDetail } from '@/components/upgrade-account-forms-and-tabs/business-detail/TabBusinessDetail';
import { TabDocuments } from '@/components/upgrade-account-forms-and-tabs/documents/TabDocuments';
import { TemplateAuth } from '@/template-auth';
import { Flex } from '@chakra-ui/react';
import axios from 'axios';
import {
  Merchant,
  MerchantPaymentMethodStatus,
  MerchantStatus,
} from 'data-design/src/entity/Merchant.entity';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../cookies.util';
import { TabBusinessPIC } from '@/components/upgrade-account-forms-and-tabs/business-owner/TabBusinessPIC';

export const getServerSideProps = generateGetServerSideProps('Merchant Basic');

enum MerchantTabType {
  BASIC_INFORMATION = 'BASIC_INFORMATION',
  PIC_DATA = 'PIC_DATA',
  DOCUMENTS = 'DOCUMENTS',
  BANK_ACCOUNT = 'BANK_ACCOUNT',
  PAYMENT_SERVICE = 'PAYMENT_SERVICE',
}

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const [merchant, setMerchant] = useState<Merchant>();
  const [loading, setLoading] = useState<boolean>(false);
  const [loading_confirm, setLoadingConfirm] = useState<boolean>(false);
  const [active_tab, setActiveTab] = useState<MerchantTabType>(
    MerchantTabType.BASIC_INFORMATION,
  );
  const [modal_approve, setModalApprove] = useState<OnModalReady>();
  const [modal_decline, setModalDecline] = useState<OnModalReady>();

  async function init() {
    setLoading(true);
    try {
      setMerchant((await axios.get(`/merchant/${id}`)).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function confirm(approve: boolean = true) {
    setLoadingConfirm(true);
    try {
      await axios.post(`/merchant/${id}/${approve ? 'approve' : 'decline'}`);
      modal_approve?.close();
      modal_decline?.close();
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoadingConfirm(false);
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
              label: 'Merchant',
              href: '#',
            },
            {
              label: 'Merchant Basic',
              href: `/main/merchant-sandbox/${id}`,
            },
            {
              label: 'Detail',
            },
          ]}
        />
        <Back />
        <MerchantBadge merchant={merchant} />
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <TabGeneral
              active={active_tab}
              onChange={setActiveTab}
              tabs={
                merchant?.business_type === 'LEGAL_ENTITY'
                  ? [
                      {
                        label: 'Basic Information',
                        key: MerchantTabType.BASIC_INFORMATION,
                      },
                      {
                        label: 'PIC Data',
                        key: MerchantTabType.PIC_DATA,
                      },
                      {
                        label: 'Documents',
                        key: MerchantTabType.DOCUMENTS,
                      },
                      {
                        label: 'Bank Account',
                        key: MerchantTabType.BANK_ACCOUNT,
                      },
                      ...(merchant?.status === MerchantStatus.VERIFIED
                        ? [
                            {
                              label: 'Payment Service',
                              key: MerchantTabType.PAYMENT_SERVICE,
                            },
                          ]
                        : []),
                    ]
                  : [
                      {
                        label: 'Basic Information',
                        key: MerchantTabType.BASIC_INFORMATION,
                      },
                      {
                        label: 'Documents',
                        key: MerchantTabType.DOCUMENTS,
                      },
                      {
                        label: 'Bank Account',
                        key: MerchantTabType.BANK_ACCOUNT,
                      },
                      ...(merchant?.status === MerchantStatus.VERIFIED
                        ? [
                            {
                              label: 'Payment Service',
                              key: MerchantTabType.PAYMENT_SERVICE,
                            },
                          ]
                        : []),
                    ]
              }
            />
            {active_tab === MerchantTabType.BASIC_INFORMATION && (
              <TabBasicInformation merchant={merchant} />
            )}
            {active_tab === MerchantTabType.PIC_DATA && (
              <TabBusinessPIC merchant={merchant} />
            )}
            {active_tab === MerchantTabType.DOCUMENTS && (
              <TabDocuments merchant={merchant} />
            )}
            {active_tab === MerchantTabType.BANK_ACCOUNT && (
              <TabBankAccount merchant={merchant} />
            )}
            {active_tab === MerchantTabType.PAYMENT_SERVICE && (
              <TabPaymentServicesApproval
                onRefresh={init}
                merchant={merchant}
                merchant_base_url={props.merchant_base_url}
              />
            )}
            <br />
          </Flex>
        </ShadowContainer>
      </Flex>
    </TemplateAuth>
  );
}
