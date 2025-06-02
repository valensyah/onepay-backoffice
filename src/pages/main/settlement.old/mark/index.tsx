import { AButton } from '@/components/button/AButton';
import { DashboardCard } from '@/components/dashboard-card/DashboardCard';
import { XForm } from '@/components/form/XForm';
import { currencyFormatter } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { SettlementTabelFooter } from '@/components/settlement-table-footer/SettlementTabelFooter';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableMarkSettlementFilter } from '@/components/table-search-filter/TableMarkSettlementFilter';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination, openExcelBuffer } from '@/util';
import { Flex, Image, Skeleton, Text } from '@chakra-ui/react';
import axios from 'axios';
import { AvailablePaymentMethod } from 'data-design/src/entity/AvailablePaymentMethod.entity';
import { Merchant, MerchantType } from 'data-design/src/entity/Merchant.entity';
import { PaymentResourceAccess } from 'data-design/src/entity/PaymentResourceAccess.entity';
import { Transaction } from 'data-design/src/entity/Transaction.entity';
import _ from 'lodash';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, initAuthorizationToken, useTokenCookie, WithAdminPageProps } from '../../../../../cookies.util';
export const getServerSideProps = generateGetServerSideProps('Daftar Transaksi');

interface GroupTransaction {
  merchant: Merchant
  list_transaction: Transaction[]
}

interface SettlementItem {
  trx_id: string | number
}

