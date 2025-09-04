import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { OptionData } from '@/components/form/interface';
import { defaultErrorToastProps } from '@/util';
import { Accordion, Flex, Spinner, Text, useToast } from '@chakra-ui/react';
import axios from 'axios';
import { AssignPaymentMethod } from 'data-design/src/entity/AssignPaymentMethod.entity';
import { MasterPG } from 'data-design/src/entity/MasterPG.entity';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import { PaymentResourceAccess } from 'data-design/src/entity/PaymentResourceAccess.entity';
import { FeeType } from 'data-design/src/entity/fee-type.enum';
import { useEffect, useState } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import { useDebounce } from 'use-debounce';
import { TransactionServiceAcordionItemSelect } from './TransactionServiceAcordionItemSelect';
import { get, set } from 'lodash';

interface EditTransactionServiceProps {
  loading?: boolean;
  loading_submit?: boolean;
  merchant?: Merchant;
  onSubmit?(): void;
  selectedIds?: number[];
  merchant_base_url?: string;
  onSelected?(transferItem: TransactionServiceItemRequest, selected: boolean): void;
  loadingMore?: boolean;
  setLoadingMore?: (loading: boolean) => void;
}

export interface TransactionServiceItemRequest {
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

export function EditTransactionService(props: EditTransactionServiceProps) {
  let labelDataAcordion: string;
  const toast = useToast();
  const [loading, setLoading] = useState<boolean>(false);

  const [search, setSearch] = useState<string>('');
  const [debouncedSearch] = useDebounce(search, 500);
  const [pg_name, setPgName] = useState<string>('');
  const [debouncedPgName] = useDebounce(pg_name, 500);
  const [pg, setPg] = useState<number>();
  const [optionsDataPaymentGateway, setOptionsDataPaymentGateway] = useState<OptionData[]>([]);
  const [loading_search, setLoadingSearch] = useState<boolean>(false);
  const [loadingSelectPG, setLoadingSelectPG] = useState<boolean>(false);
  const [isSelecting, setIsSelecting] = useState<boolean>(false);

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

  const [sortedDataAvailablePR, setSortedDataAvailablePR] = useState<AssignPaymentMethod[]>(
    sortDataGroup(list_available_pr)
  );

  const [items, setItems] = useState(
    sortedDataAvailablePR ? sortedDataAvailablePR.slice(0, 10) : []
  );

  const [hasMore, setHasMore] = useState((sortedDataAvailablePR?.length ?? 0) > 10);

  const [pgPagination, setPgPagination] = useState({
    limit: 20,
    offset: 0,
    hasMore: true,
    total: 0,
  });

  const [trxPagination, setTrxPagination] = useState({
    limit: 20,
    offset: 0,
    hasMore: true,
    total: 0,
  });

  const fetchMoreData = () => {
    if (props.loadingMore !== undefined && props.setLoadingMore) {
      props.setLoadingMore(true);
    }
    let data = sortedDataAvailablePR ?? [];
    if (items.length >= data.length) {
      // Check if we need to fetch more data from API
      if (trxPagination.hasMore) {
        getListTrx(true).finally(() => {
          if (props.setLoadingMore) props.setLoadingMore(false);
        });
      } else {
        setHasMore(false);
        if (props.setLoadingMore) props.setLoadingMore(false);
      }
      return;
    }
    setTimeout(() => {
      setItems((prevItems: any) => {
        const newItems = [...prevItems, ...data.slice(prevItems.length, prevItems.length + 10)];
        if (props.setLoadingMore) props.setLoadingMore(false);
        return newItems;
      });
    }, 500); // Simulasi delay agar loader terlihat
  };

  async function getListBillerPG(loadMore = false) {
    if (loadingSelectPG) return; // Prevent multiple simultaneous calls
    try {
      setLoadingSelectPG(true);
      const newOffset = loadMore ? pgPagination.offset + pgPagination.limit : 0;

      const response = await axios.get('/master-pg/filter', {
        params: {
          limit: pgPagination.limit,
          offset: newOffset,
          name: debouncedPgName,
        },
      });

      const pg_list = response.data;
      const total = pg_list.total || 0;

      // Check if we've reached the end based on total count
      const hasMore = newOffset + pg_list.data.length < total;

      if (loadMore) {
        // Append to existing options
        setOptionsDataPaymentGateway((prevOptions) => {
          const newPGs = pg_list.data.map((pg: MasterPG) => ({
            label: pg.name,
            value: pg.id,
          }));

          // Combine and deduplicate
          const combinedOptions = [...prevOptions, ...newPGs];
          return Array.from(new Map(combinedOptions.map((item) => [item.value, item])).values());
        });
      } else {
        // Replace existing options
        setOptionsDataPaymentGateway(
          Array.from(
            new Set(
              pg_list.data.map((pg: MasterPG) => ({
                label: pg.name,
                value: pg.id,
              }))
            )
          )
        );
      }

      // Update pagination state with total
      setPgPagination({
        ...pgPagination,
        offset: newOffset,
        hasMore,
        total,
      });
    } catch (err: any) {
      toast({
        description: err.response?.data?.toString() || 'An error occurred',
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingSelectPG(false);
      if (!loadMore) {
        setLoadingSearch(false);
      }
    }
  }

  async function getListTrx(loadMore = false) {
    if (!loadMore) {
      setLoading(true);
    }

    try {
      const newOffset = loadMore ? trxPagination.offset + trxPagination.limit : 0;
      const response = await axios.get('/assign-payment-method-filter', {
        params: {
          limit: trxPagination.limit,
          offset: newOffset,
          type: 'TRANSACTION',
          q: debouncedSearch,
          pg_id: pg,
        },
      });

      const responseData = response.data;
      const total = responseData.total || 0;
      const response_data = responseData.data;

      // Check if we've reached the end based on total count
      const hasMore = newOffset + response_data.length < total;

      if (loadMore) {
        // Append to existing data
        setListAvailablePR((prevList) => {
          const combinedList = [...prevList, ...response_data];
          return combinedList;
        });

        // Update sorted data
        setSortedDataAvailablePR((prevSorted) => {
          const newSortedData = sortDataGroup([...prevSorted, ...response_data]);
          setItems((prevItems) => [
            ...prevItems,
            ...newSortedData.slice(prevItems.length, prevItems.length + 10),
          ]);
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
        total,
      });

      console.log('Total items:', total, 'Has more:', hasMore);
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

  // Function to load more payment gateways
  function loadMorePG() {
    if (pgPagination.hasMore && !loadingSelectPG) {
      getListBillerPG(true);
    }
  }

  useEffect(() => {
    getListTrx();
  }, [pg, debouncedSearch]);

  useEffect(() => {
    console.log('debouncedPgName changed:', debouncedPgName);

    setPgPagination((prev) => ({
      ...prev,
      offset: 0,
      hasMore: true,
      total: 0,
    }));

    getListBillerPG(false);
  }, [debouncedPgName]);

  return (
    <Flex direction={'column'} p={'24px 24px'} gap={'16px'}>
      <Flex justify={'space-between'}>
        <Flex direction={'row'} gap={'8px'}>
          <XForm
            gap={'8px'}
            forms={[
              {
                key: 'account_number',
                placeholder: 'Search bank name ...',
                type: 'text',
                value: search,
                onChange: setSearch,
              },
            ]}
          />
          <XForm
            gap={'8px'}
            forms={[
              {
                key: 'select_pg',
                type: 'dropdown',
                value: pg,
                placeholder: 'Select PG...',
                isClearable: true,
                options: optionsDataPaymentGateway,
                onChange: (value: number) => {
                  if (!value) {
                    setPgName('');
                  }
                  setPg(value);
                  setIsSelecting(true);
                },
                onInputChange: (inputValue: string) => {
                  setPgName(inputValue);
                },
                onMenuScrollToBottom: loadMorePG,
              },
            ]}
          />
        </Flex>
        <AButton bgColor={'#2394E5'} onClick={props.onSubmit} disabled={props.loading}>
          <Text mr={2}>Submit Channel</Text>
          {(props.loading || props.loading_submit) && <Spinner />}
        </AButton>
      </Flex>
      <Flex
        bg={'rgba(247, 247, 247, 1)'}
        p={4}
        direction={'column'}
        gap={'16px'}
        position="relative"
      >
        {(loading || props.loading || loading_search) && (
          <Flex direction={'column'} align={'center'}>
            <Spinner />
          </Flex>
        )}

        {!loading && !props.loading && !loading_search && (
          <Flex direction={'column'}>
            <Flex direction={'column'}>
              <InfiniteScroll
                dataLength={items.length}
                next={fetchMoreData}
                hasMore={hasMore}
                height={hasMore ? '60vh' : 0}
                loader={null}
              >
                <Accordion allowToggle>
                  {items.map((assign_pr: AssignPaymentMethod, index: number) => {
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
                          pra={props.merchant?.list_payment_resources_access.find(
                            (pra: PaymentResourceAccess) =>
                              pra.assign_payment_method.id === assign_pr.id
                          )}
                          key={assign_pr.id}
                          onSubmit={props.onSubmit}
                          selected={props.selectedIds?.includes(assign_pr.id)}
                          onSelect={(
                            transferItem: TransactionServiceItemRequest,
                            selected: boolean
                          ) => {
                            props.onSelected && props.onSelected(transferItem, selected);
                          }}
                        />
                      </Flex>
                    );
                  })}
                </Accordion>
              </InfiniteScroll>
              {props.loadingMore && (
                <Flex
                  position="absolute"
                  left={0}
                  right={0}
                  bottom={0}
                  justify="center"
                  align="center"
                  py={4}
                  zIndex={10}
                  pointerEvents="none"
                >
                  <Spinner boxSize="32px" color="blue.500" />
                </Flex>
              )}
            </Flex>
          </Flex>
        )}
      </Flex>
    </Flex>
  );
}
