import { XInputRangeDate } from '@/components/form/input/XInputRangeDate';
import { OptionData } from '@/components/form/interface';
import { currencyFormatter } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { defaultErrorToastProps, IPagination } from '@/util';
import { Flex, Image, Text, useToast } from '@chakra-ui/react';
import axios from 'axios';
import { MasterPG } from 'data-design/src/entity/MasterPG.entity';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import { PartnerManagement } from 'data-design/src/entity/PartnerManagement.entity';
import moment from 'moment';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../../cookies.util';

export const getServerSideProps = generateGetServerSideProps(
  'Profit Merchant',
);

export interface ProfitMerchant {
  merchant_id: number;
  merchant_name: string;
  profit_egate: number;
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
  const [list_profit_merchant, setListProfitMerchant] = useState<
    IPagination<Merchant>
  >({
    total: 0,
    data: [],
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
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

  const [queryTypeProfitMerchant, setQueryTypeProfitMerchant] =
    useState<string>('');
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
  const [optionsPartner, setOptionsPartner] = useState<
    { label: string; value: string }[]
  >([]);
  const [querySelectPartner, setQuerySelectPartner] = useState<string>('');
  const [optionsPG, setOptionsPG] = useState<
    { label: string; value: string }[]
  >([]);
  const [querySelectPG, setQuerySelectPG] = useState<string>('');
  async function getListProfitMerchant() {
    setLoading(true);
    const partner_id = querySelectPartner ? Number(querySelectPartner) : null;
    const pg_id = querySelectPG ? Number(querySelectPG) : null;
    try {
      const response = await axios.get('/profit-merchant', {
        params: {
          limit,
          offset: page * limit,
          start_date: moment(range_date[0]).format('YYYY-MM-DD'),
          end_date: moment(range_date[1]).format('YYYY-MM-DD'),
          q: q,
          type_profit: queryTypeProfitMerchant,
          partner_id: partner_id,
          pg_id: pg_id,
        },
      });

      setListProfitMerchant(response.data);
    } catch (err: any) {
      if (pg_id) {
        alert(err.response.data.toString());
      }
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
      const response = await axios.get('/partner');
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
      const response = await axios.get('/master-pg');
      setPG(response.data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    getPartnerList();
  }, []);
  useEffect(() => {
    getPG();
  }, []);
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
  }, [pg]);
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
  }, [page, limit, q, queryTypeProfitMerchant, querySelectPartner]);

  useEffect(() => {
    if (isLoadedDataInit) {
      if (!querySelectPG) {
        setQ('');
        setQueryTypeProfitMerchant('');
        setQuerySelectPartner('');
        setQuerySelectPG('');
      }
      setPage(0);
      getListProfitMerchant();
    }
  }, [querySelectPG]);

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
          <XInputRangeDate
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
          />
        </Flex>
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex p={'12px'} align={'center'} gap={'10px'}>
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
              {/* <TableSearchFilter
                query={queryTypeProfitMerchant}
                onQueryChange={setQueryTypeProfitMerchant}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={'Select type profit'}
                options={optionsTypeProfitMerchant}
                disabledDateFilter={true}
                clearValue={queryTypeProfitMerchant === ''}
              /> */}
              <TableSearchFilter
                query={querySelectPartner}
                onQueryChange={setQuerySelectPartner}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={'Select partner'}
                options={optionsPartner}
                disabledDateFilter={true}
                clearValue={querySelectPartner === ''}
              />
              <TableSearchFilter
                query={querySelectPG}
                onQueryChange={setQuerySelectPG}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={'Select PG'}
                options={optionsPG}
                disabledDateFilter={true}
                clearValue={querySelectPG === ''}
              />
            </Flex>
            <XTable
              loading={loading}
              data={{
                onRowClick(row: any) {
                  window.location.href = `/main/profit/merchant/${row.merchant_id}/?range_date=${range_date}&pg=${querySelectPG}`;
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
                    key: 'profit_onepay',
                    renderValue(trx: ProfitMerchant) {
                      return currencyFormatter.format(trx.profit_egate);
                    },
                  },
                  {
                    label: 'Profit Partner',
                    key: 'profit_partner',
                    renderValue(trx: ProfitMerchant) {
                      return currencyFormatter.format(trx.profit_partner);
                    },
                  },
                  {
                    label: 'Profit Third Party',
                    key: 'profit_third_party',
                    renderValue(trx: ProfitMerchant) {
                      return currencyFormatter.format(trx.profit_third_party);
                    },
                  },
                  {
                    label: 'Profit Aggregator',
                    key: 'profit_aggregator',
                    renderValue(trx: ProfitMerchant) {
                      return currencyFormatter.format(trx.profit_aggregator);
                    },
                  },
                  {
                    label: 'Profit Team',
                    key: 'profit_team',
                    renderValue(trx: ProfitMerchant) {
                      return currencyFormatter.format(trx.profit_team);
                    },
                  },
                  {
                    label: 'Cashback Third Party',
                    key: 'cashback_third_party',
                    renderValue(trx: ProfitMerchant) {
                      return currencyFormatter.format(trx.cashback_third_party);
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
            {list_profit_merchant.total == 0 && querySelectPG !== '' && (
              <Flex direction={'column'}>
                <Text
                  fontSize={'15px'}
                  mb={2}
                  fontWeight={500}
                  align={'center'}
                  color={'#7E8587'}
                >
                  - Data Not Found -
                </Text>
              </Flex>
            )}
            {querySelectPG === '' && (
              <Flex direction={'column'}>
                <Text
                  fontSize={'15px'}
                  mb={2}
                  fontWeight={500}
                  align={'center'}
                  color={'#7E8587'}
                >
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
    </TemplateAuth>
  );
}
