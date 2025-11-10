import { Back } from '@/components/back/Back';
import { MerchantBadge } from '@/components/merchant-badge/MerchantBadge';
import { TabPaymentServices } from '@/components/merchant-forms-and-tabs/payment-services/TabPaymentServices';
import { TabPaymentServicesApproval } from '@/components/merchant-forms-and-tabs/payment-services/TabPaymentServicesApproval';
import { OnModalReady } from '@/components/modal/ModalInfo';
import { PageStep } from '@/components/page-step/PageStep';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TabGeneral } from '@/components/tab-general/TabGeneral';
import { TabBankAccount } from '@/components/upgrade-account-forms-and-tabs/bank-account/TabBankAccount';
import { TabBasicInformation } from '@/components/upgrade-account-forms-and-tabs/basic-information/TabBasicInformation';
import { TabDocuments } from '@/components/upgrade-account-forms-and-tabs/documents/TabDocuments';
import { TemplateAuth } from '@/template-auth';
import { Flex, Spinner, useToast } from '@chakra-ui/react';
import axios from 'axios';
import { FeeManagementLevel } from 'data-design/src/entity/Role.entity';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../cookies.util';
import { TabHistoryApproval } from '@/components/upgrade-account-forms-and-tabs/history/historyApproval';
import { MerchantData } from '@/components/merchant-badge/interface';
import { TabBusinessPIC } from '@/components/upgrade-account-forms-and-tabs/business-owner/TabBusinessPIC';
import { TabTransferService } from '@/components/merchant-forms-and-tabs/transfer-service/TabTransferService';
import { TabTopupService } from '@/components/merchant-forms-and-tabs/topup-service/TabTopupService';
import { TabTransactionService } from '@/components/merchant-forms-and-tabs/transaction-service/TabTransactionService';
import { TabTransferVaService } from '@/components/merchant-forms-and-tabs/transfer-va-service/TabTransferVaService';
import { TabWithdrawService } from '@/components/merchant-forms-and-tabs/withdraw-service/TabWithdrawService';
import { TabMidBiller } from '@/components/upgrade-account-forms-and-tabs/mid-biller/TabMidBiller';

export const getServerSideProps = generateGetServerSideProps(
  'merchant-verified',
);

enum MerchantTabType {
  BASIC_INFORMATION = 'BASIC_INFORMATION',
  PIC_DATA = 'PIC_DATA',
  DOCUMENTS = 'DOCUMENTS',
  BANK_ACCOUNT = 'BANK_ACCOUNT',
  PAYMENT_SERVICE = 'PAYMENT_SERVICE',
  HISTORY = 'HISTORY',
  TRANSACTION_SERVICE = 'TRANSACTION_SERVICE',
  TRANSFER_SERVICE = 'TRANSFER_SERVICE',
  TRANSFER_VA_SERVICE = 'TRANSFER_VA_SERVICE',
  TOPUP_SERVICE = 'TOPUP_SERVICE',
  WITHDRAW_SERVICE = 'WITHDRAW_SERVICE',
  MID_BILLER = 'MID_BILLER'
}