export default function(props: WithAdminPageProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [loading_submit, setLoadingSubmit] = useState<boolean>(false);
  const [range_date, setRangeDate] = useState<Date[]>([new Date(), new Date()]);
  const [selected_payment_method_id, setSelectedPaymentMethodID] = useState<number | null>(null);
  const [selected_merchant_id, setSelectedMerchantID] = useState<number | null>(null);
  const [list_payment_method, setListPaymentMethod] = useState<AvailablePaymentMethod[]>([]);
  const [list_merchant, setListMerchant] = useState<Merchant[]>([]);
  const [list_transaction, setListTransaction] = useState<Transaction[]>([]);
  const [selected_transaction, setSelectedTransaction] = useState<Transaction[]>([]);
  const group_transaction = _.groupBy(list_transaction, x => x.merchant.id);
  const list_group_transaction: GroupTransaction[] = Object.keys(group_transaction).map((id: any) => ({
    merchant: list_merchant.find((m: Merchant) => m.id == id)!,
    list_transaction: group_transaction[id]
  }));

  function getPaymentMethod(transaction: Transaction): PaymentResourceAccess | undefined {
    const list_pra: PaymentResourceAccess[] = list_merchant.find((m: Merchant) => m.id == transaction.merchant.id)?.list_payment_resources_access ?? [];
    const pm = list_pra.find((pra: PaymentResourceAccess) => pra.available_payment_method.id == transaction.type.id);
    return pm;
  }

  async function submit() {
    setLoadingSubmit(true);
    try {
      const settlement_data: SettlementItem[] = selected_transaction.map((t: Transaction) => ({
        trx_id: t.id
      }));
      await axios.post('/settlement/settlement', {
        data: settlement_data
      });
      search();
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoadingSubmit(false);
    }
  }

  async function search() {
    setLoading(true);
    try {
      setListTransaction((await axios.get('/settlement/reconcile', {
        params: {
          merchant_id: selected_merchant_id,
          payment_method_id: selected_payment_method_id,
          start_date: moment(range_date[0]).format('YYYY-MM-DD 00:00:00'),
          end_date: moment(range_date[1]).format('YYYY-MM-DD 23:59:59')
        }
      })).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function init() {
    setLoading(true);
    try {
      setListMerchant((await axios.get('/merchant', {
        params: {
          limit: Number.MAX_SAFE_INTEGER,
          only_production: true
        }
      })).data.data);
      setListPaymentMethod((await axios.get('/available-payment-method', {
        params: {
          limit: Number.MAX_SAFE_INTEGER
        }
      })).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    init();
  }, []);

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex
        display={selected_transaction.length > 0 ? 'block' : 'none'}
        zIndex={999}
        position={'fixed'}
        right={'48px'}
        bottom={'24px'}>
        <AButton
          onClick={submit}
          isLoading={loading_submit}
          fontWeight={400}>
          Process Settle
        </AButton>
      </Flex>
      <Flex
        direction={'column'}
        gap={'20px'}>
        <PageStep
          items={[{
            label: 'Settlement',
            href: '#'
          }, {
            label: 'Mark Settlement'
          }]} />
        <Flex
          justify={'space-between'}>
          <Text
            fontSize={'1.9em'}
            color='white'
            fontWeight={900}>
            Mark Settlement
          </Text>
        </Flex>
        <ShadowContainer
          p={0}>
          <Flex
            direction={'column'}
            w={'100%'}
            gap={'16px'}>
            <Flex
              p={'12px'}
              justify={'space-between'}
              align={'center'}>
              <TableMarkSettlementFilter
                selectedMerchantID={selected_merchant_id}
                selectedPaymentMethodID={selected_payment_method_id}
                selectedRangeDate={range_date}
                onSelectedMerchant={setSelectedMerchantID}
                onSelectedPaymentMethod={setSelectedPaymentMethodID}
                onSelectedRangeDate={setRangeDate}
                onSubmit={search}
                loading={loading_submit}
                listMerchant={list_merchant}
                listPaymentMethod={list_payment_method} />
            </Flex>
            {
              list_group_transaction.map((item: GroupTransaction) => (
                <Flex
                  key={item.merchant?.id ?? ''}
                  borderRadius={'12px'}
                  bg={'#FFF'}
                  direction={'column'}
                  gap={'12px'}>
                  <Text
                    fontWeight={700}
                    color={'#6E7191'}
                    fontSize={'.9em'}
                    pl={'15px'}>
                    { item.merchant?.name ?? '<no name>' }
                  </Text>
                  <XTable
                    loading={loading}
                    selected={selected_transaction}
                    onSelected={setSelectedTransaction}
                    data={{
                      header: [{
                        label: 'No',
                        key: 'index'
                      }, {
                        label: 'Trx Id',
                        key: 'id'
                      }, {
                        label: 'Payment Type',
                        key: 'type',
                        renderValue(item: Transaction) {
                          return item.type.available_payment_method.name;
                        }
                      }, {
                        label: 'Amount (IDR)',
                        key: 'amount',
                        renderValue(item: Transaction) {
                          return currencyFormatter.format(item.amount);
                        }
                      }, {
                        label: 'Fee company (IDR)',
                        key: 'amount',
                        renderValue(item: Transaction) {
                          return currencyFormatter.format(getPaymentMethod(item)?.fee ?? 0);
                        }
                      }, {
                        label: 'Net Amount (IDR)',
                        key: 'amount',
                        renderValue(item: Transaction) {
                          return currencyFormatter.format(item.amount - (getPaymentMethod(item)?.fee ?? 0));
                        }
                      }],
                      data: item.list_transaction
                    }}
                    footer={
                      <SettlementTabelFooter
                        totalAmount={item.list_transaction.reduce((acc: number, trx: Transaction) => acc + +trx.amount, 0)}
                        totalFeecompany={item.list_transaction.reduce((acc: number, trx: Transaction) => acc + +(getPaymentMethod(trx)?.fee ?? 0), 0)}
                        totalNetAmount={item.list_transaction.reduce((acc: number, trx: Transaction) => acc + +trx.amount - +(getPaymentMethod(trx)?.fee ?? 0), 0)} />
                    }
                  />
                </Flex>
              ))
            }
          <br/>
          </Flex>
        </ShadowContainer>
      </Flex>
      <br/><br/>
    </TemplateAuth>
  );
}
