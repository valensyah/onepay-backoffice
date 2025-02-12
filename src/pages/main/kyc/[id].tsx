import { Back } from '@/components/back/Back';
import { AButton } from '@/components/button/AButton';
import { DashboardCard } from '@/components/dashboard-card/DashboardCard';
import { XInputRangeDate } from '@/components/form/input/XInputRangeDate';
import { XInputText } from '@/components/form/input/XInputText';
import { XForm } from '@/components/form/XForm';
import { KYCApproveModal } from '@/components/modal/kind/KYCApproveModal';
import { KYCBlockModal } from '@/components/modal/kind/KYCBlockModal';
import { KYCDeclineModal } from '@/components/modal/kind/KYCDeclineModal';
import { ModalInfo, OnModalReady } from '@/components/modal/ModalInfo';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TabGeneral } from '@/components/tab-general/TabGeneral';
import { XTable } from '@/components/table/XTable';
import { TabBankAccount } from '@/components/upgrade-account-forms-and-tabs/bank-account/TabBankAccount';
import { FormAccountInformation } from '@/components/upgrade-account-forms-and-tabs/basic-information/FormAccountInformation';
import { TabBasicInformation } from '@/components/upgrade-account-forms-and-tabs/basic-information/TabBasicInformation';
import { TabBusinessDetail } from '@/components/upgrade-account-forms-and-tabs/business-detail/TabBusinessDetail';
import { TabBusinessPIC } from '@/components/upgrade-account-forms-and-tabs/business-owner/TabBusinessPIC';
import { TabDocuments } from '@/components/upgrade-account-forms-and-tabs/documents/TabDocuments';
import { TemplateAuth } from '@/template-auth';
import { IPagination } from '@/util';
import { Flex, Image, Link, Text } from '@chakra-ui/react';
import axios from 'axios';
import {
  Merchant,
  MerchantPaymentMethodStatus,
  MerchantStatus,
  MerchantType,
} from 'data-design/src/entity/Merchant.entity';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../cookies.util';
import { TabHistoryApproval } from '@/components/upgrade-account-forms-and-tabs/history/historyApproval';
import { ApprovalLevel } from 'data-design/src/entity/approval.enum';
import moment from 'moment';
export const getServerSideProps = generateGetServerSideProps('KYC Detail');

