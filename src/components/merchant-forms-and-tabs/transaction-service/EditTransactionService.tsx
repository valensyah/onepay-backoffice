import { AButton } from "@/components/button/AButton";
import { XForm } from "@/components/form/XForm";
import { OptionData } from "@/components/form/interface";
import { defaultErrorToastProps } from '@/util';
import {
  Accordion,
  Flex,
  Spinner,
  Text,
  useToast,
} from "@chakra-ui/react";
import axios from "axios";
import { AssignPaymentMethod } from "data-design/src/entity/AssignPaymentMethod.entity";
import { MasterPG } from "data-design/src/entity/MasterPG.entity";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { PaymentResourceAccess } from "data-design/src/entity/PaymentResourceAccess.entity";
import { FeeType } from "data-design/src/entity/fee-type.enum";
import { useEffect, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { useDebounce } from "use-debounce";
import { TransactionServiceAcordionItemSelect } from "./TransactionServiceAcordionItemSelect";

interface EditTransactionServiceProps {
  loading?: boolean
  loading_submit?: boolean
  merchant?: Merchant
  onSubmit?(): void
  selectedIds?: number[]
  merchant_base_url?: string
  onSelected?(transferItem: TransactionServiceItemRequest, selected: boolean): void;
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
  egate_fee: number
  egate_additional_fee: number
  team_fee: number
  team_additional_fee: number
  partner_fee: number
  partner_additional_fee: number
}


export function EditTransactionService(props: EditTransactionServiceProps) {
  let labelDataAcordion: string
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
      const groupComparison = a.channel.group.localeCompare(b.channel.group);
      if (groupComparison !== 0) {
        return groupComparison;
      }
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

  const fetchMoreData = () => {
    let data = sortedDataAvailablePR ?? []; // Provide a default empty array if data is undefined
    if (items.length >= data.length) {
      setHasMore(false); // No more data to load
      return;
    }
    setItems((prevItems: any) => [...prevItems, ...data.slice(prevItems.length, prevItems.length + 10)]);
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
          type: 'TRANSACTION'
        }
      })
      const response_data = response.data.data
      // console.log(response_data)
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
              placeholder:'Select PG...',
              isClearable: true,
              options: optionsDataPaymentGateway,
              onChange: setPg
            },
          ]} />
        </Flex>
        <AButton
          bgColor={'#E70000'}
          color={'#FFFFFF'}
          onClick={props.onSubmit}
          disabled={props.loading}
        >
          <Text mr={2}>
            Submit Channel
          </Text>
          { (props.loading || props.loading_submit) && <Spinner />}
        </AButton>
      </Flex>
      <Flex
        bg={'rgba(247, 247, 247, 1)'}
        p={4}
        direction={'column'}
        gap={'16px'}>

        {(loading || props.loading || loading_search) && (
          <Flex direction={'column'} align={'center'}>
            <Spinner />
          </Flex>
        )}

        {
          (!loading && !props.loading && !loading_search) && (
            <Flex direction={'column'}>
              <Flex direction={'column'}>
                <InfiniteScroll
                  dataLength={items.length}
                  next={fetchMoreData}
                  hasMore={hasMore}
                  height={hasMore ? '60vh' : 0}
                  loader={<h4>Loading...</h4>}
                >
                  <Accordion allowToggle>
                    {
                      items.map((assign_pr: AssignPaymentMethod, index: number) => {
                        const isFirstInGroup = labelDataAcordion !== assign_pr.channel.group;
                        labelDataAcordion = assign_pr.channel.group;

                        return (
                          <Flex direction="column" key={index}>
                            {/* Render the group label only if it's the first item in the group */}
                            {isFirstInGroup && (
                              <Text fontSize="15px" mb={2} fontWeight={500} color="#7E8587">
                                {assign_pr.channel.group.replace(/_/g, ' ')}
                              </Text>
                            )}
                            <TransactionServiceAcordionItemSelect
                              data={assign_pr}
                              merchant_base_url={props.merchant_base_url}
                              pra={props.merchant?.list_payment_resources_access.find((pra: PaymentResourceAccess) => pra.assign_payment_method.id === assign_pr.id)}
                              key={assign_pr.id}
                              onSubmit={props.onSubmit}
                              selected={props.selectedIds?.includes(assign_pr.id)}
                              onSelect={(transferItem: TransactionServiceItemRequest, selected: boolean) => {
                                props.onSelected && props.onSelected(transferItem, selected);
                              }}
                            />
                          </Flex>
                        );
                      })
                    }
                  </Accordion>
                </InfiniteScroll>


              </Flex>
            </Flex>
          )
        }
      </Flex>
    </Flex>
  );
}
