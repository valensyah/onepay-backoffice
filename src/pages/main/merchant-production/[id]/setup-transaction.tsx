import { Back } from '@/components/back/Back';
import { PageStep } from '@/components/page-step/PageStep';
import { TemplateAuth } from '@/template-auth';
import { Flex, Spinner } from '@chakra-ui/react';
import axios from 'axios';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../../cookies.util';
import _ from "lodash";
import { EditTransactionService } from '@/components/merchant-forms-and-tabs/transaction-service/EditTransactionService';
import { MerchantData } from '@/components/merchant-badge/interface';
import { FeeType } from 'data-design/src/entity/fee-type.enum';
import { ModalInfo, OnModalReady } from '@/components/modal/ModalInfo';
import { PaymentResourceAccess } from 'data-design/src/entity/PaymentResourceAccess.entity';
import { FeeYesNoModal } from '@/components/modal/kind/FeeYesNoModal';
import { FeeSuccessModal } from '@/components/modal/kind/FeeSuccessModal';
import { PaymentResourceDuplicateModal } from '@/components/modal/kind/PaymentResourceDuplicateModal';
import { AssignPaymentMethod, Type } from 'data-design/src/entity/AssignPaymentMethod.entity';

export const getServerSideProps = generateGetServerSideProps('merchant-production Setup Transaction Service');
export interface TransactionServiceRequest {
  merchant_id?: number
  list_pra: TransactionServiceItemRequest[]
}

export interface TransactionServiceItemRequest {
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
  const [merchant, setMerchant] = useState<MerchantData>();
  const [loading, setLoading] = useState<boolean>(false);
  const [loading_submit, setLoadingSubmit] = useState<boolean>(false);
  const [modal, setModal] = useState<OnModalReady>();
  const [modal_success, setModalSuccess] = useState<OnModalReady>();
  const [modal_duplicate_channel, setModalDuplicateChannel] = useState<OnModalReady>();
  const [dataDuplicate, setDataDuplicate] = useState<AssignPaymentMethod[]>([])

  const [list_req_item, setListReqItem] = useState<TransactionServiceItemRequest[]>((merchant?.list_payment_resources_access ?? []).map((pra: PaymentResourceAccess) => ({
    assign_payment_method_id: pra.assign_payment_method.id,
    channel_id: pra.assign_payment_method.channel.id,
    fee: pra.fee,
    additional_fee: pra.aditional_fee,
    base_system_fee: pra.base_system_fee,
    base_system_fee_type: pra.base_system_fee_type,
    base_fee: pra.base_fee,
    base_fee_type: pra.base_fee_type,
    aggregator_fee: pra.aggregator_fee,
    aggregator_additional_fee: pra.aggregator_additional_fee,
    third_party_fee: pra.third_party_fee,
    third_party_additional_fee: pra.third_party_additional_fee,
    company_fee: pra.company_fee,
    company_additional_fee: pra.company_additional_fee,
    team_fee: pra.team_fee,
    team_additional_fee: pra.team_additional_fee,
    partner_fee: pra.partner_fee,
    partner_additional_fee: pra.partner_additional_fee,
  })));

  // Loader state for InfiniteScroll fetchMoreData
  const [loadingMore, setLoadingMore] = useState<boolean>(false);

  function onSelected(transferItem: TransactionServiceItemRequest, selected: boolean) {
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
      const body: TransactionServiceRequest = {
        merchant_id: Number(id),
        list_pra: list_req_item
      };
      await axios.post('/payment-resources-access', body);
      init && init();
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
      const body: TransactionServiceRequest = {
        merchant_id: Number(id),
        list_pra: updatedListReqItem
      };
      await axios.post('/payment-resources-access', body);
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
      const response = await axios.get(`/merchant/${id}`);
      setMerchant(response.data);
      setListReqItem((response.data?.list_payment_resources_access ?? []).filter((pra: PaymentResourceAccess) => pra.assign_payment_method.type !== Type.WITHDRAW).map((pra: PaymentResourceAccess) => ({
        assign_payment_method_id: pra.assign_payment_method.id,
        channel_id: pra.assign_payment_method.channel.id,
        fee: pra.fee,
        additional_fee: pra.aditional_fee,
        base_system_fee: pra.base_system_fee,
        base_system_fee_type: pra.base_system_fee_type,
        base_fee: pra.base_fee,
        base_fee_type: pra.base_fee_type,
        aggregator_fee: pra.aggregator_fee,
        aggregator_additional_fee: pra.aggregator_additional_fee,
        third_party_fee: pra.third_party_fee,
        third_party_additional_fee: pra.third_party_additional_fee,
        company_fee: pra.company_fee,
        company_additional_fee: pra.company_additional_fee,
        team_fee: pra.team_fee,
        team_additional_fee: pra.team_additional_fee,
        partner_fee: pra.partner_fee,
        partner_additional_fee: pra.partner_additional_fee,
      })));

    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    init();
  }, []);

  // Wrapper for EditTransactionService to inject loader for InfiniteScroll
  function EditTransactionServiceWithLoader(propsEdit: any) {
    // ...existing code...
    // Ambil komponen EditTransactionService
    // Patch InfiniteScroll agar loader muncul di bawah saat loadingMore true
    // Karena EditTransactionService di luar file ini, gunakan children prop
    // atau patch di file aslinya jika ingin lebih optimal
    // Di sini, gunakan pendekatan wrapper
    return (
      <EditTransactionService
        {...propsEdit}
        // Patch children Accordion agar loader muncul di bawah
        renderInfiniteScrollLoader={loadingMore ? (
          <Flex position="absolute" left={0} right={0} bottom={0} justify="center" align="center" py={4} zIndex={10} pointerEvents="none">
            <Spinner boxSize="32px" color="blue.500" />
          </Flex>
        ) : null}
        onFetchMoreData={() => {
          setLoadingMore(true);
          if (propsEdit.fetchMoreData) {
            Promise.resolve(propsEdit.fetchMoreData()).finally(() => setLoadingMore(false));
          } else {
            setLoadingMore(false);
          }
        }}
      />
    );
  }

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
            label: 'Setup Transaction Service'
          }]} />
        <Back />
        <Flex
          direction={'column'}
          bg={'#FFF'}
          gap={'16px'}>
          {/* Wrapper agar loader muncul di bawah InfiniteScroll */}
          <EditTransactionService
            onSubmit={submit}
            merchant={merchant}
            selectedIds={list_req_item.map(x => x.assign_payment_method_id)}
            onSelected={onSelected}
            loading={loading}
            loading_submit={loading_submit}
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
          loading={loading_submit}
          onCancel={() => modal_duplicate_channel?.close()}
          onConfirm={onSubmitConfirmDuplicate}
        />
      </ModalInfo>
    </TemplateAuth>
  );
}
