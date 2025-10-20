import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { ModalInfo, OnModalReady } from '@/components/modal/ModalInfo';
import { FeeSuccessModal } from '@/components/modal/kind/FeeSuccessModal';
import { FeeYesNoModal } from '@/components/modal/kind/FeeYesNoModal';
import { Accordion, Flex, Image, Spinner, Text, useToast } from '@chakra-ui/react';
import axios from 'axios';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import { PaymentResourceDisbursement } from 'data-design/src/entity/PaymentResourceDisbursement.entity';
import { FeeType } from 'data-design/src/entity/fee-type.enum';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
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
  const [items, setItems] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState((list_pra_disburs?.length ?? 0) > 10);
  const [type, setType] = useState<'bulk' | 'single'>('single');
  const [openModalSwitchPg, setOpenModalSwitchPg] = useState<boolean>(false);
  const group_payment_resources_disbursement = _.groupBy(
    list_pra_disburs ?? [],
    (x) => x.assign_payment_method.channel.group
  );
  const [bulkData, setBulkData] = useState<
    {
      assign_payment_method: AssignPaymentMethod;
      payment_resource_access_id: number;
    }[]
  >(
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
    total: 0,
  });

  const [trxPagination, setTrxPagination] = useState({
    limit: 10,
    offset: 0,
    hasMore: false,
    total: 0,
  });
  const [list_available_pr, setListAvailablePR] = useState<AssignPaymentMethod[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const toast = useToast();

  const fetchMoreData = () => {
    if (hasMore) {
      getListTrx(true);
    }
  };

  const handleSearchChange = async (value: string) => {
    setLoadingSearch(true);
    try {
      const response = await axios.get(`/get-pra-disburs-merchant/${id}`, {
        params: {
          limit: 10,
          offset: 0,
          channel: value.toLowerCase(),
        },
      });
      const sortedData = sortData(response.data);
      setItems(sortedData.slice(0, 10));
      setTrxPagination((prev) => ({
        ...prev,
        offset: 0,
        hasMore: response.data.length >= 10,
        total: response.data.length,
      }));
      setHasMore(response.data.length >= 10);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoadingSearch(false);
    }
  };

  async function handleBulkSwitch() {
    try {
      setLoading(true); // Show loading indicator

      // ✅ Fetch ALL data untuk bulk operation
      const response = await axios.get(`/get-pra-disburs-merchant/${id}`, {
        params: {
          offset: 0,
          limit: 9999, // Fetch all data
          channel: search ? search.toLowerCase() : undefined,
          _t: Date.now(), // Cache buster
        },
      });

      const allData = response.data || [];

      if (allData.length === 0) {
        toast({
          title: 'No Data',
          description: 'No payment resources available for bulk switch',
          status: 'warning',
          duration: 6000,
          isClosable: true,
          position: 'top',
        });
        return;
      }

      const sortedData = sortData(allData);

      // ✅ Update bulkData with complete data
      setBulkData(
        sortedData.map((item: PaymentResourceDisbursement) => ({
          assign_payment_method: item.assign_payment_method,
          payment_resource_access_id: item.id,
        }))
      );

      // ✅ Update list_pra_disburs untuk grouping
      setListPRADisburs(sortedData);

      // ✅ Update items untuk display
      setItems(sortedData);

      // ✅ Update pagination to reflect all data loaded
      setTrxPagination((prev) => ({
        ...prev,
        offset: 0,
        total: allData.length,
        hasMore: false,
      }));

      setHasMore(false);

      // ✅ Show success message
      console.log(`✅ Loaded ${allData.length} payment resources for bulk switch`);

      // ✅ Open modal setelah data lengkap
      setType('bulk');
      setOpenModalSwitchPg(true);
    } catch (err: any) {
      console.error('Error loading data for bulk switch:', err);
      alert(err.response?.data?.toString() || 'Failed to load payment resources for bulk switch');
    } finally {
      setLoading(false);
    }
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
    try {
      const resp = await axios.get(`/get-pra-disburs-merchant/${id}`, {
        params: { limit: 10, offset: 0 },
      });

      const responseData = resp.data;
      const total = responseData.length;
      const sortedData = sortData(responseData);
      setItems(sortedData.slice(0, 10)); // safe append
      setTrxPagination((prev) => ({
        ...prev,
        offset: 0,
        total: total,
      }));

      setHasMore(responseData.length >= trxPagination.limit);
    } catch (err) {
      console.error('getListTrx err', err);
    } finally {
      setLoading(false);
    }
  }

  async function getListTrx(loadMore = false) {
    try {
      if (!hasMore) return;
      const newOffset = loadMore ? trxPagination.offset + trxPagination.limit : 0;
      const resp = await axios.get(`/get-pra-disburs-merchant/${id}`, {
        params: {
          limit: trxPagination.limit,
          offset: newOffset,
          channel: search ? search.toLowerCase() : '',
        },
      });

      const responseData = resp.data;
      const total = trxPagination.total + responseData.length;
      if (responseData.length === 0) {
        setHasMore(false);
        return;
      }

      const sortedData = sortData(responseData);
      setItems((prev) => [...prev, ...sortedData]); // safe append

      setTrxPagination((prev) => ({
        ...prev,
        offset: newOffset,
        total: prev.total + total,
        hasMore: responseData.length >= 10,
      }));

      setHasMore(responseData.length >= 10);
      return;
    } catch (err) {
      console.error('getListTrx err', err);
    }
  }

  useEffect(() => {
    setLoading(true);
    init(); // initial load
  }, []);

  useEffect(() => {
    handleSearchChange(search);
  }, [debouncedSearch, refreshKey]);

  console.log(hasMore, items);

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
                onChange: setSearch,
              },
            ]}
          />
        </Flex>
        <Flex gap={'15px'}>
          <AButton
            isDisabled={items.length == 0}
            isLoading={loading}
            loadingText="Loading all data..."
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
              {items.length == 0 && !loading && !search && (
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
                height={600}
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
          setRefreshKey(prev => prev + 1);
        }}
        bulkData={bulkData}
        typeTransaction={'TRANSFER'} // Specify the type of transaction
      />
    </Flex>
  );
}
