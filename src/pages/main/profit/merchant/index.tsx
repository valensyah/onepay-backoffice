import { AButton } from '@/components/button/AButton';
import { XInputRangeDate } from '@/components/form/input/XInputRangeDate';
import { XInputSelect } from '@/components/form/input/XInputSelect';
import { XInputText } from '@/components/form/input/XInputText';
import { OptionData } from '@/components/form/interface';
import { formatRupiah } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { DateRangeFilter } from '@/components/table-search-filter/DateRangeFilter';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { defaultErrorToastProps, IPagination } from '@/util';
import {
  Flex,
  Image,
  Text,
  useToast,
  Modal,
  ModalContent,
  ModalOverlay,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Tag,
  TagLabel,
  TagCloseButton,
} from '@chakra-ui/react';
import axios from 'axios';
import { MasterPG } from 'data-design/src/entity/MasterPG.entity';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import { PartnerManagement } from 'data-design/src/entity/PartnerManagement.entity';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../../cookies.util';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { OnModalReady } from '@/components/modal/ModalInfo';
import { useDebounce } from 'use-debounce';

export const getServerSideProps = generateGetServerSideProps('profit');

export interface ProfitMerchant {
  merchant_id: number;
  merchant_name: string;
  profit_company: number;
  profit_partner: number;
  profit_third_party: number;
  profit_aggregator: number;
  profit_team: number;
  cashback_third_party: number;
  transaction_count: number;
}

export namespace MerchantData {
  export interface SummaryMerchant {
    verified_merchant: number;
    basic_merchant: number;
    inactive_merchant: number;
  }
}

