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
import { Disbursement } from 'data-design/src/entity/Disbursement.entity';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, initAuthorizationToken, useTokenCookie, WithAdminPageProps } from '../../../../cookies.util';
import { TableFinalSettlementFilter } from '@/components/table-search-filter/TableFinalSettlementFilter';
export const getServerSideProps = generateGetServerSideProps('Daftar Disbursement');

interface DistData extends Disbursement {
  no?: number,
  transaction_amount?: number,
  fee?: number,
  aditional_fee?: number,
  net_amount?: number,
  done_date?: Date
}

interface SearchParam {
  q?: string,
  start_date?: string,
  end_date?: string,
  limit?: number,
  offset?: number
}

export default function (props: WithAdminPageProps) {
    const [loading_download, setLoadingDownload] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [list_disbursement, setListDisbursement] = useState<IPagination<DistData>>({
        total: 0,
        data: []
    });
    const [page, setPage] = useState<number>(0);
    const [limit, setLimit] = useState<number>(10);
    const total_page = Math.ceil(list_disbursement.total / limit);
    const [range_date, setRangeDate] = useState<Date[]>([new Date(), new Date()]);
    const [loading_submit, setLoadingSubmit] = useState<boolean>(false);
    const [q, setQ] = useState<string>('');

    async function getListDisbursement() {
        setLoading(true);
        try {
            const params: SearchParam = {}
            params.limit = limit
            params.offset = page * limit

            if(q?.length > 0) { params.q = q}

            const sd = moment(range_date[0]).format('YYYY-MM-DD 00:00:00')
            const ed = moment(range_date[1]).format('YYYY-MM-DD 23:59:59')

            if(sd && ed) {
              params.start_date = sd
              params.end_date = ed
            }

            setListDisbursement((await axios.get('/disbursement', { params })).data);
        } catch (err: any) {
            alert(err?.response?.data?.toString() ?? err);
        } finally {
            setLoading(false);
        }
    }

    async function exportDisbursement() {
        setLoading(true);
        try {
            const data = await axios.get('/disbursement-export', {
                params: {
                    start_date: moment(range_date[0]).format('YYYY-MM-DD 00:00:00'),
                    end_date: moment(range_date[1]).format('YYYY-MM-DD 23:59:59'),
                    q: q
                }, responseType: 'arraybuffer'
            })
            openExcelBuffer(data.data, `Disbursement List ${moment().toISOString()}`)
        } catch (err: any) {
            alert(err.toString())
        } finally {
            setLoading(false)
        }
    }

    // useEffect(() => {
    //     search();
    // }, [page, limit, q]);
    useEffect(() => {
        getListDisbursement();
    }, [page, limit]);

    return (
        <TemplateAuth
            admin={props.admin}>
            <Flex
                direction={'column'}
                gap={'20px'}>
                <PageStep
                    items={[{
                        label: 'Disbursement'
                    }]} />
                <Flex
                    justify={'space-between'}>
                    <Text
                        fontSize={'1.9em'}
                        fontWeight={900}>
                        Disbursement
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
                            onSubmit={getListDisbursement} />

                        <AButton isLoading={loading} onClick={exportDisbursement} borderColor={'#E70000'} borderWidth={'1px'} bgColor={'white'} color={'#E70000'}>
                            Export
                        </AButton>
                    </Flex>
                    <XTable loading={loading} data={{
                        onRowClick(row: DistData) {
                            window.location.href = `/main/disbursement/${row.id}?name=${row.merchant?.name}`;
                        },
                        header: [
                            {
                                label: 'Merchant Name',
                                key: 'merchant_id',
                                renderValue: (value) => {
                                    return value.merchant?.name
                                }
                            }, {
                                label: 'Disburse Date',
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
                                label: 'Disburse Done Date',
                                key: 'done_date',
                                renderValue: (value) => {
                                    const date = new Date(value.done_date);
                                    const addLeadingZero = (number: any) => {
                                        return number < 10 ? '0' + number : number;
                                    };
                                    const day = addLeadingZero(date.getDate());
                                    const month = addLeadingZero(date.getMonth() + 1); // Perhatikan bahwa bulan dimulai dari 0
                                    const year = date.getFullYear();
                                    const formattedDate = `${day}-${month}-${year}`;

                                    return value.done_date ? formattedDate : '-';
                                }
                            }, {
                                label: 'Receiver Bank',
                                key: 'bank_name'
                            }, {
                                label: 'Account Number',
                                key: 'bank_account_number'
                            }, {
                                label: 'Amount',
                                key: 'transaction_amount',
                                renderValue: (value) => {
                                    const output = new Intl.NumberFormat('id-ID', {
                                        style: 'currency',
                                        currency: 'IDR',
                                    }).format(value.transaction_amount);

                                    return (<Text align='right'>{output}</Text>)
                                }
                            }, {
                              label: 'Fee',
                              key: 'fee',
                              renderValue: (value) => {
                                  const output = new Intl.NumberFormat('id-ID', {
                                      style: 'currency',
                                      currency: 'IDR',
                                  }).format(value.fee);

                                  return (<Text align='right'>{output}</Text>)
                              }
                            }, {
                              label: 'Aditional Fee',
                              key: 'aditional_fee',
                              renderValue: (value) => {
                                  const output = new Intl.NumberFormat('id-ID', {
                                      style: 'currency',
                                      currency: 'IDR',
                                  }).format(value.aditional_fee);

                                  return (<Text align='right'>{output}</Text>)
                              }
                            }, {
                                label: 'Bank Transfer Fee',
                                key: 'disbursement_fee',
                                renderValue: (value) => {
                                    const output = new Intl.NumberFormat('id-ID', {
                                        style: 'currency',
                                        currency: 'IDR',
                                    }).format(value.disbursement_fee);

                                    return (<Text align='right'>{output}</Text>)
                                }
                            }, {
                              label: 'Net Amount',
                              key: 'net_amount',
                              renderValue: (value) => {
                                  const output = new Intl.NumberFormat('id-ID', {
                                      style: 'currency',
                                      currency: 'IDR',
                                  }).format(value.net_amount);

                                  return (<Text align='right'>{output}</Text>)
                              }
                            }, {
                              label: 'Status',
                              key: 'status'
                            }
                        ],
                        data: list_disbursement.data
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