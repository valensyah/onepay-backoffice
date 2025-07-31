import { AButton } from "@/components/button/AButton";
import { XForm } from "@/components/form/XForm";
import { OptionData } from "@/components/form/interface";
import { defaultErrorToastProps } from '@/util';
import {
  Accordion,
  Flex,
  Spinner,
  Text,
  useToast
} from "@chakra-ui/react";
import axios from "axios";
import { AssignPaymentMethod, Type } from "data-design/src/entity/AssignPaymentMethod.entity";
import { MasterPG } from "data-design/src/entity/MasterPG.entity";
import { FeeType } from "data-design/src/entity/fee-type.enum";
import { useEffect, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { useDebounce } from "use-debounce";
import { WithdrawServiceAcordionItemSelect } from "./WithdrawServiceAcordionItemSelect";
import { GroupChannel } from "data-design/src/entity/MasterChannel.entity";

interface EditTopupServiceProps {
  loading?: boolean
  loading_submit?: boolean
  data_pra_topup: TopupServiceItemRequest[]
  onSubmit?(): void
  selectedIds?: number[]
  merchant_base_url?: string
  onSelected?(transferItem: TopupServiceItemRequest, selected: boolean): void;
}

export interface TopupServiceItemRequest {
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

export function EditWithdrawService(props: EditTopupServiceProps) {
  let labelDataAccordion: string
  const toast = useToast();
  const [loading, setLoading] = useState<boolean>(false);

  const [search, setSearch] = useState<string>('')
  const [debouncedSearch] = useDebounce(search, 500)
  const [pg, setPg] = useState<number>()
  const [optionsDataPaymentGateway, setOptionsDataPaymentGateway] = useState<OptionData[]>([]);
  const [loading_search, setLoadingSearch] = useState<boolean>(false);

  const [list_available_pr_init, setListAvailablePRInit] = useState<AssignPaymentMethod[]>([]);
  const [list_available_pr, setListAvailablePR] = useState<AssignPaymentMethod[]>([]);

  function sortDataGroup(list: AssignPaymentMethod[]): AssignPaymentMethod[] {
    return list.slice().sort((a, b) => {
      return a.channel.name.localeCompare(b.channel.name);
    });
  }

  const [sortedDataAvailablePR, setSortedDataAvailablePR] = useState<AssignPaymentMethod[]>(sortDataGroup(list_available_pr));

  const [items, setItems] = useState(
    sortedDataAvailablePR ? sortedDataAvailablePR.slice(0, 10) : []
  );

  const [hasMore, setHasMore] = useState(
    (sortedDataAvailablePR?.length ?? 0) > 10
  );
  const [loadingMore, setLoadingMore] = useState<boolean>(false);

  const fetchMoreData = () => {
    setLoadingMore(true);
    setTimeout(() => {
      let data = sortedDataAvailablePR ?? [];
      if (items.length >= data.length) {
        setHasMore(false);
        setLoadingMore(false);
        return;
      }
      setItems((prevItems: any) => {
        const newItems = [...prevItems, ...data.slice(prevItems.length, prevItems.length + 10)];
        setLoadingMore(false);
        return newItems;
      });
    }, 500); // Simulasi delay agar spinner terlihat
  };

  async function getListBillerPG() {
    try {
      const response = await axios.get('/assign-payment-method-pg', {
        params: {
          limit: 1000,
          offset: 0,
        },
      });

      const pg_list: any = response.data;
      setOptionsDataPaymentGateway(
        Array.from(
          new Set(
            pg_list.data.map((pg: MasterPG) => ({
              label: pg.name,
              value: pg.id,
            })),
          ),
        ),
      );
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    }
  }

  async function handleFilterChange() {
    setLoadingSearch(true);
    if (debouncedSearch || pg) {
      const list = list_available_pr || [];
      const lowerCaseSearchValue = debouncedSearch.toLowerCase();

      let filteredItems = list;

      if (debouncedSearch) {
        filteredItems = filteredItems.filter(item =>
          item.channel.name.toLowerCase().includes(lowerCaseSearchValue)
        );
      }

      if (pg) {
        filteredItems = filteredItems.filter(item =>
          item.pg.id === pg
        );
      }

      const sortedItems = sortDataGroup(filteredItems);
      setSortedDataAvailablePR(sortedItems);
      setItems(sortedItems.slice(0, 10));
      setHasMore(sortedItems.length > 10);
    } else {
      const sortedInitialItems = sortDataGroup(list_available_pr_init);
      setItems(sortedInitialItems.slice(0, 10));
      setHasMore(sortedInitialItems.length > 10);
    }
  }

  async function getListTrx() {
    setLoading(true);
    try {
      const response = await axios.get('/assign-payment-method', {
        params: {
          limit: 999,
          offset: 0,
          type: GroupChannel.WITHDRAW
        }
      })
      const response_data = response.data.data
      setListAvailablePRInit(response_data);
      setListAvailablePR(response_data);

      const sortedDataAvailablePR = sortDataGroup(response_data);
      setSortedDataAvailablePR(sortedDataAvailablePR)

      setItems(sortedDataAvailablePR.slice(0, 10))
      setHasMore((sortedDataAvailablePR?.length ?? 0) > 10)
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }


  useEffect(() => {
    getListTrx();
    getListBillerPG()
  }, []);

  useEffect(() => {
    handleFilterChange();
    setTimeout(() => {
      setLoadingSearch(false)
    }, 500);
  }, [debouncedSearch, pg])

  return (
    <Flex
      direction={'column'}
      p={'24px 24px'}
      gap={'16px'}>
      <Flex justify={'space-between'}>
        <Flex direction={'row'} gap={'8px'}>
          <XForm gap={'8px'} forms={[
            {
              key: 'account_number',
              placeholder: 'Search bank name ...',
              type: 'text',
              value: search,
              onChange: setSearch
            },
          ]} />
          <XForm gap={'8px'} forms={[
            {
              key: 'selecy_pg',
              type: 'dropdown',
              value: pg,
              placeholder: 'Select PG...',
              isClearable: true,
              options: optionsDataPaymentGateway,
              onChange: setPg
            },
          ]} />
        </Flex>
        <AButton
          onClick={props.onSubmit}
          disabled={props.loading}
        >
          <Text mr={2}>
            Submit Channel
          </Text>
          {(props.loading || props.loading_submit) && <Spinner />}
        </AButton>
      </Flex>

      <Flex
        bg={'rgba(247, 247, 247, 1)'}
        p={4}
        direction={'column'}
        maxHeight={"calc(70vh)"}
        overflow={'auto'}
        gap={'16px'}
        position="relative">

        {
          (loading || props.loading || loading_search) ? (
            <Flex direction={'column'} align={'center'}>
              <Spinner />
            </Flex>
          ) : (
            <Flex direction={'column'}>
              <InfiniteScroll
                dataLength={items.length}
                next={fetchMoreData}
                hasMore={hasMore}
                height={hasMore ? '60vh' : 0}
                loader={null}
              >
                <Accordion allowToggle>
                  {
                    items.map((assign_pr: AssignPaymentMethod, index: number) => {
                      const isFirstInGroup = labelDataAccordion !== assign_pr.channel.group;
                      labelDataAccordion = assign_pr.channel.group;

                      return (
                        <Flex direction="column" key={index}>
                          {isFirstInGroup && (
                            <Text fontSize="15px" mb={2} fontWeight={500} color="#7E8587">
                              {assign_pr.channel.group.replace(/_/g, ' ')}
                            </Text>
                          )}
                          <WithdrawServiceAcordionItemSelect
                            data={assign_pr}
                            merchant_base_url={props.merchant_base_url}
                            pra_topup={props.data_pra_topup.find((pra: TopupServiceItemRequest) => pra.assign_payment_method_id === assign_pr.id)}
                            key={assign_pr.id}
                            onSubmit={props.onSubmit}
                            selected={props.selectedIds?.includes(assign_pr.id)}
                            onSelect={(transferItem: TopupServiceItemRequest, selected: boolean) => {
                              props.onSelected && props.onSelected(transferItem, selected);
                            }}
                          />
                        </Flex>
                      );
                    })
                  }
                </Accordion>
              </InfiniteScroll>
              {loadingMore && (
                <Flex position="absolute" left={0} right={0} bottom={0} justify="center" align="center" py={4} zIndex={10} pointerEvents="none">
                  <Spinner boxSize="32px" color="blue.500" />
                </Flex>
              )}
            </Flex>
          )
        }

      </Flex>
    </Flex>
  );
}
