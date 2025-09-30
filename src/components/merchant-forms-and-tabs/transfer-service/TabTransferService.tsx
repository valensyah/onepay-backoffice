import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { ModalInfo, OnModalReady } from '@/components/modal/ModalInfo';
import { FeeSuccessModal } from '@/components/modal/kind/FeeSuccessModal';
import { FeeYesNoModal } from '@/components/modal/kind/FeeYesNoModal';
import { Accordion, Flex, Image, Spinner, Text } from '@chakra-ui/react';
import axios from 'axios';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import { PaymentResourceDisbursement } from 'data-design/src/entity/PaymentResourceDisbursement.entity';
import { FeeType } from 'data-design/src/entity/fee-type.enum';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import { useDebounce } from 'use-debounce';
import { TransferServiceAcordionItem } from './TransferServiceAcordionItem';
import ModalSwitchPg from '@/components/modal/kind/ModalSwitchPg';
import { PaymentResourceAccess } from 'data-design/src/entity/PaymentResourceAccess.entity';
import { AssignPaymentMethod } from 'data-design/src/entity/AssignPaymentMethod.entity';
import _ from 'lodash';
import { defaultErrorToastProps } from '@/util';

interface TabTransferServiceProps {
  loading?: boolean;
  merchant?: Merchant;
  onRefresh?(): void;
  merchant_base_url?: string;
}

export interface TransferServiceRequest {
  merchant_id?: number;
  list_pra_disburs: TransferServiceItemRequest[];
}

export interface TransferServiceItemRequest {
  assign_payment_method_id: number;
  channel_id: number;
  fee: number;
  additional_fee: number;
  base_system_fee: number;
  base_system_fee_type: FeeType;
  base_fee: number;
  base_fee_type: FeeType;
  aggregator_fee: number;
  aggregator_additional_fee: number;
  third_party_fee: number;
  third_party_additional_fee: number;
  company_fee: number;
  company_additional_fee: number;
  team_fee: number;
  team_additional_fee: number;
  partner_fee: number;
  partner_additional_fee: number;
}

