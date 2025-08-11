import { Back } from '@/components/back/Back';
import { EditWithdrawService } from '@/components/merchant-forms-and-tabs/withdraw-service/EditWithdrawService';
import { FeeSuccessModal } from '@/components/modal/kind/FeeSuccessModal';
import { FeeYesNoModal } from '@/components/modal/kind/FeeYesNoModal';
import { ModalInfo, OnModalReady } from '@/components/modal/ModalInfo';
import { PageStep } from '@/components/page-step/PageStep';
import { TemplateAuth } from '@/template-auth';
import { Flex } from '@chakra-ui/react';
import axios from 'axios';
import { AssignPaymentMethod } from 'data-design/src/entity/AssignPaymentMethod.entity';
import { FeeType } from 'data-design/src/entity/fee-type.enum';
import { PaymentResourceDisbursement } from 'data-design/src/entity/PaymentResourceDisbursement.entity';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../../cookies.util';
import { PaymentResourceDuplicateModal } from '@/components/modal/kind/PaymentResourceDuplicateModal';

export const getServerSideProps = generateGetServerSideProps('merchant-verified');

export interface WithdrawServiceRequest {
  merchant_id?: number
  list_pra_disburs: WithdrawServiceItemRequest[]
}

export interface WithdrawServiceItemRequest {
  assign_payment_method_id: number
  channel_id: number
  fee: number
  additional_fee: number
  base_system_fee: number
  base_system_fee_type: FeeType
  base_fee: number
  base_fee_type: FeeType
  aggregator_fee: number
  aggregator_additional_fee: number
  third_party_fee: number
  third_party_additional_fee: number
  company_fee: number
  company_additional_fee: number
  team_fee: number
  team_additional_fee: number
  partner_fee: number
  partner_additional_fee: number
}

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState<boolean>(false);
  const [loading_submit, setLoadingSubmit] = useState<boolean>(false);
  const [modal, setModal] = useState<OnModalReady>();
  const [modal_success, setModalSuccess] = useState<OnModalReady>();
  const [modal_duplicate_channel, setModalDuplicateChannel] = useState<OnModalReady>();
  const [dataDuplicate, setDataDuplicate] = useState<AssignPaymentMethod[]>([])
  const initialized = useRef(false)
  const [loadingMore, setLoadingMore] = useState<boolean>(false);

  const [list_req_item, setListReqItem] = useState<WithdrawServiceItemRequest[]>([]);

  function onSelected(transferItem: WithdrawServiceItemRequest, selected: boolean) {
    setListReqItem(prevListReqItem => {
      if (selected) {
        // Add or update the transfer item in the list
        return [...prevListReqItem.filter(psir => psir.assign_payment_method_id !== transferItem.assign_payment_method_id), transferItem];
      } else {
        // Remove the transfer item from the list
        return prevListReqItem.filter(psir => psir.assign_payment_method_id !== transferItem.assign_payment_method_id);
      }
    });
  }

  async function submit() {
    const channelIds = list_req_item.map(item => item.channel_id);
    const duplicateChannelIds = channelIds.filter((channelId, index) => channelIds.indexOf(channelId) !== index);
    if (duplicateChannelIds.length > 0) {
      onSubmitConfirm()
    } else {
      modal?.open()
    }
  }

  async function onSubmitConfirm() {
    setLoadingSubmit(true);
    try {
      const body: WithdrawServiceRequest = {
        merchant_id: Number(id),
        list_pra_disburs: list_req_item
      };
      await axios.post('/payment-resources-withdraw', body);
      modal_success?.open();
    } catch (err: any) {
      modal?.close()
      if (err.response.data.code === 'DUPLICATE_DATA') {
        modal_duplicate_channel?.open();
        setDataDuplicate(err.response.data.data)
        console.log(err.response.data.message.toString());
      } else {
        alert(err.response.data.toString());
      }
    } finally {
      setLoadingSubmit(false);
    }
  }

  async function onSubmitConfirmDuplicate(remove_id: number[]) {
    setLoadingSubmit(true);
    const updatedListReqItem = list_req_item.filter(item => !remove_id.includes(item.assign_payment_method_id));
    try {
      const body: WithdrawServiceRequest = {
        merchant_id: Number(id),
        list_pra_disburs: updatedListReqItem
      };
      await axios.post('/payment-resources-withdraw', body);
      modal_duplicate_channel?.close();
      modal_success?.open();
    } catch (err: any) {
      modal_duplicate_channel?.close();
      modal?.close()
      alert(err.response.data.toString());
    } finally {
      setLoadingSubmit(false);
    }
  }

  async function init() {
    setLoading(true);
    try {
      const response = await axios.get(`/get-pra-withdraw-merchant/${id}`);
      setListReqItem((response.data ?? []).map((pra_topup: PaymentResourceDisbursement) => ({
        assign_payment_method_id: pra_topup.assign_payment_method.id,
        channel_id: pra_topup.assign_payment_method.channel.id,
        fee: pra_topup.fee,
        additional_fee: pra_topup.aditional_fee,
        base_system_fee: pra_topup.base_system_fee,
        base_system_fee_type: pra_topup.base_system_fee_type,
        base_fee: pra_topup.base_fee,
        base_fee_type: pra_topup.base_fee_type,
        aggregator_fee: pra_topup.aggregator_fee,
        aggregator_additional_fee: pra_topup.aggregator_additional_fee,
        third_party_fee: pra_topup.third_party_fee,
        third_party_additional_fee: pra_topup.third_party_additional_fee,
        company_fee: pra_topup.company_fee,
        company_additional_fee: pra_topup.company_additional_fee,
        team_fee: pra_topup.team_fee,
        team_additional_fee: pra_topup.team_additional_fee,
        partner_fee: pra_topup.partner_fee,
        partner_additional_fee: pra_topup.partner_additional_fee,
      })))
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true
      init()
    }
  }, []);

  return (
    <TemplateAuth
      bgHeight={280}
      admin={props.admin}>
      <Flex
        direction={'column'}
        gap={'20px'}>
        <PageStep
          items={[{
            label: 'Merchant',
            href: '#'
          }, {
            label: 'Verified Merchant',
            href: `/main/merchant-production`
          }, {
            label: 'Detail',
            href: `/main/merchant-production/${id}`
          }, {
            label: 'Setup Withdraw Service'
          }]} />
        <Back />
        <Flex
          direction={'column'}
          bg={'#FFF'}
          gap={'16px'}>
          <EditWithdrawService
            onSubmit={submit}
            loading_submit={loading_submit}
            data_pra_withdraw={list_req_item}
            selectedIds={list_req_item.map(x => x.assign_payment_method_id)}
            onSelected={onSelected}
            loading={loading}  
            merchant_base_url={props.merchant_base_url}
            loadingMore={loadingMore}
            setLoadingMore={setLoadingMore}
          />
        </Flex>
      </Flex>

      <ModalInfo
        withoutClose
        mdWidth={450}
        setOnModalReady={setModal}
        title={''}
      >
        <FeeYesNoModal
          loading={loading_submit}
          onCancel={() => modal?.close()}
          onConfirm={onSubmitConfirm} />
      </ModalInfo>

      <ModalInfo
        withoutClose
        mdWidth={450}
        setOnModalReady={setModalSuccess}
        title={''}>
        <FeeSuccessModal
          onOK={() => {
            modal_success?.close();
            modal?.close();
            window.location.href = `/main/merchant-production/${id}`
          }} />
      </ModalInfo>
      <ModalInfo
        mdWidth={'769px'}
        setOnModalReady={setModalDuplicateChannel}
        title={''}
      >
        <PaymentResourceDuplicateModal
          data={dataDuplicate}
          merchant_base_url={props.merchant_base_url}
          disabled_logo={true}
          loading={loading_submit}
          onCancel={() => modal_duplicate_channel?.close()}
          onConfirm={onSubmitConfirmDuplicate}
        />
      </ModalInfo>
    </TemplateAuth>
  );
}
