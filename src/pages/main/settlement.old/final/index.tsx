import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { currencyFormatter } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination, openExcelBuffer } from '@/util';
import { Flex, Image, Skeleton, Text } from '@chakra-ui/react';
import axios from 'axios';
import { Settlement } from 'data-design/src/entity/Settlement.entity';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, initAuthorizationToken, useTokenCookie, WithAdminPageProps } from '../../../../../cookies.util';
import { TableFinalSettlementFilter } from '@/components/table-search-filter/TableFinalSettlementFilter';
export const getServerSideProps = generateGetServerSideProps('Daftar Settlement');

export default function (props: WithAdminPageProps) {
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [list_settlement, setListSettlement] = useState<IPagination<Settlement>>({
    total: 0,
    data: []
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(list_settlement.total / limit);
  const [range_date, setRangeDate] = useState<Date[]>([new Date(), new Date()]);
  const [loading_submit, setLoadingSubmit] = useState<boolean>(false);
  const [q, setQ] = useState<string>('');

  async function getListSettlement() {
    setLoading(true);
    try {
      const currentDate = moment().format('YYYY-MM-DD');
      setListSettlement((await axios.get('/settlement', {
        params: {
          limit,
          offset: page * limit,
          start_date: `${currentDate} 00:00:00`,
          end_date: `${currentDate} 23:59:59`,
          q: q
          // start_date: moment(range_date[0]).format('YYYY-MM-DD 00:00:00'),
          // end_date: moment(range_date[1]).format('YYYY-MM-DD 23:59:59'),
        }
      })).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function search() {
    setLoading(true);
    try {
      console.log('q from index: ' + q)
      setListSettlement((await axios.get('/settlement', {
        params: {
          limit,
          offset: page * limit,
          start_date: moment(range_date[0]).format('YYYY-MM-DD 00:00:00'),
          end_date: moment(range_date[1]).format('YYYY-MM-DD 23:59:59'),
          q: q
        }
      })).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function exportSettlement() {
    setLoading(true);
    try {
      const data = await axios.get('/settlement-export', {
        params: {
          start_date: moment(range_date[0]).format('YYYY-MM-DD 00:00:00'),
          end_date: moment(range_date[1]).format('YYYY-MM-DD 23:59:59'),
          q: q
        }, responseType: 'arraybuffer'
      })
      console.log(data)
      openExcelBuffer(data.data, `Settlement List ${moment().toISOString()}`)
    } catch (err: any) {
      alert(err.toString())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getListSettlement();
  }, [page, limit]);

    return (
        <TemplateAuth
            admin={props.admin}>
            <Flex
                direction={'column'}
                gap={'20px'}>
                <PageStep
                    items={[{
                        label: 'Settlement'
                    }]} />
                <Flex
                    justify={'space-between'}>
                    <Text
                        fontSize={'1.9em'}
                        fontWeight={900}>
                        Settlement Process Done
                    </Text>
                </Flex>
                <Flex
                    borderRadius={'12px'}
                    bg={'#FFF'}
                    p={'18px'}
                    direction={'column'}
                    gap={'12px'}>
                    <Flex
                        p={'12px'}
                        justify={'space-between'}
                        align={'center'}>
                        <TableFinalSettlementFilter
                            placeholder='Merchant name'
                            query={q}
                            onQueryChange={(q) => { setQ(q) }}
                            // onQueryChange={setQ}
                            selectedRangeDate={range_date}
                            onSelectedRangeDate={setRangeDate}
                            loading={loading_submit}
                            onSubmit={search} />
                        <AButton isLoading={loading} onClick={exportSettlement} borderColor={'#E70000'} borderWidth={'1px'} bgColor={'white'} color={'#E70000'}>
                            Export
                        </AButton>
                    </Flex>
                    <XTable loading={loading} data={{
                        onRowClick(row: Settlement) {
                          window.location.href = `/main/settlement/${row.id}?name=${row.merchant?.name.trim()}`;
                        },
                        header: [
                            {
                                label: 'Merchant Name',
                                key: 'merchant_id',
                                renderValue: (value) => {
                                    return value.merchant?.name
                                }
                            }, {
                                label: 'Settled Date',
                                key: 'created_at',
                                renderValue: (value) => {
                                    const date = new Date(value.created_at);
                                    const addLeadingZero = (number: any) => {
                                        return number < 10 ? '0' + number : number;
                                    };
                                    const day = addLeadingZero(date.getDate());
                                    const month = addLeadingZero(date.getMonth() + 1); // Perhatikan bahwa bulan dimulai dari 0
                                    const year = date.getFullYear();
                                    const formattedDate = `${day}-${month}-${year}`;

                                    return formattedDate;
                                }
                            }, {
                                label: 'Amount',
                                key: 'total_amount',
                                renderValue: (value) => {
                                    return new Intl.NumberFormat('id-ID', {
                                        style: 'currency',
                                        currency: 'IDR',
                                    }).format(value.total_amount);
                                }
                            }, {
                                label: 'Channel Fee',
                                key: 'total_channel_fee',
                                renderValue: (value) => {
                                    if (value.total_channel_fee){
                                        return new Intl.NumberFormat('id-ID', {
                                            style: 'currency',
                                            currency: 'IDR',
                                        }).format(value.total_channel_fee);
                                    } else {
                                        return 'Rp. 0';
                                    }
                                }
                            }, {
                                label: 'Settle Amount',
                                key: 'total_amount',
                                renderValue: (value) => {
                                    return new Intl.NumberFormat('id-ID', {
                                        style: 'currency',
                                        currency: 'IDR',
                                    }).format(value.total_amount - (value.total_channel_fee ? value.total_channel_fee : 0));
                                }
                            }
                        ],
                        data: list_settlement.data
                    }} />
                    <Pagination
                        page={page}
                        numberOfPages={total_page}
                        limit={limit}
                        onLimitChange={setLimit}
                        onPageChange={setPage} />
                </Flex>
            </Flex>
        </TemplateAuth>
    );
}
