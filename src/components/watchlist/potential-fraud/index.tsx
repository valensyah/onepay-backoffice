import {
    Box,
    Code,
    Flex,
    Text,
    useToast,
    Button,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalCloseButton,
    useDisclosure,
    ModalFooter,
} from '@chakra-ui/react';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { generateGetServerSideProps } from '../../../../cookies.util';
import { useCallback, useEffect, useState } from 'react';
import { defaultErrorToastProps, openExcelBuffer } from '@/util';
import { FiDownload, FiEye } from 'react-icons/fi';
import moment from 'moment';
import axios from 'axios';
import { XTable } from '@/components/table/XTable';
import { AButton } from '@/components/button/AButton';
import { Pagination } from '@/components/pagination/Pagination';
import TimeSearchFilter from '@/components/table-search-filter/TimeSearchFilter';
import type { OnModalReady } from '@/components/modal/ModalInfo';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { AdminLog } from 'data-design/src/entity/AdminLog.entity';
import TimeRangeSearchFilter from '@/components/table-search-filter/TimeSearchRangeFilter';
import { ChakraJsonDisplay } from '@/components/json/json-formatter';

export const getServerSideProps = generateGetServerSideProps('admin-log');

interface TimeRange {
    start: {
        hour: string;
        minute: string;
    };
    end: {
        hour: string;
        minute: string;
    };
}

interface AdminLogResponse {
    total: number;
    data: AdminLog[];
}
interface Options {
    label: string;
    value: string;
}
interface Time {
    hour: string;
    minute: string;
}
enum ActivitesTabType {
    ACTIVITIES_USER = 'ACTIVITIES_USER',
    ACTIVITIES_CORE = 'ACTIVITIES_CORE',
}

const optionsMethod: Options[] = [
    {
        label: 'GET',
        value: 'GET',
    },
    {
        label: 'POST',
        value: 'POST',
    },
    {
        label: 'PUT',
        value: 'PUT',
    },
    {
        label: 'DELETE',
        value: 'DELETE',
    },
];

