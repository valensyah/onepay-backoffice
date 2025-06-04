import { AButton } from "@/components/button/AButton";
import { XForm } from "@/components/form/XForm";
import { ModalInfo, OnModalReady } from "@/components/modal/ModalInfo";
import { FeeSuccessModal } from "@/components/modal/kind/FeeSuccessModal";
import { FeeYesNoModal } from "@/components/modal/kind/FeeYesNoModal";
import {
  Accordion,
  Flex,
  Spinner,
  Text,
} from "@chakra-ui/react";
import axios from "axios";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { PaymentResourceDisbursement } from "data-design/src/entity/PaymentResourceDisbursement.entity";
import { FeeType } from "data-design/src/entity/fee-type.enum";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { useDebounce } from "use-debounce";
import { TransferVaServiceAcordionItem } from "./TransferVaServiceAcordionItem";
import _ from "lodash";

interface TabTransferVaServiceProps {
  loading?: boolean
  merchant?: Merchant
  onRefresh?(): void
  merchant_base_url?: string
}

export interface TransferVaServiceRequest {
  merchant_id?: number
  list_pra_disburs: TransferVaServiceItemRequest[]
}

export interface TransferVaServiceItemRequest {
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

export function TabTransferVaService(props: TabTransferVaServiceProps) {
  let labelDataAccordion: string
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState<boolean>(false);
  const [loading_submit, setLoadingSubmit] = useState<boolean>(false);
  const [modal, setModal] = useState<OnModalReady>();
  const [modal_success, setModalSuccess] = useState<OnModalReady>();

  const [search, setSearch] = useState<string>('')
  const [debouncedSearch] = useDebounce(search, 500)
  const [loading_search, setLoadingSearch] = useState<boolean>(false);

  const [dataSubmit, setDataSubmit] = useState<TransferVaServiceItemRequest[]>([])
  const [list_pra_disburs, setListPRADisburs] = useState<PaymentResourceDisbursement[]>([])
  const [items, setItems] = useState(
    list_pra_disburs ? list_pra_disburs.slice(0, 10) : []
  );
  const [hasMore, setHasMore] = useState(
    (list_pra_disburs?.length ?? 0) > 10
  );
  const group_payment_resources = _.groupBy((props.merchant?.list_payment_resources_access ?? []), x => x.assign_payment_method.channel.group);

  const fetchMoreData = () => {
    let data = list_pra_disburs ?? []; // Provide a default empty array if data is undefined
    if (items.length >= data.length) {
      setHasMore(false); // No more data to load
      return;
    }

    setItems((prevItems: any) => [...prevItems, ...data.slice(prevItems.length, prevItems.length + 10)]);
  };

  const handleSearchChange = (value: string) => {
    setLoadingSearch(true);
    const list = list_pra_disburs || [];
    const lowerCaseValue = value.toLowerCase();

    if (value) {
      const filteredItems = list.filter(item => item.assign_payment_method.channel.name.toLowerCase().includes(lowerCaseValue));
      setItems(filteredItems.slice(0, 10));
      setHasMore(filteredItems.length > 10);
    } else {
      setItems(list.slice(0, 10));
      setHasMore(list.length > 10);
    }

    setSearch(value);
  };


  async function submit(transferItem: TransferVaServiceItemRequest) {
    setDataSubmit([transferItem]);
    modal?.open()
  }

  async function onSubmitConfirm() {
    setLoadingSubmit(true);
    try {
      const body: TransferVaServiceRequest = {
        merchant_id: Number(id),
        list_pra_disburs: dataSubmit
      };
      await axios.post('/payment-resources-disbursement-item', body);
      props.onRefresh && props.onRefresh();
      modal_success?.open();
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoadingSubmit(false);
    }
  }

  function sortData(list: PaymentResourceDisbursement[]): PaymentResourceDisbursement[] {
    return list.slice().sort((a, b) => {
      return a.assign_payment_method.channel.name.localeCompare(b.assign_payment_method.channel.name);
    });
  }

  async function init() {
    setLoading(true);
    try {
      const response = await axios.get(`/get-pra-disburs-va-merchant/${id}`);

      const sortedData = sortData(response.data);

      setListPRADisburs(sortedData);
      setItems(sortedData ? sortedData.slice(0, 10) : [])
      setHasMore((sortedData?.length ?? 0) > 10);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    init();
  }, [])

  useEffect(() => {
    setLoadingSearch(false)
  }, [debouncedSearch])

  return (
    <Flex
      direction={'column'}
      p={'24px 24px'}
      gap={'16px'}>
      <Flex justify={'space-between'}>
        <Flex
          direction={'row'}
          width={'212px'}>
          <XForm gap={'8px'} forms={[
            {
              key: 'search-bank',
              placeholder: 'Search bank name ...',
              type: 'text',
              value: search,
              onChange: handleSearchChange
            },
          ]} />
        </Flex>
        <AButton
          bgColor={'#E70000'}
          color={'#FFFFFF'}
          onClick={() => window.location.href = `/main/merchant-production/${id}/setup-transfer-va`}
        >
          Setup Transfer VA Service
        </AButton>
      </Flex>

      {
        (loading || loading_search) ? (
          <Flex
            direction={'column'}
            align={'center'}
            gap={'16px'}>
            <Spinner />
          </Flex>
        ) : (
          <Flex
            direction={'column'}
            gap={'16px'}>
            {
              (items.length == 0) ? (
                <Flex direction={'column'}>
                  <Text
                    fontSize={'15px'}
                    mb={2}
                    fontWeight={500}
                    align={'center'}
                    color={'#7E8587'}>
                    - Data Not Found -
                  </Text>
                </Flex>
              ) : (
                <Flex direction={'column'}>
                  {/* <Text
                    fontSize={'15px'}
                    mb={2}
                    fontWeight={500}
                    color={'#7E8587'}>
                    BANK
                  </Text> */}
                  <InfiniteScroll
                    dataLength={items.length}
                    next={fetchMoreData}
                    hasMore={hasMore}
                    height={hasMore ? 600 : 0}
                    loader={<h4>Loading...</h4>}
                  >
                    <Accordion allowToggle>
                      {
                        items.map((data: PaymentResourceDisbursement, index: number) => {
                          const isFirstInGroup = labelDataAccordion !== data.assign_payment_method.channel.group;
                          labelDataAccordion = data.assign_payment_method.channel.group;
                          return (
                            <Flex direction={'column'} key={index}>
                              {isFirstInGroup && (
                                <Text fontSize="15px" mb={2} fontWeight={500} color="#7E8587">
                                  {data.assign_payment_method.channel.group.replace(/_/g, ' ')}
                                </Text>
                              )}
                              <TransferVaServiceAcordionItem
                                data={data}
                                key={data.id}
                                onSubmit={submit}
                              />
                            </Flex>
                          )
                      })}
                    </Accordion>
                  </InfiniteScroll>
                </Flex>
              )
            }
          </Flex>
        )
      }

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
          }} />
      </ModalInfo>
    </Flex>
  );
}
