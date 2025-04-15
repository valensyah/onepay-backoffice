import { OptionData } from '@/components/form/interface';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { defaultErrorToastProps, IPagination } from '@/util';
import { Flex, Text, useToast } from '@chakra-ui/react';
import axios from 'axios';
import { CoreLog } from 'data-design/src/entity/CoreLog.entity';
import { MerchantTopup } from 'data-design/src/entity/MerchantTopup.entity';
import { SendMoneyTransaction as Trx } from 'data-design/src/entity/SendMoneyTransaction.entity';
import moment from 'moment';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useState } from 'react';
import {
    generateGetServerSideProps,
    WithAdminPageProps,
} from '../../../../../../cookies.util';

export const getServerSideProps =
    generateGetServerSideProps('Daftar Multi Biller Channel');

export namespace SendMoneyTransactionData {
    export interface SummaryTransfer {
        total: number;
        volume: number;
    }
}

interface SendMoneyTransaction extends Trx { }

export default function (props: WithAdminPageProps) {
    const router = useRouter();
    const [loading, setLoading] = useState<boolean>(false);
    const [log_status, setLogStatus] = useState<
        IPagination<MerchantTopup>
    >({
        total: 0,
        data: [],
    });
    const { partner_reff } = router.query;

    const [page, setPage] = useState<number>(0);
    const [limit, setLimit] = useState<number>(10);
    const [queryName, setQueryName] = useState<string>('');
    const [queryStatus, setQueryStatus] = useState<string>('');

    const total_page = Math.ceil(log_status.total / limit);
    const toast = useToast();

    const getLogStatus = useCallback(async () => {
        setLoading(true);

        const params = {
            limit,
            offset: page * limit,
        };

        try {
            const response = await axios.get(`/core-log/${partner_reff}`, {});
            setLogStatus(response.data);
            if (response.data.data.length === 0) {
                toast({
                    description: 'Data tidak ditemukan atau tidak ada transaksi',
                    ...defaultErrorToastProps,
                });
            }
        } catch (err: any) {
            console.log(err.response.data.toString());
            toast({
                description: 'Data tidak ditemukan',
                ...defaultErrorToastProps,
            });
        } finally {
            setLoading(false);
        }
    }, [limit, page, queryName, queryStatus, toast]);

    useEffect(() => {
        getLogStatus();
    }, [getLogStatus, queryName, queryStatus]);

    return (
        <TemplateAuth admin={props.admin}>
            <Flex direction={'column'} gap={'20px'}>
                <PageStep
                    items={[
                        {
                            label: 'Transaction',
                            href: '/main',
                        },
                        {
                            label: 'Log Status',
                            href: '/log-status',
                        },
                    ]}
                />
                <Flex justify={'space-between'}>
                    <Text fontSize={'1.9em'} fontWeight={900}>
                        Log Status
                    </Text>
                </Flex>
                <ShadowContainer p={0}>
                    <Flex direction={'column'} w={'100%'} gap={'12px'}>
                        <Flex
                            borderRadius={'12px'}
                            bg={'#FFF'}
                            direction={'column'}
                            gap={'12px'}
                        >
                            <XTable
                                loading={loading}
                                data={{
                                    header: [
                                        {
                                            label: 'From',
                                            key: 'id',
                                            renderValue(log: CoreLog) {
                                                return log?.id;
                                            },
                                        },
                                        {
                                            label: 'Date Created',
                                            key: 'id',
                                            renderValue(log: CoreLog) {
                                                return log?.created_at;
                                            },
                                        },
                                        {
                                            label: 'Description',
                                            key: 'id',
                                            renderValue(log: CoreLog) {
                                                return log?.id;
                                            },
                                        },
                                        {
                                            label: 'URL',
                                            key: 'id',
                                            renderValue(log: CoreLog) {
                                                return log?.id;
                                            },
                                        },
                                        {
                                            label: 'Status',
                                            key: 'id',
                                            renderValue(log: CoreLog) {
                                                return log?.id;
                                            },
                                        },

                                    ],
                                    data: log_status.data,
                                }}
                            />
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
                    </Flex>
                </ShadowContainer>
            </Flex>
        </TemplateAuth>
    );
}