enum KYCTabType {
  BASIC_INFORMATION = 'BASIC_INFORMATION',
  BUSINESS_DETAIL = 'BUSINESS_DETAIL',
  BUSINESS_OWNER = 'BUSINESS_OWNER',
  DOCUMENTS = 'DOCUMENTS',
  BANK_ACCOUNT = 'BANK_ACCOUNT',
  HISTORY = 'HISTORY',
  PIC_DETAIL = 'PIC_DETAIL',
}

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const [merchant, setMerchant] = useState<Merchant>();
  const [loading, setLoading] = useState<boolean>(false);
  const [loading_confirm, setLoadingConfirm] = useState<boolean>(false);
  const [active_tab, setActiveTab] = useState<KYCTabType>(
    KYCTabType.BASIC_INFORMATION,
  );
  const [modal_approve, setModalApprove] = useState<OnModalReady>();
  const [modal_decline, setModalDecline] = useState<OnModalReady>();
  const [reason, setReason] = useState<string>('[]');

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
      if (approve) {
        await axios.post(`/merchant/${id}/approve`);
      } else {
        await axios.post(`/merchant/${id}/decline`, { reason: reason });
      }
      modal_approve?.close();
      modal_decline?.close();
      init();
      window.location.href = '/main/kyc';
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
    <TemplateAuth bgHeight={280} admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'KYC',
              href: '/main/kyc',
            },
            {
              label: 'Detail',
            },
          ]}
        />
        <Back />
        <Flex
          gap={'32px'}
          p={'24px 32px'}
          bg={'#FFF'}
          borderRadius={9}
          align={'center'}
          justify={'space-between'}
        >
          <Flex gap={'32px'}>
            <Flex direction={'column'} align={'center'} gap={'8px'}>
              <Image
                src={merchant?.logo}
                w={'72px'}
                h={'72px'}
                fallbackSrc="/default_merchant_logo.png"
                objectFit={'contain'}
                borderRadius={999}
              />
              <Text
                fontWeight={700}
                textAlign={'center'}
                mx={'20px'}
                my={'8px'}
              >
                {merchant?.merchant_legal_entity_detail[0]?.business_name ??
                  merchant?.merchant_personal_detail[0]?.business_name}
              </Text>
            </Flex>
            <Flex direction={'column'} fontSize={'.9em'} gap={'16px'}>
              <Flex
                gap={'24px'}
                w={
                  !(
                    merchant?.status === MerchantStatus.DECLINED_IT ||
                    merchant?.status ===
                      MerchantStatus.DECLINED_MERCHANT_OPERATION ||
                    merchant?.status === MerchantStatus.DECLINED_RISK_APU_PPT
                  )
                    ? 450
                    : 650
                }
              >
                <Flex direction={'column'} flex={1}>
                  <Text color={'#A6A0A0'}>MID</Text>
                  <Text fontWeight={600}>#{merchant?.id}</Text>
                </Flex>
                <Flex direction={'column'} flex={1}>
                  <Text color={'#A6A0A0'}>Email</Text>
                  <Text fontWeight={600}>{merchant?.email}</Text>
                </Flex>
                <Flex
                  direction={'column'}
                  flex={1}
                  hidden={
                    !(
                      merchant?.status === MerchantStatus.DECLINED_IT ||
                      merchant?.status ===
                        MerchantStatus.DECLINED_MERCHANT_OPERATION ||
                      merchant?.status === MerchantStatus.DECLINED_RISK_APU_PPT
                    )
                  }
                >
                  <Text color={'#A6A0A0'}>Declined Date</Text>
                  <Text fontWeight={600}>
                    {merchant?.list_approval
                      .filter(
                        (x) =>
                          x.level === 'DECLINED_MERCHANT_OPERATION' ||
                          x.level === 'DECLINED_APU_PPT' ||
                          x.level === 'DECLINED_IT_TECH_SUPPORT',
                      )
                      .pop()
                      ?.created_at.toString()}
                  </Text>
                </Flex>
              </Flex>
              <Flex
                gap={'24px'}
                w={
                  !(
                    merchant?.status === MerchantStatus.DECLINED_IT ||
                    merchant?.status ===
                      MerchantStatus.DECLINED_MERCHANT_OPERATION ||
                    merchant?.status === MerchantStatus.DECLINED_RISK_APU_PPT
                  )
                    ? 450
                    : 650
                }
              >
                <Flex direction={'column'} flex={1}>
                  <Text color={'#A6A0A0'}>Type</Text>
                  <Text fontWeight={600}>{merchant?.business_type}</Text>
                </Flex>
                <Flex direction={'column'} flex={1}>
                  <Text color={'#A6A0A0'}>Submit Date</Text>
                  <Text fontWeight={600}>
                    {merchant?.list_approval
                      .filter((x) => x.level === 'SUBMIT')
                      .map((x) =>
                        moment(x.created_at).format('YYYY-MM-DD HH:mm:ss'),
                      )
                      .pop()}
                  </Text>
                </Flex>
                <Flex
                  direction={'column'}
                  flex={1}
                  hidden={
                    !(
                      merchant?.status === MerchantStatus.DECLINED_IT ||
                      merchant?.status ===
                        MerchantStatus.DECLINED_MERCHANT_OPERATION ||
                      merchant?.status === MerchantStatus.DECLINED_RISK_APU_PPT
                    )
                  }
                >
                  <Text color={'#A6A0A0'}>Status</Text>
                  <Text
                    fontWeight={600}
                    color={'#AB1400'}
                    backgroundColor={'#FFF2F1'}
                    borderRadius={'4px'}
                    p={2}
                    width={'min-content'}
                  >
                    {merchant?.status === MerchantStatus.DECLINED_IT &&
                      'Declined'}
                    {merchant?.status ===
                      MerchantStatus.DECLINED_MERCHANT_OPERATION && 'Declined'}
                    {merchant?.status ===
                      MerchantStatus.DECLINED_RISK_APU_PPT && 'Declined'}
                  </Text>
                </Flex>
              </Flex>
            </Flex>
          </Flex>
          <Flex
            gap={'8px'}
            // hidden={!(merchant?.status === MerchantStatus.ON_RISK_APU_PPT || merchant?.status === MerchantStatus.ON_MERCHANT_OPERATION || merchant?.status === MerchantStatus.ON_IT)}
            hidden={
              !props.admin.role.approval_level?.includes(
                (() => {
                  switch (merchant?.status) {
                    case MerchantStatus.ON_RISK_APU_PPT:
                      return ApprovalLevel.APU_PPT as string;
                      break;
                    case MerchantStatus.ON_MERCHANT_OPERATION:
                      return ApprovalLevel.MERCHANT_OPS as string;
                      break;
                    case MerchantStatus.ON_IT:
                      return ApprovalLevel.IT_TECH_SUPPORT as string;
                      break;
                    default:
                      return 'declined';
                      break;
                  }
                })(),
              )
            }
          >
            <ModalInfo
              withoutClose
              mdWidth={450}
              setOnModalReady={setModalDecline}
              trigger={
                <AButton
                  bg={'#FFF !important'}
                  borderWidth={'1px'}
                  borderColor={'#7E8587'}
                  color={'#7E8587'}
                >
                  Decline
                </AButton>
              }
              title={''}
            >
              <KYCDeclineModal
                loading={loading_confirm}
                merchant={merchant}
                onConfirm={() => confirm(false)}
                onCancel={() => modal_decline?.close()}
                onChange={(value) => setReason(value)}
                reason={reason}
              />
            </ModalInfo>
            <ModalInfo
              withoutClose
              mdWidth={450}
              setOnModalReady={setModalApprove}
              trigger={
                <AButton bg={'#E70000 !important'} color={'#FFF'}>
                  Verify
                </AButton>
              }
              title={''}
            >
              <KYCApproveModal
                loading={loading_confirm}
                merchant={merchant}
                onConfirm={() => confirm(true)}
                onCancel={() => modal_approve?.close()}
              />
            </ModalInfo>
          </Flex>
        </Flex>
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
                        key: KYCTabType.BASIC_INFORMATION,
                      },
                      {
                        label: 'PIC Detail',
                        key: KYCTabType.PIC_DETAIL,
                      },
                      {
                        label: 'Documents',
                        key: KYCTabType.DOCUMENTS,
                      },
                      {
                        label: 'Bank Account',
                        key: KYCTabType.BANK_ACCOUNT,
                      },
                      ...(merchant?.status === MerchantStatus.VERIFIED
                        ? [
                            {
                              label: 'Approval History',
                              key: KYCTabType.HISTORY,
                            },
                          ]
                        : []),
                    ]
                  : [
                      {
                        label: 'Basic Information',
                        key: KYCTabType.BASIC_INFORMATION,
                      },
                      {
                        label: 'Documents',
                        key: KYCTabType.DOCUMENTS,
                      },
                      {
                        label: 'Bank Account',
                        key: KYCTabType.BANK_ACCOUNT,
                      },
                      ...(merchant?.status === MerchantStatus.VERIFIED
                        ? [
                            {
                              label: 'Approval History',
                              key: KYCTabType.HISTORY,
                            },
                          ]
                        : []),
                    ]
              }
            />
            {active_tab === KYCTabType.BASIC_INFORMATION && (
              <TabBasicInformation merchant={merchant} />
            )}
            {active_tab === KYCTabType.PIC_DETAIL && (
              <TabBusinessPIC merchant={merchant} />
            )}
            {active_tab === KYCTabType.DOCUMENTS && (
              <TabDocuments merchant={merchant} />
            )}
            {active_tab === KYCTabType.BANK_ACCOUNT && (
              <TabBankAccount merchant={merchant} />
            )}
            {active_tab === KYCTabType.HISTORY && (
              <TabHistoryApproval merchant={merchant} />
            )}
            <br />
          </Flex>
        </ShadowContainer>
      </Flex>
    </TemplateAuth>
  );
}