export default function PotentialFraud() {
    const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [userLog, setUserLog] = useState<AdminLogResponse>({
        total: 0,
        data: [],
    });
    const [page, setPage] = useState<number>(0);
    const [limit, setLimit] = useState<number>(10);
    const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
    const [progressExport, setProgressExport] = useState<number>(0);
    const total_page = Math.ceil(userLog.total / limit);
    const toast = useToast();

    const [q, setQ] = useState<string>('');
    const [queryRole, setQueryRole] = useState<string>('');
    const [queryMethod, setQueryMethod] = useState<string>('');
    const [range_date, setRangeDate] = useState<Date[]>([
        moment().startOf('day').toDate(),
        moment().endOf('day').toDate(),
    ]);
    const [timeRange, setTimeRange] = useState<TimeRange>({
        start: { hour: '00', minute: '00' },
        end: { hour: '23', minute: '59' },
    });
    const [timeFilterEnabled, setTimeFilterEnabled] = useState<boolean>(false);
    const [optionsRole, setOptionsRole] = useState<Options[]>([]);

    // Modal state for viewing full response body
    const { isOpen, onOpen, onClose } = useDisclosure();
    const [selectedLogResponse, setSelectedLogResponse] = useState<{
        id: number;
        request_url: string;
        response_body: string;
        size_readable: string;
    } | null>(null);
    const [loadingResponse, setLoadingResponse] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

    const handleQueryChange = (newQuery: string) => {
        setQ(newQuery.trim());
    };

    // Function to load full response body
    const loadFullResponse = async (logId: number) => {
        setLoadingResponse(true);
        try {
            const response = await axios.get(`/admin-log/${logId}/response`);
            setSelectedLogResponse(response.data);
            onOpen();
        } catch (err: any) {
            toast({
                description: err.response?.data?.message || 'Failed to load response details',
                ...defaultErrorToastProps,
            });
        } finally {
            setLoadingResponse(false);
        }
    };

    const getRoleList = async () => {
        try {
            const response = await axios.get('/role/filter');
            const data = response.data.data;
            const optionsRole = data.map((role: any) => ({
                label: role.name,
                value: role.name,
            }));
            setOptionsRole(optionsRole);
            return optionsRole;
        } catch (err: any) {
            const errorDescription =
                err.response?.data?.toString() || err.message || 'An unexpected error occurred.';
            toast({
                description: errorDescription,
                ...defaultErrorToastProps,
            });
        }
    }

    const getListUserActivity = async () => {
        setLoading(true);
        const params: any = {
            limit,
            search: q,
            offset: page * limit,
            start_date: moment(range_date[0]).format('YYYY-MM-DD'),
            end_date: moment(range_date[1]).format('YYYY-MM-DD'),
            role_name: queryRole,
            request_method: queryMethod,
        };

        if (timeFilterEnabled) {
            params.start_time = `${timeRange.start.hour}:${timeRange.start.minute}`;
            params.end_time = `${timeRange.end.hour}:${timeRange.end.minute}`;
        }

        if (!range_date[0] || !range_date[1]) {
            return;
        }
        if (moment(range_date[1]).diff(range_date[0], 'days') >= 90) {
            toast({
                description: 'Date cannot be over than 3 months',
                ...defaultErrorToastProps,
            });
            return;
        }

        try {
            const response = await axios.get('/admin-log', {
                params,
            });

            setUserLog(response.data);

            // Debug: Check what data we're receiving
            console.log('🔍 Response data sample:', {
                total: response.data.total,
                dataLength: response.data.data.length,
                firstItem: response.data.data[0],
                hasResponsePreview: !!response.data.data[0]?.response_body_preview,
                hasLargeResponse: response.data.data[0]?.has_large_response,
                responseBodyLength: response.data.data[0]?.response_body?.length,
                responsePreviewLength: response.data.data[0]?.response_body_preview?.length,
            });

            if (response.data.total === 0) {
                toast({
                    description: 'Data tidak ditemukan atau tidak ada transaksi',
                    ...defaultErrorToastProps,
                });
            }
        } catch (err: any) {
            toast({
                description: err.response.data.toString(),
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

        if (moment(range_date[1]).diff(range_date[0], 'days') >= 90) {
            toast({
                description: 'Date cannot be over than 3 months',
                ...defaultErrorToastProps,
            });
            return;
        }

        try {
            const totalData = userLog.total ?? 0;

            console.log('totalData', totalData);

            if (totalData === 0) {
                console.log(process.env.LIMIT_EXPORT_DATA ?? 25000);
                toast({
                    description: 'No transactions found for export.',
                    ...defaultErrorToastProps,
                });
                return;
            }

            modalExport?.open();
            const limitData: number | any = process.env.LIMIT_EXPORT_DATA ?? 25000;
            const totalFile = Math.ceil(totalData / limitData);

            console.log('totalFile', totalFile);

            const take = Number.parseInt(limitData);
            let skip = 0;

            const bufferList = [];

            for (let i = 1; i <= totalFile; i++) {
                const response = await axios.get('/admin-log-export', {
                    params: {
                        limit: take,
                        search: q,
                        offset: skip,
                        start_date: moment(range_date[0]).format('YYYY-MM-DD'),
                        end_date: moment(range_date[1]).format('YYYY-MM-DD'),
                        role_name: queryRole,
                        request_method: queryMethod,
                    },
                    // responseType: "arraybuffer",
                });

                bufferList.push(response.data.buffer);
                skip = skip + take;
                setProgressExport((i / totalFile) * 100);
            }

            const zip = new JSZip();

            let i = 1;
            interface BufferFile {
                data: Uint8Array | ArrayBuffer;
            }

            for (const file of bufferList as BufferFile[]) {
                zip.file(`Activites Log Part ${i}.xlsx`, file.data);
                i = i + 1;
            }

            const content = await zip.generateAsync({ type: 'blob' });
            setTimeout(() => {
                saveAs(content, `Activites Log List ${moment().format('DD-MM-YYYY HH-mm-ss')}.zip`);
            }, 1000);
        } catch (err: any) {
            let errorDescription = '';
            if (err.response?.data instanceof ArrayBuffer) {
                const decodedString = new TextDecoder().decode(new Uint8Array(err.response.data));
                errorDescription = decodedString;
            } else {
                errorDescription = err.response.data.toString();
                // errorDescription = err.message;
                // errorDescription = "Ada error"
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

    const handleApplyTimeRange = (startTime: Time, endTime: Time) => {
        const startMinutes = parseInt(startTime.hour) * 60 + parseInt(startTime.minute);
        const endMinutes = parseInt(endTime.hour) * 60 + parseInt(endTime.minute);

        if (startMinutes > endMinutes) {
            toast({
                description: 'Start time cannot be greater than end time',
                ...defaultErrorToastProps,
            });
            return;
        }

        setTimeRange({ start: startTime, end: endTime });
        setTimeFilterEnabled(true);
    };

    const resetTimeFilter = () => {
        setTimeRange({
            start: { hour: '00', minute: '00' },
            end: { hour: '23', minute: '59' },
        });
        setTimeFilterEnabled(false);
    };

    const handleClose = () => {
        setIsModalOpen(false);
    }

    useEffect(() => {
        getRoleList();
        getListUserActivity();
    }, []);

    useEffect(() => {
        if (isLoadedDataInit) {
            getListUserActivity();
        }
    }, [page]);

    useEffect(() => {
        if (isLoadedDataInit) {
            setPage(0);
            getListUserActivity();
        }
    }, [limit, q, range_date, queryRole, queryMethod, timeRange, timeFilterEnabled, toast])

    return (
        <>
            <Flex align={'center'} p={'12px'}>
                <Flex w={'100%'} align={'center'} gap={'10px'} flexWrap={'nowrap'}>
                    <TableSearchFilter
                        query={q}
                        onQueryChange={handleQueryChange}
                        onDatesChange={setRangeDate}
                        placeholder="Search "
                        dates={range_date}
                        disabledDateFilter={true}
                        enableTooltip={true}
                        tooltipText="Search Ref, Parter ref, etc.."
                    />
                    <TableSearchFilter
                        query={queryRole}
                        onQueryChange={setQueryRole}
                        onDatesChange={setRangeDate}
                        dates={range_date}
                        enabledDropdownFilter={true}
                        placeholder={'Type'}
                        options={optionsRole}
                        disabledDateFilter={true}
                        clearValue={queryRole === ''}
                        fullWidth={false}
                        smallWidth={true}
                    />
                    <TableSearchFilter
                        query={queryMethod}
                        onQueryChange={setQueryMethod}
                        onDatesChange={setRangeDate}
                        dates={range_date}
                        enabledDropdownFilter={true}
                        placeholder={'Status'}
                        options={optionsMethod}
                        clearValue={queryMethod === ''}
                        fullWidth={false}
                        smallWidth={true}
                    />
                </Flex>
                <AButton
                    isLoading={loading}
                    onClick={exportList}
                    bgColor={'white'}
                    color={'#2394E5'}
                    borderWidth={'1px'}
                    borderColor={'#2394E5'}
                    leftIcon={<FiDownload />}
                >
                    Export
                </AButton>
            </Flex>
            <Flex borderRadius={'12px'} bg={'#FFF'} direction={'column'} gap={'12px'}>
                <XTable
                    loading={loading}
                    data={{
                        header: [
                            {
                                label: 'Suspected Fraud At',
                                key: 'suspected_fraud_at',
                                renderValue: (user: AdminLog) => moment(user.created_at).format('DD-MM-YYYY HH:mm:ss'),
                            },
                            {
                                label: 'Identifier ID',
                                key: 'identifier_id',
                                renderValue: (user: AdminLog) => '12313123123123',
                            },
                            {
                                label: 'Partner Ref',
                                key: 'partner_ref',
                                renderValue: (user: AdminLog) => '12313123123123',
                            },
                            {
                                label: 'Payment Type',
                                key: 'payment_type',
                                renderValue: (user: AdminLog) => 'OVO',
                            },
                            {
                                label: 'Type',
                                key: 'type',
                                renderValue: (user: AdminLog) => 'Transaction',
                            },
                            {
                                label: 'Merchant Name',
                                key: 'merchant_name',
                                renderValue: (user: AdminLog) => 'Test Merchant',
                            },
                            {
                                label: 'Customer Name',
                                key: 'customer_name',
                                renderValue: (user: AdminLog) => 'User Test',
                            },
                            {
                                label: 'Payment Gateaway',
                                key: 'payment_gateaway',
                                renderValue: (user: AdminLog) => '100.000',
                            },
                            {
                                label: 'Action',
                                key: 'action',
                                renderValue: (user: AdminLog) => {
                                    return (
                                        <Box>
                                            <Text fontSize="sm" fontWeight={'bold'} color="#0085E4">
                                                Fraud & Refund
                                            </Text>
                                        </Box>
                                    )
                                },
                            },
                        ],
                        data: userLog.data,
                    }}
                />
                <Flex p={'12px 18px'}>
                    <Pagination
                        page={page}
                        numberOfPages={total_page}
                        limit={limit}
                        onLimitChange={(newLimit) => {
                            setLimit(newLimit);
                        }}
                        onPageChange={(newPage) => {
                            setPage(newPage);
                        }}
                    />
                </Flex>
            </Flex>

            {/* Modal for viewing full response body */}
            <Modal isOpen={isModalOpen} onClose={() => handleClose()}>
                <ModalOverlay></ModalOverlay>
                <ModalContent>
                    <ModalBody p={'40px'}>
                        <Text fontWeight={800} color={'#6E7191'} fontSize={'24px'}>
                            Fraud & Refund
                        </Text>
                        <Text fontWeight={300} color={'#2B2B2B'} fontSize={'17px'}>
                            Are you sure you want to mark this transaction as fraud and proceed with the refund?
                        </Text>
                    </ModalBody>
                    <ModalFooter>
                        <Flex w={'100%'} justify={'start'} gap={'30px'} flexWrap={'nowrap'}>
                            <AButton bg={'#FF3355'} color={'white'} onClick={() => handleClose()} w={'50%'}>
                                Cancel
                            </AButton>
                            <AButton
                                bg={'white'}
                                color={'#7E8587'}
                                border={'1px'}
                                borderColor={'#7E8587'}
                                _hover={{
                                    color: '#0085E4',
                                    bg: '#FFFF',
                                    border: '1px',
                                    borderColor: '#0085E4',
                                }}
                                onClick={() => handleClose()}
                                w={'50%'}
                            >
                                Yes, Continue
                            </AButton>
                        </Flex>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </>
    );
}