export default function (props: WithAdminPageProps) {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const toast = useToast();
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingMid, setLoadingMid] = useState<boolean>(false);
  const [list_profit_merchant, setListProfitMerchant] = useState<IPagination<Merchant>>({
    total: 0,
    data: [],
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
  const [progressExport, setProgressExport] = useState<number>(0);
  const total_page = Math.ceil(list_profit_merchant.total / limit);

  const [q, setQ] = useState<string>('');

  const [range_date, setRangeDate] = useState<Date[]>(() => {
    const currentMonthStart = moment().startOf('month');
    const currentMonthEnd = moment().endOf('month');

    const isApril2024 = currentMonthStart.isSame('2024-04', 'month');
    if (isApril2024) {
      return [
        moment('2024-04-08').toDate(), // April 8th, 2024
        currentMonthEnd.toDate(), // End of current month
      ];
    } else {
      return [
        currentMonthStart.toDate(), // Start of current month
        currentMonthEnd.toDate(), // End of current month
      ];
    }
  });

  const [queryTypeProfitMerchant, setQueryTypeProfitMerchant] = useState<string>('');
  const [optionsTypeProfitMerchant] = useState<OptionData[]>([
    {
      label: 'Partner',
      value: 'PARTNER',
    },
    {
      label: 'Aggregator',
      value: 'AGGREGATOR',
    },
    {
      label: 'Team',
      value: 'TEAM',
    },
  ]);

  const [partner, setPartner] = useState<IPagination<PartnerManagement>>({
    total: 0,
    data: [],
  });
  const [pg, setPG] = useState<MasterPG[]>([]);
  const [optionsPartner, setOptionsPartner] = useState<{ label: string; value: string }[]>([]);
  const [querySelectPartner, setQuerySelectPartner] = useState<string>('');
  const [optionsPG, setOptionsPG] = useState<{ label: string; value: string }[]>([]);
  const [querySelectPG, setQuerySelectPG] = useState<string>('');

  // Advanced filter modal state
  const [isAdvancedFilterOpen, setIsAdvancedFilterOpen] = useState<boolean>(false);

  // Temporary states for advanced filter
  const [tempQuerySelectPartner, setTempQuerySelectPartner] = useState<string>('');
  const [tempRangeDate, setTempRangeDate] = useState<Date[]>([]);
  const [tempPg, setTempPg] = useState<number[]>([]);
  const [tempSelectedPgList, setTempSelectedPgList] = useState<{ label: string; value: string }[]>(
    []
  );
  const [pgList, setPGList] = useState<{ label: string; value: string }[]>([]);
  const [midName, setMidName] = useState<string[]>([]);
  const [tempSelectedMidList, setTempSelectedMidList] = useState<{ label: string; value: string }[]>([]);
  const [optionsMid, setOptionsMid] = useState<{ label: string; value: string }[]>([]);
  const [querySelectMid, setQuerySelectMid] = useState<string>('');
  const [midList, setMidList] = useState<{ label: string; value: string }[]>([]);
  const [midPagination, setMidPagination] = useState({
    hasMore: false,
    limit: 10,
    offset: 0
  });
  const [queryMid, setQueryMid] = useState<string>('');
  const [debouncedMid] = useDebounce(queryMid, 500);

  async function getListProfitMerchant() {
    setLoading(true);
    const partner_id = querySelectPartner ? Number(querySelectPartner) : null;

    if (tempPg.length === 0) {
      setListProfitMerchant({
        total: 0,
        data: [],
      });
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get('/profit-merchant', {
        params: {
          limit,
          offset: page * limit,
          start_date: moment(range_date[0]).format('YYYY-MM-DD'),
          end_date: moment(range_date[1]).format('YYYY-MM-DD'),
          q: q,
          partner_id: partner_id,
          pg_id: tempPg,
          mid: midName,
        },
      });

      setListProfitMerchant(response.data);
    } catch (err: any) {
      toast({
        description: err.response?.data?.toString() || 'Error fetching data',
        ...defaultErrorToastProps,
      });
      setListProfitMerchant({
        total: 0,
        data: [],
      });
    } finally {
      setLoading(false);
      setIsLoadedDataInit(true);
    }
  }

  async function getPartnerList() {
    setLoading(true);

    try {
      const response = await axios.get('/partner-filter');
      setPartner(response.data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function getPG() {
    setLoading(true);
    try {
      const response = await axios.get('/master-pg/filter', {
        params: {
          limit: 9999,
          offset: 0,
        },
      });
      setPG(response.data.data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function getMidList(searchQuery = '') {
    setLoadingMid(true);
    try {
      const response = (await axios.get('/mid-filter', {
        params: {
          limit: 10,
          offset: 0,
          search: searchQuery
        },
      })).data;

      if (!response) return;

      const map_mid_list = response.data?.map((item: any) => {
        return { label: item.mid, value: item.mid }
      }) || [];

      setMidPagination({
        hasMore: response.data?.length === 10,
        limit: 10,
        offset: 0
      })
      setMidList([...map_mid_list]);
    } catch (err: any) {
      console.error('Error fetching MID list:', err);
      setMidList([]);
    } finally {
      setLoadingMid(false);
    }
  }

  async function getMidListScroll() {
    if (!midPagination.hasMore || loadingMid) {
      return;
    }

    setLoadingMid(true);
    try {
      const newOffset = midPagination.offset + midPagination.limit;
      const response = (await axios.get('/mid-filter', {
        params: {
          limit: midPagination.limit,
          offset: newOffset,
          search: debouncedMid
        }
      })).data;

      if (!response || !response.data || response.data.length === 0) {
        setMidPagination(prev => ({
          ...prev,
          hasMore: false
        }));
        return;
      }

      const map_mid_list = response.data.map((item: any) => {
        return { label: item.mid, value: item.mid }
      });

      setMidPagination(prev => ({
        ...prev,
        hasMore: response.data.length === prev.limit,
        offset: newOffset
      }));

      setMidList(prev => [...prev, ...map_mid_list]);
    } catch (err: any) {
      console.error('Error fetching more MID:', err);
      setMidPagination(prev => ({
        ...prev,
        hasMore: false
      }));
    } finally {
      setLoadingMid(false);
    }
  }

  async function resetFilter() {
    setLoading(true);

    try {
      setQ('');
      setQuerySelectPartner('');
      setQuerySelectPG('');
      setTempPg([]);
      setTempSelectedPgList([]);
      setMidName([]);
      setTempSelectedMidList([]);
      setQueryMid('')
      const defaultRangeDate = [
        moment().startOf('month').toDate(),
        moment().endOf('month').toDate(),
      ];
      setRangeDate(defaultRangeDate);
      setTempRangeDate(defaultRangeDate);
      setPage(0);
      setIsAdvancedFilterOpen(false);
    } catch (err: any) {
      toast({
        description: err.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoading(false);
      setIsLoadedDataInit(true);
    }
  }

  async function exportList() {
    setLoading(true);

    if (!range_date[0] || !range_date[1]) {
      return;
    }

    if (moment(range_date[1]).diff(range_date[0], 'days') > 90) {
      toast({
        description: 'Date cannot over than 3 month',
        ...defaultErrorToastProps,
      });
      setLoading(false);
      return;
    }

    try {
      const totalData = list_profit_merchant.total ?? 0;
      const partner_id = tempQuerySelectPartner ? Number(tempQuerySelectPartner) : null;

      if (totalData === 0) {
        console.log(process.env.LIMIT_EXPORT_DATA ?? 25000);
        toast({
          description: 'No profit found for export.',
          ...defaultErrorToastProps,
        });
        return;
      }

      modalExport?.open();
      const limitData: number | any = process.env.LIMIT_EXPORT_DATA ?? 25000;
      const totalFile = Math.ceil(totalData / limitData);

      const take = parseInt(limitData);
      let skip = 0;

      const bufferList = [];

      for (let i = 1; i <= totalFile; i++) {
        const data = await axios.get('/profit-export-merchant', {
          params: {
            limit: take,
            offset: skip,
            start_date: moment(range_date[0]).format('YYYY-MM-DD'),
            end_date: moment(range_date[1]).format('YYYY-MM-DD'),
            q: q,
            partner_id: partner_id,
            pg_id: tempPg,
            ...(midName.length > 0 && { mid: midName.join(',') }),
          },
        });

        bufferList.push(data.data.buffer);
        skip = skip + take;
        setProgressExport((i / totalFile) * 100);
      }

      const zip = new JSZip();

      let i = 1;
      bufferList.forEach((file: any) => {
        zip.file(`Profit List Part ${i}.xlsx`, file.data);
        i = i + 1;
      });

      const content = await zip.generateAsync({ type: 'blob' });
      setTimeout(() => {
        saveAs(content, `Profit List ${moment().format('DD-MM-YYYY HH-mm-ss')}.zip`);
      }, 1000);
    } catch (err: any) {
      let errorDescription = '';
      if (err.response.data instanceof ArrayBuffer) {
        const decodedString = new TextDecoder().decode(new Uint8Array(err.response.data));
        errorDescription = decodedString;
      } else {
        errorDescription = err.response.data.toString();
      }
      toast({
        description: errorDescription,
        ...defaultErrorToastProps,
      });
    } finally {
      setTimeout(() => {
        setLoading(false);
        setProgressExport(0);
        modalExport?.close();
      }, 1000);
    }
  }

  function loadMoreMid() {
    if (midPagination.hasMore) {
      getMidListScroll();
    }
  }

  useEffect(() => {
    getPartnerList();
  }, []);

  useEffect(() => {
    getPG();
  }, []);

  useEffect(() => {
    getMidList();
  }, []);

  // Handle search debounce - reset and fetch new data
  useEffect(() => {
    if (isAdvancedFilterOpen) {
      getMidList(debouncedMid);
    }
  }, [debouncedMid, isAdvancedFilterOpen]);

  useEffect(() => {
    const partnerOption: any = [];
    partner.data.map((data: PartnerManagement) => {
      partnerOption.push({
        label: data.name,
        value: data.id,
      });
    });

    setOptionsPartner(partnerOption);
  }, [partner]);

  useEffect(() => {
    const PGOption: any = [];
    pg.map((data: MasterPG) => {
      PGOption.push({
        label: data.name,
        value: data.id,
      });
    });
    setOptionsPG(PGOption);
    setPGList(PGOption);
  }, [pg]);

  useEffect(() => {
    setOptionsMid(midList);
  }, [midList]);

  useEffect(() => {
    if (range_date.length < 2) {
      return;
    }

    const start_date = range_date[0];
    const end_date = moment(range_date[1]);
    end_date.set({ h: 23, m: 59, s: 59 });

    const diff_day = end_date.diff(start_date, 'days');

    if (diff_day >= 90) {
      toast({
        description: 'Date cannot over than 3 month',
        ...defaultErrorToastProps,
      });
      setPage(0);
      setListProfitMerchant({
        total: 0,
        data: [],
      });
      return;
    }

    setPage(0);
    getListProfitMerchant();
  }, [range_date]);

  useEffect(() => {
    if (isLoadedDataInit) {
      setPage(0);
      getListProfitMerchant();
    }
  }, [q]);

  useEffect(() => {
    if (isLoadedDataInit) {
      getListProfitMerchant();
    }
  }, [page]);

  useEffect(() => {
    if (isLoadedDataInit) {
      setPage(0);
      getListProfitMerchant();
    }
  }, [limit]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Profit',
              href: '#',
            },
            {
              label: 'Profit Merchant',
            },
          ]}
        />
        <Flex direction={'row'} justify={'space-between'}>
          <Text fontSize={'1.9em'} fontWeight={900}>
            Merchants Profit
          </Text>
          {/* <XInputRangeDate
            rightItem={
              <Image
                mr={'12px'}
                w={'20px'}
                h={'20px'}
                objectFit={'contain'}
                src={'/icons/icon-calendar.svg'}
              />
            }
            minDate={new Date('2024-04-07')}
            type={'range-date'}
            dates={range_date}
            onDateChange={setRangeDate}
            key={''}
            style={{
              paddingRight: '36px',
              width: '250px',
              background: 'white',
            }}
          /> */}
        </Flex>
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex p={'12px'} justify={'space-between'}>
              <TableSearchFilter
                query={q}
                onQueryChange={setQ}
                onDatesChange={setRangeDate}
                placeholder="Search "
                dates={range_date}
                disabledDateFilter={true}
                enableTooltip={true}
                tooltipText="Search Merchant Name"
              />
              <Flex gap={2}>
                <AButton
                  isLoading={loading}
                  bgColor={'white'}
                  color={'#2394E5'}
                  borderWidth={'1px'}
                  borderColor={'#2394E5'}
                  onClick={() => {
                    if (tempQuerySelectPartner === '' && querySelectPartner !== '') {
                      setTempQuerySelectPartner(querySelectPartner);
                    }
                    if (tempRangeDate.length === 0 && range_date.length > 0) {
                      setTempRangeDate([...range_date]);
                    }
                    if (tempPg.length === 0 && tempSelectedPgList.length === 0) {
                      const currentSelectedPgList = optionsPG.filter((pg) =>
                        tempPg.includes(Number(pg.value))
                      );
                      setTempSelectedPgList(currentSelectedPgList);
                    }
                    if (midName.length === 0 && tempSelectedMidList.length === 0) {
                      const currentSelectedMIDList = optionsMid.filter((mid) =>
                        midName.includes(mid.value)
                      );
                      setTempSelectedMidList([...currentSelectedMIDList]);
                    }
                    setIsAdvancedFilterOpen(true);
                  }}
                >
                  <Image src="/icon-filter.png" alt="Filter" width="16px" height="16px" mr={2} />
                  Advanced Filter
                </AButton>
                <AButton
                  isLoading={loading}
                  onClick={exportList}
                  bgColor={'white'}
                  color={'#2394E5'}
                  borderWidth={'1px'}
                  borderColor={'#2394E5'}
                >
                  <Image src="/icon-export.png" alt="Filter" width="16px" height="16px" mr={2} />
                  Export
                </AButton>
              </Flex>
            </Flex>

            {/* Filter Summary */}
            <Flex px={'12px'} pb={'8px'}>
              <Flex align={'center'} gap={'8px'} flexWrap={'wrap'}>
                <Text fontSize={'sm'} color={'#2394E5'} fontWeight={'900'}>
                  Filter by :
                </Text>

                {/* Date Range */}
                <Text
                  fontSize={'sm'}
                  color={'#2394E5'}
                  background={'#edf6ff'}
                  px={3}
                  py={1}
                  borderRadius={'10px'}
                  fontWeight={'700'}
                >
                  {moment(range_date[0]).format('DD MMM YYYY').toUpperCase()} -{' '}
                  {moment(range_date[1]).format('DD MMM YYYY').toUpperCase()}
                </Text>

                {/* Search */}
                {q && (
                  <Text fontSize={'sm'} color={'#2394E5'} background={'#edf6ff'} padding={'4px'} borderRadius={'5px'} fontWeight={'700'}>
                    Search: {q}
                  </Text>
                )}

                {/* Partner */}
                {querySelectPartner && (
                  <Text
                    fontSize={'sm'}
                    color={'#2394E5'}
                    background={'#edf6ff'}
                    padding={'4px'}
                    borderRadius={'5px'}
                    fontWeight={'700'}
                  >
                    {optionsPartner.find((p) => p.value === querySelectPartner)?.label ||
                      querySelectPartner}
                  </Text>
                )}

                {/* PG Names */}
                {tempSelectedPgList.map((pg, index) => (
                  <Text
                    key={pg.value}
                    fontSize={'sm'}
                    color={'#2394E5'}
                    background={'#edf6ff'}
                    padding={'4px'}
                    borderRadius={'5px'}
                    fontWeight={'700'}
                  >
                    {pg.label}
                  </Text>
                ))}

                {tempSelectedMidList.map((mid, index) => (
                  <Text
                    key={mid.value}
                    fontSize={'sm'}
                    color={'#2394E5'}
                    background={'#edf6ff'}
                    padding={'4px'}
                    borderRadius={'5px'}
                    fontWeight={'700'}
                  >
                    {mid.label}
                  </Text>
                ))}
              </Flex>
            </Flex>

            <XTable
              loading={loading}
              data={{
                onRowClick(row: any) {
                  const params = new URLSearchParams();
                  params.append('range_date', range_date?.toString() || '');
                  params.append('pg', tempPg.join(','));
                  if (querySelectPartner) {
                    params.append('partner', querySelectPartner);
                  }
                  if (midName.length > 0) {
                    params.append('mid', midName.join(','));
                  }
                  window.location.href = `/main/profit/merchant/${row.merchant_id}/?${params.toString()}`;
                },
                header: [
                  {
                    label: 'No',
                    key: 'index',
                  },
                  {
                    label: 'Merchant',
                    key: 'merchant_name',
                  },
                  {
                    label: 'Profit Onepay',
                    key: 'profit_company',
                    renderValue(trx: ProfitMerchant) {
                      return formatRupiah(trx.profit_company);
                    },
                  },
                  {
                    label: 'Profit Partner',
                    key: 'profit_partner',
                    renderValue(trx: ProfitMerchant) {
                      return formatRupiah(trx.profit_partner);
                    },
                  },
                  {
                    label: 'Profit Third Party',
                    key: 'profit_third_party',
                    renderValue(trx: ProfitMerchant) {
                      return formatRupiah(trx.profit_third_party);
                    },
                  },
                  {
                    label: 'Profit Aggregator',
                    key: 'profit_aggregator',
                    renderValue(trx: ProfitMerchant) {
                      return formatRupiah(trx.profit_aggregator);
                    },
                  },
                  {
                    label: 'Profit Team',
                    key: 'profit_team',
                    renderValue(trx: ProfitMerchant) {
                      return formatRupiah(trx.profit_team);
                    },
                  },
                  {
                    label: 'Cashback Third Party',
                    key: 'cashback_third_party',
                    renderValue(trx: ProfitMerchant) {
                      return formatRupiah(trx.cashback_third_party);
                    },
                  },
                  {
                    label: 'Total Transaction',
                    sub_label: '(success)',
                    isMergeRow: true,
                    label_item: ['Cash In', 'Cash Out'],
                    key: 'transaction_count',
                    key_item: ['cash_in', 'cash_out'],
                  },
                ],
                data: list_profit_merchant.data,
              }}
            />
            {list_profit_merchant.total == 0 && tempPg.length > 0 && (
              <Flex direction={'column'}>
                <Text fontSize={'15px'} mb={2} fontWeight={500} align={'center'} color={'#7E8587'}>
                  - Data Not Found -
                </Text>
              </Flex>
            )}
            {tempPg.length === 0 && (
              <Flex direction={'column'}>
                <Text fontSize={'15px'} mb={2} fontWeight={500} align={'center'} color={'#7E8587'}>
                  - Please Select PG First -
                </Text>
              </Flex>
            )}
            <Flex p={'12px 18px'}>
              <Pagination
                page={page}
                numberOfPages={total_page}
                limit={limit}
                onLimitChange={(newLimit) => {
                  setLimit(newLimit);
                  setPage(0);
                }}
                onPageChange={(newPage) => {
                  setPage(newPage);
                }}
              />
            </Flex>
          </Flex>
        </ShadowContainer>
      </Flex>

      <Modal
        isOpen={isAdvancedFilterOpen}
        onClose={() => {
          setIsAdvancedFilterOpen(false);
        }}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader
            borderBottom={'1px'}
            borderColor={'#D9DBE9'}
            fontSize={'16px'}
            fontWeight={700}
            color={'#6E7191'}
          >
            Advance Filter
          </ModalHeader>
          <ModalBody width="100%" p={6}>
            <Flex direction="column" gap="5px" width="100%">
              <Text fontSize="sm">Range Date</Text>
              <DateRangeFilter
                query={q}
                onQueryChange={setQ}
                onDatesChange={setTempRangeDate}
                placeholder="Search "
                dates={tempRangeDate.length > 0 ? tempRangeDate : range_date}
                enabledDropdownFilter={false}
                enableTooltip={true}
                tooltipText="Search Merchant Name"
                fullWidth={true}
              />
              {tempRangeDate.length > 0 &&
                tempRangeDate.length === 2 &&
                tempRangeDate[0] &&
                tempRangeDate[1] &&
                moment(tempRangeDate[1]).diff(tempRangeDate[0], 'days') >= 90 && (
                  <Text fontSize="xs" color="red.500" mt={1} borderColor="blue.300" pb={1}>
                    Maximum period range is 90 days
                  </Text>
                )}

              <Text fontSize="sm" marginTop={'10px'}>
                Partner
              </Text>
              <TableSearchFilter
                query={querySelectPartner}
                value={querySelectPartner}
                onQueryChange={setQuerySelectPartner}
                onDatesChange={setTempRangeDate}
                dates={tempRangeDate.length > 0 ? tempRangeDate : range_date}
                enabledDropdownFilter={true}
                placeholder={'Select Partner'}
                options={optionsPartner}
                disabledDateFilter={true}
                clearValue={querySelectPartner === ''}
                fullWidth={true}
              />

              <Text fontSize="sm" marginTop="10px">
                Multi Select PG <Text as="span" color="red.500" fontSize={"sm"}>*</Text>
              </Text>

              <Flex direction="column" gap="5px" width="100%">
                <XInputSelect
                  type={'dropdown'}
                  key={'pg-select'}
                  onChange={(value) => {
                    const selectedPg = pgList.find((pg) => pg.value === value);
                    if (selectedPg && !tempSelectedPgList.some((item) => item.value === value)) {
                      setTempSelectedPgList([...tempSelectedPgList, selectedPg]);
                      setTempPg([...tempPg, Number(selectedPg.value)]);
                    }
                  }}
                  placeholder={'Search PG...'}
                  style={{ width: '100%' }}
                  options={pgList.filter(
                    (pg) => !tempSelectedPgList.some((item) => item.value === pg.value)
                  )}
                />

                <Flex flexWrap="wrap" gap={2} mt={2}>
                  {tempSelectedPgList.map((pg) => (
                    <Tag
                      key={pg.value}
                      size="md"
                      // outlineColor={"#2394E5"}
                      borderRadius={"5px"}
                      background={"#EDF6FF"}
                      m={1}
                      px={3}
                      borderWidth={'2px'}
                      borderColor={'#2394E5'}
                    >
                      <TagLabel color={"#2394E5"}>{pg.label}</TagLabel>
                      <TagCloseButton
                        color={'#2394E5'}
                        onClick={() => {
                          setTempSelectedPgList(
                            tempSelectedPgList.filter((item) => item.value !== pg.value)
                          );
                          setTempPg(tempPg.filter((item) => item !== Number(pg.value)));
                        }}
                      />
                    </Tag>
                  ))}
                  {tempSelectedPgList.length === 0 && (
                    <Text
                      fontSize="xs"
                      color="red.500"
                    >
                      Payment Gateway selection is required
                    </Text>
                  )}
                </Flex>
              </Flex>

              <Text fontSize="sm" marginTop="10px">
                Multi Select MID
              </Text>

              <Flex direction="column" gap="5px" width="100%">
                <XInputSelect
                  type={'dropdown'}
                  key={'mid-select'}
                  onChange={(value) => {
                    const selectedMid = optionsMid.find((mid) => mid.value === value);
                    if (selectedMid && !tempSelectedMidList.some((item) => item.value === value)) {
                      setTempSelectedMidList([...tempSelectedMidList, selectedMid]);
                      setMidName([...midName, selectedMid.value])
                    }
                  }}
                  placeholder={'Search MID...'}
                  style={{ width: '100%' }}
                  options={optionsMid.filter(
                    (mid) => !tempSelectedMidList.some((item) => item.value === mid.value)
                  )}
                  onMenuScrollToBottom={loadMoreMid}
                  onInputChange={setQueryMid}
                />

                <Flex flexWrap="wrap" gap={2} mt={2}>
                  {tempSelectedMidList.map((mid) => (
                    <Tag
                      key={mid.value}
                      size="md"
                      borderRadius={"5px"}
                      background={"#EDF6FF"}
                      m={1}
                      px={3}
                      borderWidth={'2px'}
                      borderColor={'#2394E5'}
                    >
                      <TagLabel color={"#2394E5"}>{mid.label}</TagLabel>
                      <TagCloseButton
                        color={'#2394E5'}
                        onClick={() => {
                          setTempSelectedMidList(
                            tempSelectedMidList.filter((item) => item.value !== mid.value)
                          );
                          setMidName(midName.filter((item) => item !== (mid.value)));
                        }}
                      />
                    </Tag>
                  ))}
                </Flex>
              </Flex>
            </Flex>
          </ModalBody>
          <ModalFooter>
            <Flex gap="12px" justify="flex-end" w="100%">
              <Button
                rounded={20}
                borderWidth={'1px'}
                background={'white'}
                color={'#000'}
                borderColor={'#cccccc'}
                onClick={() => {
                  resetFilter();
                }}
              >
                Reset
              </Button>
              <Button
                rounded={20}
                colorScheme="blue"
                isDisabled={
                  tempSelectedPgList.length === 0 ||
                  (tempRangeDate.length > 0 &&
                    (tempRangeDate.length < 2 ||
                      !tempRangeDate[0] ||
                      !tempRangeDate[1] ||
                      moment(tempRangeDate[1]).diff(tempRangeDate[0], 'days') >= 90))
                }
                onClick={() => {
                  // Apply all temporary filters to actual states
                  if (tempRangeDate.length > 0) {
                    setRangeDate(tempRangeDate);
                  }
                  setPage(0);
                  getListProfitMerchant();
                  setIsAdvancedFilterOpen(false);
                }}
              >
                Apply Filter
              </Button>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </TemplateAuth>
  );
}
