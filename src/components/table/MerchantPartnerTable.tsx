import { IPagination, openExcelBuffer } from '@/util';
import { Flex, Select, Image, Badge } from '@chakra-ui/react';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';

import { XTable } from '@/components/table/XTable';
import { Pagination } from '@/components/pagination/Pagination';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import { useEffect, useState } from 'react';
import axios from 'axios';
import moment from 'moment';
import { AButton } from '@/components/button/AButton';

interface MerchantTableProps {
    onlyBasic?: boolean;
}

export function MerchantTable (props: MerchantTableProps) {
    const [loading, setLoading] = useState<boolean>(false);
    const [list_merchant, setListMerchant] = useState<IPagination<Merchant>>({
        total: 0,
        data: []
    });
    const [page, setPage] = useState<number>(0);
    const [limit, setLimit] = useState<number>(10);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [merchantType, setMerchantType] = useState<string>('');
    const [statusFilter, setStatusFilter] = useState<string>('');
    const [blockedFilter, setBlockedFilter] = useState<string>('');


    const total_page = Math.ceil(list_merchant.total / limit);

    const merchantTypes = [
        { id: 'LEGAL_ENTITY', name: 'Legal Entity' },
        { id: 'PERSONAL', name: 'Personal' },
    ];

    async function getListMerchant() {
        setLoading(true);
        try {
            setListMerchant((await axios.get('/merchant-partner', {
                params: {
                    limit,
                    offset: page * limit,
                    search: searchQuery || undefined,
                    businessType: merchantType || undefined,
                    status: statusFilter || undefined,
                    blockedStatus: blockedFilter === '' ? undefined : blockedFilter === 'true',
                    tab: props.onlyBasic ? 'BASIC' : 'VERIFIED'
                }
            })).data);
        } catch (err: any) {
            console.log(err.response?.data?.toString() || err.toString());
            setListMerchant({
                total: 100,
                data: []
            });
        } finally {
            setLoading(false);
        }
    }

    async function exportList() {
        setLoading(true);
        try {
            const res = await axios.get('/merchant-partner-export', {
                params: {
                    limit: 1000,
                    offset: 0,
                    search: searchQuery || undefined,
                    businessType: merchantType || undefined,
                    status: statusFilter || undefined,
                    blockedStatus: blockedFilter === '' ? undefined : blockedFilter === 'true',
                    tab: props.onlyBasic ? 'BASIC' : 'VERIFIED'
                }
            })
            openExcelBuffer(new Uint8Array(res.data.buffer.data), `Merchant List ${moment().toISOString()}`)
        } catch (err: any) {
            console.log(err.toString())
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        getListMerchant();
    }, [page, limit, searchQuery, merchantType, statusFilter, blockedFilter, props.onlyBasic]);

    return (
        <Flex
            direction={'column'}
            w={'100%'}
            gap={'12px'}>
            <Flex
                p={'12px'}
                gap={'10px'}
                align={'center'}>
                <TableSearchFilter
                    dates={[]}
                    onDatesChange={() => { }}
                    query={searchQuery}
                    onQueryChange={(query) => {
                        setSearchQuery(query);
                    }}
                    disabledDateFilter={true}
                    placeholder="Search Business, email"
                />
                <Flex>
                    <Select
                        value={merchantType}
                        onChange={(e) => setMerchantType(e.target.value)}
                    >
                        <option value="">All Type</option>
                        {merchantTypes.map((type) => (
                            <option key={type.id} value={type.id}>
                                {type.name}
                            </option>
                        ))}
                    </Select>
                </Flex>
                {props.onlyBasic && (
                    <Flex>
                        <Select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="">All Statuses</option>
                            <option value="BASIC">Basic</option>
                            <option value="WAITING_APPROVAL">Waiting Approval</option>
                            <option value="DECLINED">Declined</option>
                        </Select>
                    </Flex>
                )}
                {!props.onlyBasic && (
                    <Flex>
                        <Select
                            value={blockedFilter}
                            onChange={(e) => setBlockedFilter(e.target.value)}
                        >
                            <option value="">All Status Blocked</option>
                            <option value="true">True</option>
                            <option value="false">False</option>
                        </Select>
                    </Flex>
                )}
                <Flex flex={1} justifyContent={'flex-end'}>
                    <AButton isLoading={loading} onClick={exportList} bgColor={'white'} color={'#2394E5'}
                        borderWidth={'1px'} borderColor={'#2394E5'}>
                        <Image src="/icon-export.png" alt="Export" width="16px" height="16px" mr={2} />
                        Export
                    </AButton>
                </Flex>
            </Flex>
            <XTable loading={loading} data={{
                header: [
                    { label: 'Business Name', key: 'name' },
                    { label: 'Email', key: 'email' },
                    { label: 'Type', key: 'business_type',
                        renderValue: (row: Merchant) => {
                            if (row.status === 'PENDING') {
                                return row.business_type+' (Default)';
                            }
                            return row.business_type;
                        }
                     },
                    ...(props.onlyBasic ? [
                        {
                            label: 'Status',
                            key: 'status',
                            renderValue: (row: Merchant) => {
                                const rawStatus = row.status?.toString();
                                let displayStatus = rawStatus;
                                let colorScheme = 'gray';

                                if (rawStatus === 'PENDING') {
                                    displayStatus = 'Basic';
                                    colorScheme = 'gray';
                                } else if (['ON_IT', 'ON_MERCHANT_OPERATION', 'ON_RISK_APU_PPT'].includes(rawStatus)) {
                                    displayStatus = 'Waiting Approval';
                                    colorScheme = 'orange';
                                } else if (['DECLINED_IT', 'DECLINED_MERCHANT_OPERATION', 'DECLINED_RISK_APU_PPT'].includes(rawStatus)) {
                                    displayStatus = 'Declined Request';
                                    colorScheme = 'red';
                                }

                                return (
                                    <Badge colorScheme={colorScheme} borderRadius="full" px={3} py={1}>
                                        {displayStatus}
                                    </Badge>
                                );
                            }
                        }
                    ] : [
                        {
                            label: 'Blocked',
                            key: 'blocked',
                            renderValue: (row: Merchant) => {
                                return (row.blocked ? 'True' : 'False');
                            }
                        }
                    ]),
                    {
                        label: 'Created Date', key: 'created_at',
                        renderValue: (row: any) => {
                            return moment(row.created_at).format('DD MMMM YYYY, HH:mm');
                        }
                    },
                    {
                        label: 'Submitted Date', key: 'submit_date',
                        renderValue: (row: any) => {
                            if (!row.submit_date) return '-';
                            return moment(row.submit_date).format('DD MMMM YYYY, HH:mm');
                        }
                    },
                    ...(props.onlyBasic ?[]: [
                        {
                        label: 'Approved Date', key: 'approved_date',
                        renderValue: (row: Merchant) => {
                            if (!row.approved_date) return '-';
                            return moment(row.approved_date).format('DD MMMM YYYY, HH:mm');
                        }
                    }]),
                    {
                        label: 'Action', key: 'action',
                        renderValue: (row: Merchant) => {
                            return (
                                <Flex>
                                    <a href={`/main/merchant-partner/${row.id}`} style={{ color: '#2394E5', fontWeight: 'bold' }}>
                                        {props.onlyBasic ? 'Upgrade Merchant' : 'View'}
                                    </a>
                                </Flex>
                            );
                        }
                    }
                ],
                data: list_merchant.data
            }} />
            <Flex
                p={'12px 18px'}>
                <Pagination
                    page={page}
                    numberOfPages={total_page}
                    limit={limit}
                    onLimitChange={setLimit}
                    onPageChange={setPage} />
            </Flex>
        </Flex>
    );
};

