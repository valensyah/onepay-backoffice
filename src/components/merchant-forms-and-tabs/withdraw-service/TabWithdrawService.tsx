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
  useToast,
} from "@chakra-ui/react";
import axios from "axios";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { FeeType } from "data-design/src/entity/fee-type.enum";
import { AssignPaymentMethod } from "data-design/src/entity/AssignPaymentMethod.entity";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { useDebounce } from "use-debounce";
import { WithdrawServiceAcordionItem } from "./WithdrawServiceAcordionItem";
import ModalSwitchPg from "@/components/modal/kind/ModalSwitchPg";
import BulkSwitcEmpty from "@/components/switch-channel/BulkSwitcEmpty";
import { PaymentResourceDisbursement } from "data-design/src/entity/PaymentResourceDisbursement.entity";

interface TabWithdrawServiceProps {
  loading?: boolean
  merchant?: Merchant
  onRefresh?(): void
  merchant_base_url?: string
}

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

export function TabWithdrawService(props: TabWithdrawServiceProps) {
  let labelDataAccordion: string
  const router = useRouter();
  const { id } = router.query;
  const toast = useToast();
  const [loading, setLoading] = useState<boolean>(false);
  const [loading_submit, setLoadingSubmit] = useState<boolean>(false);
  const [modal, setModal] = useState<OnModalReady>();
  const [modal_success, setModalSuccess] = useState<OnModalReady>();

  const [search, setSearch] = useState<string>('')
  const [debouncedSearch] = useDebounce(search, 500)
  const [loading_search, setLoadingSearch] = useState<boolean>(false);

  const [dataSubmit, setDataSubmit] = useState<WithdrawServiceItemRequest[]>([])

  const [selectedToSwitchPg, setSelectedToSwitchPg] = useState<PaymentResourceDisbursement | null>(null)
  const [bulkData, setBulkData] = useState<{
    assign_payment_method: AssignPaymentMethod;
    payment_resource_access_id: number;
  }[]>([])
  const [type, setType] = useState<'bulk' | 'single'>('single')
  const [openModalSwitchPg, setOpenModalSwitchPg] = useState<boolean>(false)
  const [isLoadingBulkData, setIsLoadingBulkData] = useState<boolean>(false)

  const [list_pra_withdraw, setListPRAWithdraw] = useState<PaymentResourceDisbursement[]>([])
  const [items, setItems] = useState(
    list_pra_withdraw ? list_pra_withdraw.slice(0, 10) : []
  );

  const [hasMore, setHasMore] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const [trxPagination, setTrxPagination] = useState({
    offset: 0,
    limit: 10,
    hasMore: true,
    total: 0
  })

  const fetchMoreData = async () => {
    if (!hasMore) return;
    await getMoreList();
  };

  const handleSearchChange = (value: string) => {
    setLoadingSearch(true);
    setSearch(value);

    // Reset pagination when searching
    setTrxPagination({
      offset: 0,
      limit: 10,
      hasMore: true,
      total: 0
    });
  };

  function sortData(list: PaymentResourceDisbursement[]): PaymentResourceDisbursement[] {
    return list.slice().sort((a, b) => {
      return a.assign_payment_method.channel.name.localeCompare(b.assign_payment_method.channel.name);
    });
  }

  async function submit(transferItem: WithdrawServiceItemRequest) {
    setDataSubmit([transferItem]);
    modal?.open()
  }

  async function onSubmitConfirm() {
    setLoadingSubmit(true);
    try {
      const body: WithdrawServiceRequest = {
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

  async function handleBulkSwitch() {
    try {
      setIsLoadingBulkData(true);

      // ✅ Fetch ALL data untuk bulk operation
      const response = await axios.get(`/get-pra-withdraw-merchant/${id}`, {
        params: {
          offset: 0,
          limit: 9999, // Fetch all data
          search: search || undefined,
          _t: Date.now() // Cache buster
        }
      });

      const allData = response.data.data || [];

      if (allData.length === 0) {
        toast({
          title: 'No Data',
          description: 'No payment resources available for bulk switch',
          status: 'warning',
          duration: 3000,
          isClosable: true,
          position: 'top-right',
        });
        return;
      }

      const sortedData = sortData(allData);

      // ✅ Update all related states with complete data
      setListPRAWithdraw(sortedData);
      setItems(sortedData);
      setBulkData(sortedData.map((item) => ({
        assign_payment_method: item.assign_payment_method,
        payment_resource_access_id: item.id,
      })));

      // ✅ Update pagination to reflect all data loaded
      setTrxPagination(prev => ({
        ...prev,
        offset: 0,
        total: allData.length,
        hasMore: false
      }));

      // ✅ Show success message
      toast({
        title: 'Ready for Bulk Switch',
        description: `${allData.length} payment resources loaded successfully`,
        status: 'success',
        duration: 6000,
        isClosable: true,
        position: 'top',
      });

      // ✅ Open modal setelah data lengkap
      setType('bulk');
      setOpenModalSwitchPg(true);

    } catch (err: any) {
      toast({
        title: 'Error Loading Data',
        description: err.response?.data?.toString() || 'Failed to load payment resources for bulk switch',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsLoadingBulkData(false);
    }
  }

  // Removed init() function as it's now handled by useEffect

  const getMoreList = async () => {
    try {
      const newOffset = trxPagination.offset + trxPagination.limit;
      const response = await axios.get(`/get-pra-withdraw-merchant/${id}`, {
        params: {
          offset: newOffset,
          limit: trxPagination.limit,
          search: search || undefined
        }
      });

      const responseData = response.data;
      const total = responseData.total || 0;
      const data = responseData.data || [];
      const sortedData = sortData(data);

      // Check if we have more data based on total count
      const hasMore = newOffset + data.length < total;

      // Update pagination
      setTrxPagination(prev => ({
        ...prev,
        offset: newOffset,
        hasMore,
        total
      }));

      // Append new data to existing data
      setListPRAWithdraw(prevList => [...prevList, ...sortedData]);
      setBulkData(prevBulk => [...prevBulk, ...sortedData.map((item) => ({
        assign_payment_method: item.assign_payment_method,
        payment_resource_access_id: item.id,
      }))]);
      setItems(prevItems => [...prevItems, ...sortedData]);
      setHasMore(hasMore);
    } catch (err: any) {
      alert(err.response?.data?.toString() || 'Error loading more data');
    }
  }

  // Effect for initial load and search
  useEffect(() => {
    const fetchInitialData = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`/get-pra-withdraw-merchant/${id}`, {
          params: {
            offset: 0,
            limit: trxPagination.limit,
            search: debouncedSearch || undefined
          }
        });

        const responseData = response.data;
        const total = responseData.total || 0;
        const data = responseData.data || [];
        const sortedData = sortData(data);

        const hasMore = data.length < total;

        setTrxPagination({
          offset: 0,
          limit: trxPagination.limit,
          hasMore,
          total
        });

        setListPRAWithdraw(sortedData);
        setBulkData(sortedData.map((item) => ({
          assign_payment_method: item.assign_payment_method,
          payment_resource_access_id: item.id,
        })));
        setItems(sortedData);
        setHasMore(hasMore);
      } catch (err: any) {
        alert(err.response?.data?.toString() || 'Error fetching data');
      } finally {
        setLoading(false);
        setLoadingSearch(false);
      }
    };

    fetchInitialData();
  }, [id, debouncedSearch, refreshKey]); // Only re-run on id or search change  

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
            key: 'account_number',
            placeholder: 'Search bank name ...',
            type: 'text',
            value: search,
            onChange: handleSearchChange
          },
        ]} />
      </Flex>
      <Flex gap={'8px'}>
        <AButton 
          isDisabled={items.length == 0} 
          isLoading={isLoadingBulkData}
          loadingText="Loading all data..."
          onClick={() => {
            handleBulkSwitch()
          }} 
        >
          Switching PG Bulk
        </AButton>
        <AButton

          onClick={() => window.location.href = `/main/merchant-production/${id}/setup-withdraw`}
        >
          Setup Withdraw Service
        </AButton>
      </Flex>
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
              <BulkSwitcEmpty
                type="withdraw"
                merchant={props.merchant}
              />
            ) : (
              <Flex direction={'column'}>
                <InfiniteScroll
                  dataLength={items.length}
                  next={fetchMoreData}
                  hasMore={hasMore}
                  height={600}
                  loader={<h4></h4>}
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
                            <WithdrawServiceAcordionItem
                              data={data}
                              key={data.id}
                              onSubmit={submit}
                              onSwitchPg={(dataPg: PaymentResourceDisbursement) => {
                                setSelectedToSwitchPg(dataPg)
                                setType('single')
                                setOpenModalSwitchPg(true)
                              }}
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
    <ModalSwitchPg
      isOpen={openModalSwitchPg}
      onClose={() => {
        setOpenModalSwitchPg(false)
        setSelectedToSwitchPg(null)
      }}
      merchant={props.merchant}
      currentPg={selectedToSwitchPg?.assign_payment_method}
      currentPraId={selectedToSwitchPg?.id} // Pass the PaymentResourceAccess ID
      type={type}
      onRefresh={() => {
        setRefreshKey(prev => prev + 1);
      }}
      bulkData={bulkData}
      typeTransaction={'WITHDRAW'} // Specify the type of transaction"

    />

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