const BASIC_TABS = [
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
  {
    label: 'HISTORY',
    key: MerchantTabType.HISTORY,
  },
];

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const [merchant, setMerchant] = useState<MerchantData>();
  const [loading, setLoading] = useState<boolean>(false);
  const [topup_bank, setTopupBank] = useState<any>();
  const [loading_top_up, setLoadingTopUp] = useState<boolean>(false);
  const [loading_confirm, setLoadingConfirm] = useState<boolean>(false);
  const [active_tab, setActiveTab] = useState<MerchantTabType>(
    MerchantTabType.BASIC_INFORMATION,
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

  const availableBalance = async () => {
    try {
      const response = await axios.get('/finance/merchant-balance-transfer', {
        params: {
          merchant_id: id,
        },
      });
      setTopupBank(response.data);
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.response.data.toString(),
        position: 'top',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  useEffect(() => {
    init();
    availableBalance();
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
                        tooltip: !topup_bank
                          ? 'Please select dedicated Virtual Account First'
                          : undefined,
                      },
                      // {
                      //   label: 'Payment Service',
                      //   key: MerchantTabType.PAYMENT_SERVICE
                      // },
                      {
                        label: 'Transaction Service',
                        key: MerchantTabType.TRANSACTION_SERVICE,
                      },
                      {
                        label: 'Transfer Service',
                        key: MerchantTabType.TRANSFER_SERVICE,
                      },
                      // {
                      //   label: 'Transfer VA Service',
                      //   key: MerchantTabType.TRANSFER_VA_SERVICE,
                      // },
                      // {
                      //   label: 'Topup Service',
                      //   key: MerchantTabType.TOPUP_SERVICE,
                      // },
                      {
                        label: 'Withdraw Service',
                        key: MerchantTabType.WITHDRAW_SERVICE,
                      },
                      {
                        label: 'Approval History',
                        key: MerchantTabType.HISTORY,
                      },
                      {
                        label: 'Mid Biller',
                        key: MerchantTabType.MID_BILLER,
                      },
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
                        tooltip: !topup_bank
                          ? 'Please select dedicated Virtual Account First'
                          : undefined,
                      },
                      // {
                      //   label: 'Payment Service',
                      //   key: MerchantTabType.PAYMENT_SERVICE
                      // },
                      {
                        label: 'Transaction Service',
                        key: MerchantTabType.TRANSACTION_SERVICE,
                      },
                      {
                        label: 'Transfer Service',
                        key: MerchantTabType.TRANSFER_SERVICE,
                      },
                      // {
                      //   label: 'Transfer VA Service',
                      //   key: MerchantTabType.TRANSFER_VA_SERVICE,
                      // },
                      // {
                      //   label: 'Topup Service',
                      //   key: MerchantTabType.TOPUP_SERVICE,
                      // },
                      {
                        label: 'Withdraw Service',
                        key: MerchantTabType.WITHDRAW_SERVICE,
                      },
                      {
                        label: 'Approval History',
                        key: MerchantTabType.HISTORY,
                      },
                      {
                        label: 'Mid Biller',
                        key: MerchantTabType.MID_BILLER,
                      },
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
            {active_tab === MerchantTabType.PAYMENT_SERVICE &&
              props.admin.role.fee_management_level ===
                FeeManagementLevel.REQUEST && (
                <TabPaymentServices
                  onRefresh={init}
                  merchant={merchant}
                  merchant_base_url={props.merchant_base_url}
                />
              )}
            {active_tab === MerchantTabType.PAYMENT_SERVICE &&
              props.admin.role.fee_management_level ===
                FeeManagementLevel.APPROVE && (
                <TabPaymentServicesApproval
                  onRefresh={init}
                  merchant={merchant}
                  merchant_base_url={props.merchant_base_url}
                />
              )}
            {active_tab === MerchantTabType.TRANSACTION_SERVICE && (
              <TabTransactionService
                onRefresh={init}
                merchant={merchant}
                merchant_base_url={props.merchant_base_url}
              />
            )}
            {active_tab === MerchantTabType.TRANSFER_SERVICE && (
              <TabTransferService
                loading={loading}
                onRefresh={init}
                merchant={merchant}
                merchant_base_url={props.merchant_base_url}
              />
            )}
            {/* {active_tab === MerchantTabType.TRANSFER_VA_SERVICE && (
              <TabTransferVaService
                loading={loading}
                onRefresh={init}
                merchant={merchant}
                merchant_base_url={props.merchant_base_url}
              />
            )}
            {active_tab === MerchantTabType.TOPUP_SERVICE && (
              <TabTopupService
                loading={loading}
                onRefresh={init}
                merchant={merchant}
                merchant_base_url={props.merchant_base_url}
              />
            )} */}
            {active_tab === MerchantTabType.WITHDRAW_SERVICE && (
              <TabWithdrawService
                loading={loading}
                onRefresh={init}
                merchant={merchant}
                merchant_base_url={props.merchant_base_url}
              />
            )}
            {active_tab === MerchantTabType.HISTORY && (
              <TabHistoryApproval merchant={merchant} />
            )}
            {active_tab === MerchantTabType.MID_BILLER && (
              <TabMidBiller />
            )}
            <br />
          </Flex>
        </ShadowContainer>
      </Flex>
    </TemplateAuth>
  );
}