export function TabTransferService(props: TabTransferServiceProps) {
  let labelDataAcordion: string;
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState<boolean>(false);
  const [loading_submit, setLoadingSubmit] = useState<boolean>(false);
  const [modal, setModal] = useState<OnModalReady>();
  const [modal_success, setModalSuccess] = useState<OnModalReady>();

  const [search, setSearch] = useState<string>('');
  const [debouncedSearch] = useDebounce(search, 500);
  const [loading_search, setLoadingSearch] = useState<boolean>(false);

  const [dataSubmit, setDataSubmit] = useState<TransferServiceItemRequest[]>([]);
  const [list_pra_disburs, setListPRADisburs] = useState<any>([]);
  const [selectedToSwitchPg, setSelectedToSwitchPg] = useState<PaymentResourceDisbursement | null>(
    null
  );
  const [items, setItems] = useState(list_pra_disburs ? list_pra_disburs.slice(0, 10) : []);
  const [hasMore, setHasMore] = useState((list_pra_disburs?.length ?? 0) > 10);
  const [type, setType] = useState<'bulk' | 'single'>('single');
  const [openModalSwitchPg, setOpenModalSwitchPg] = useState<boolean>(false);
  const group_payment_resources_disbursement = _.groupBy(
    list_pra_disburs ?? [],
    (x) => x.assign_payment_method.channel.group
  );
  const [bulkData, setBulkData] = useState<{
      assign_payment_method: AssignPaymentMethod;
      payment_resource_access_id: number;
    }[]>(
    Object.values(group_payment_resources_disbursement).map((x: PaymentResourceDisbursement[]) => ({
      assign_payment_method: x[0].assign_payment_method,
      payment_resource_access_id: x[0].id, // This is the PaymentResourceAccess ID
    }))
  );

  // const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [pgPagination, setPgPagination] = useState({
    limit: 20,
    offset: 0,
    hasMore: true,
    total: 0
  });

  const [trxPagination, setTrxPagination] = useState({
    limit: 10,
    offset: 0,
    hasMore: true,
    total: 0
  });
  const [list_available_pr, setListAvailablePR] = useState<AssignPaymentMethod[]>([]);
  const [list_available_pr_init, setListAvailablePRInit] = useState<AssignPaymentMethod[]>([]);
  const [sortedDataAvailablePR, setSortedDataAvailablePR] = useState<AssignPaymentMethod[]>(sortDataGroup(list_available_pr));
  
  function sortDataGroup(list: AssignPaymentMethod[]): AssignPaymentMethod[] {
    return list.slice().sort((a, b) => {
      return a.channel.name.localeCompare(b.channel.name);
    });
  }

  const fetchMoreData = () => {
    let data = list_pra_disburs ?? []; // Provide a default empty array if data is undefined
    if (items.length >= data.length) {
      if (trxPagination.hasMore) {
        getListTrx(true);
      } else {
        setHasMore(false);
      }
      return;
    }

    setItems((prevItems: any) => [
      ...prevItems,
      ...data.slice(prevItems.length, prevItems.length + 10),
    ]);
  };

  const handleSearchChange = async (value: string) => {
    setLoadingSearch(true);
    try {
      setSearch(value);
      const list = list_pra_disburs || [];
      const lowerCaseValue = value.toLowerCase();
      if (value) {
        const response = await axios.get(`/get-pra-disburs-merchant/${id}`, {
          params: {
            limit: 10,
            offset: 0,
            channel: lowerCaseValue
          }
        });
        setItems(response.data.slice(0, 10));
        setHasMore(response.data.length > 10);
      } else {
        setItems(list.slice(0, 10));
        setHasMore(list.length > 10);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoadingSearch(false);
    }
  };

  function handleBulkSwitch() {
    setType('bulk');
    setOpenModalSwitchPg(true);
  }

  async function submit(transferItem: TransferServiceItemRequest) {
    setDataSubmit([transferItem]);
    modal?.open();
  }

  async function onSubmitConfirm() {
    setLoadingSubmit(true);
    try {
      const body: TransferServiceRequest = {
        merchant_id: Number(id),
        list_pra_disburs: dataSubmit,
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
      return a.assign_payment_method.channel.name.localeCompare(
        b.assign_payment_method.channel.name
      );
    });
  }

  async function init() {
    setLoading(true);
    try {
      const response = await axios.get(`/get-pra-disburs-merchant/${id}`, {
        params: {
          limit: 10,
          offset: 0,
        }
      });

      const sortedData = sortData(response.data);

      setListPRADisburs(sortedData);
      setItems(sortedData ? sortedData.slice(0, 10) : []);
      setHasMore((sortedData?.length ?? 0) > 10);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function  getListTrx(loadMore = false) {
    if (!loadMore) {
      setLoading(true);
    }

    try {
      const newOffset = loadMore ? trxPagination.offset + trxPagination.limit : 0;
      const response = await axios.get(`/get-pra-disburs-merchant/${id}`, {
        params: {
          limit: trxPagination.limit,
          offset: newOffset,
        }
      });

      const responseData = response.data;
      const total = responseData.total || 0;
      const response_data = responseData.data;

      // Check if we've reached the end based on total count
      const hasMore = newOffset + response_data.length < total;

      if (loadMore) {
        // Append to existing data
        setListAvailablePR(prevList => {
          const combinedList = [...prevList, ...response_data];
          return combinedList;
        });

        // Update sorted data
        setSortedDataAvailablePR(prevSorted => {
          const newSortedData = sortDataGroup([...prevSorted, ...response_data]);
          setItems((prevItems: string | any[]) => [...prevItems, ...newSortedData.slice(prevItems.length, prevItems.length + 10)]);
          return newSortedData;
        });
      } else {
        // Replace existing data
        setListAvailablePRInit(response_data);
        setListAvailablePR(response_data);

        const sortedData = sortDataGroup(response_data);
        setSortedDataAvailablePR(sortedData);
        setItems(sortedData.slice(0, 10));
        setHasMore(sortedData.length > 10);
      }

      // Update pagination state with total
      setTrxPagination({
        ...trxPagination,
        offset: newOffset,
        hasMore,
        total
      });

      console.log("Total items:", total, "Has more:", hasMore);
    } catch (err: any) {
      toast({
        description: err.response?.data?.toString() || 'An error occurred',
        ...defaultErrorToastProps,
      });
    } finally {
      if (!loadMore) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    init();
  }, []);

  useEffect(() => {
    setLoadingSearch(false);
  }, [debouncedSearch]);

  useEffect(() => {
    const group_payment_resources_disbursement = _.groupBy(
      list_pra_disburs ?? [],
      (x) => x.assign_payment_method.channel.group
    );
    setBulkData(
      Object.values(group_payment_resources_disbursement).map((x: PaymentResourceDisbursement[]) => ({
        assign_payment_method: x[0].assign_payment_method,
        payment_resource_access_id: x[0].id, // This is the PaymentResourceAccess ID
      }))
    );
  }, [list_pra_disburs]);

  return (
    <Flex direction={'column'} p={'24px 24px'} gap={'16px'}>
      <Flex justify={'space-between'}>
        <Flex direction={'row'} width={'212px'}>
          <XForm
            gap={'8px'}
            forms={[
              {
                key: 'search-bank',
                placeholder: 'Search bank name ...',
                type: 'text',
                value: search,
                onChange: handleSearchChange,
              },
            ]}
          />
        </Flex>
        <Flex gap={'15px'}>
          <AButton
            isDisabled={items.length == 0}
            onClick={() => {
              handleBulkSwitch();
            }}
          >
            Switching PG Bulk
          </AButton>
          <AButton
            bgColor={'#0085E4'}
            onClick={() =>
              (window.location.href = `/main/merchant-production/${id}/setup-transfer`)
            }
          >
            Setup Transfer Service
          </AButton>
        </Flex>
      </Flex>

      {loading || loading_search ? (
        <Flex direction={'column'} align={'center'} gap={'16px'}>
          <Spinner />
        </Flex>
      ) : (
        <Flex direction={'column'} gap={'16px'}>
          {items.length == 0 ? (
            <Flex
              direction={'column'}
              alignItems={'center'}
              justifyContent={'center'}
              minHeight={'30vh'}
            >
              <Text fontSize={'20px'} fontWeight={700} align={'center'} color={'#555770'}>
                No Transfer Channels Assigned
              </Text>
              <Text
                fontSize={'15px'}
                mb={4}
                fontWeight={500}
                align={'center'}
                w={'50%'}
                color={'#7E8587'}
              >
                No channels have been assigned for Transfer yet. Please set up Transfer Service to
                continue.
              </Text>
                { items.length == 0 && !loading && !search && (
                <AButton
                  bgColor={'#0085E4'}
                  onClick={() =>
                  (window.location.href = `/main/merchant-production/${id}/bulk-assign-channel?type=TRANSFER`)
                  }
                >
                  Bulk Assign Channel
                  <Image
                  src={'/icons/clipboard.svg'}
                  w={'40px'}
                  h={'40px'}
                  p={'8px'}
                  transform={'rotate(90deg)'}
                  />
                </AButton>
              )}
            </Flex>
          ) : (
            <Flex direction={'column'}>
              <InfiniteScroll
                dataLength={items.length}
                next={fetchMoreData}
                hasMore={hasMore}
                height={hasMore ? 600 : 0}
                loader={<h4>Loading...</h4>}
              >
                <Accordion allowToggle>
                  {items.map((data: PaymentResourceDisbursement, index: number) => {
                    const isFirstInGroup =
                      labelDataAcordion !== data.assign_payment_method.channel.group;
                    labelDataAcordion = data.assign_payment_method.channel.group;
                    return (
                      <Flex direction={'column'} key={index}>
                        {isFirstInGroup && (
                          <Text fontSize="15px" mb={2} fontWeight={500} color="#7E8587">
                            {data.assign_payment_method.channel.group.replace(/_/g, ' ')}
                          </Text>
                        )}
                        <TransferServiceAcordionItem
                          data={data}
                          key={data.id}
                          onSubmit={submit}
                          onSwitchPg={(dataPg: PaymentResourceDisbursement) => {
                            setSelectedToSwitchPg(dataPg);
                            setType('single');
                            setOpenModalSwitchPg(true);
                          }}
                        />
                      </Flex>
                    );
                  })}
                </Accordion>
              </InfiniteScroll>
            </Flex>
          )}
        </Flex>
      )}

      <ModalInfo withoutClose mdWidth={450} setOnModalReady={setModal} title={''}>
        <FeeYesNoModal
          loading={loading_submit}
          onCancel={() => modal?.close()}
          onConfirm={onSubmitConfirm}
        />
      </ModalInfo>

      <ModalInfo withoutClose mdWidth={450} setOnModalReady={setModalSuccess} title={''}>
        <FeeSuccessModal
          onOK={() => {
            modal_success?.close();
            modal?.close();
          }}
        />
      </ModalInfo>

      <ModalSwitchPg
        isOpen={openModalSwitchPg}
        onClose={() => {
          setOpenModalSwitchPg(false);
          setSelectedToSwitchPg(null);
        }}
        merchant={props.merchant}
        currentPg={selectedToSwitchPg?.assign_payment_method}
        currentPraId={selectedToSwitchPg?.id} // Pass the Payment
        type={type}
        onRefresh={() => {
          props.onRefresh && props.onRefresh();
        }}
        bulkData={bulkData}
        typeTransaction={'TRANSFER'} // Specify the type of transaction
      />
    </Flex>
  );
}
function toast(arg0: any) {
  throw new Error('Function not implemented.');
}

