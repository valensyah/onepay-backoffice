import { AButton } from "@/components/button/AButton";
import { Pagination } from "@/components/pagination/Pagination";
import { ShadowContainer } from "@/components/shadow-container/ShadowContainer";
import { TableSearchFilter } from "@/components/table-search-filter/TableSearchFilter";
import { XTable } from "@/components/table/XTable";
import { IPagination, defaultErrorToastProps, defaultSuccessToastProps } from "@/util";
import axios from "axios";
import { Box, Flex, Modal, ModalBody, ModalContent, ModalFooter, ModalOverlay, Text, useToast } from "@chakra-ui/react";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import {
    generateGetServerSideProps,
} from "../../../../cookies.util";
import { FraudList } from "data-design/src/entity/FraudList.entity";
import { OnModalReady } from "@/components/modal/ModalInfo";
import saveAs from "file-saver";
import JSZip from "jszip";
import { ModalExportLoading } from "@/components/modal/ModalExportLoading";
import { FiDownload } from "react-icons/fi";
import { useDebounce } from "use-debounce";

export const getServerSideProps = generateGetServerSideProps(
    "watchlist-fraud",
);

interface Options {
    label: string;
    value: string;
}

interface PotentialFraudProps {
    setDate: (date: Date[]) => void;
    onRefund: () => void;
}

export default function PotentialFraud({ setDate, onRefund }: PotentialFraudProps) {
    const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
    const [loading_download, setLoadingDownload] = useState<boolean>(false);
    const [refund_loading, setRefundLoading] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [fraudlist, setFraudList] = useState<
        IPagination<FraudList>
    >({
        total: 0,
        data: [],
    });
    const [page, setPage] = useState<number>(0);
    const [limit, setLimit] = useState<number>(10);
    const [queryType, setQueryType] = useState<string>("");
    const [showFilters, setShowFilters] = useState<boolean>(false);
    const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
    const [progressExport, setProgressExport] = useState<number>(0);
    const [q, setQ] = useState<string>('');
    const [debounceSearch] = useDebounce(q, 500);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

    const [range_date, setRangeDate] = useState<Date[]>([
        moment().startOf("month").toDate(),
        moment().endOf("month").toDate(),
    ]);

    const total_page = Math.ceil(fraudlist.total / limit);
    const toast = useToast();

    const getFraudList = useCallback(async () => {
        if (range_date.length < 2) {
            return;
        }
        setLoading(true);

        const params = {
            limit,
            offset: page * limit,
            start_date: moment(range_date[0]).format("YYYY-MM-DD"),
            end_date: moment(range_date[1]).format("YYYY-MM-DD"),
            type: queryType,
            fraud_status: 'POTENTIAL_FRAUD',
            search: debounceSearch,
        };

        try {
            const response = await axios.get("/watchlist-fraud", { params });
            setFraudList(response.data);
            if (response.data.data.length === 0) {
                toast({
                    description: "Data tidak ditemukan atau tidak ada transaksi",
                    ...defaultErrorToastProps,
                });
            }
        } catch (err: any) {
            alert(err.response.data.toString());
        } finally {
            setLoading(false);
            setIsLoadedDataInit(true);
        }
    }, [
        limit,
        page,
        debounceSearch,
        toast,
        queryType,
        range_date,
    ]);

    async function exportList() {
        setLoadingDownload(true);
        if (!range_date[0] || !range_date[1]) {
            return;
        }
        if (moment(range_date[1]).diff(range_date[0], "days") >= 90) {
            toast({
                description: "Date cannot be over than 3 months",
                ...defaultErrorToastProps,
            });
            return;
        }

        try {
            const totalData = fraudlist.total ?? 0;

            if (totalData === 0) {
                console.log(process.env.LIMIT_EXPORT_DATA ?? 25000);
                toast({
                    description: "No transactions found for export.",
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
                const response = await axios.get("/watchlist-fraud/export", {
                    params: {
                        limit: take,
                        offset: skip,
                        start_date: moment(range_date[0]).format("YYYY-MM-DD"),
                        end_date: moment(range_date[1]).format("YYYY-MM-DD"),
                        search: debounceSearch,
                        type: queryType,
                        fraud_status: 'POTENTIAL_FRAUD'
                    },
                });
                bufferList.push(response.data.buffer);
                skip = skip + take;
                setProgressExport((i / totalFile) * 100);
            }
            const zip = new JSZip();

            let i = 1;
            bufferList.forEach((file: any) => {
                zip.file(`WatchList Fraud Part ${i}.xlsx`, file.data);
                i = i + 1;
            });

            const content = await zip.generateAsync({ type: "blob" });
            setTimeout(() => {
                saveAs(
                    content,
                    `Fraud List ${moment().format("DD-MM-YYYY HH:mm:ss")}.zip`,
                );
            }, 1000);
        } catch (err: any) {
            let errorDescription = "";
            if (err.response.data instanceof ArrayBuffer) {
                const decodedString = new TextDecoder().decode(
                    new Uint8Array(err.response.data),
                );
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

    const handleQueryChange = (newQuery: string) => {
        setQ(newQuery.trim());
    };

    const handleClose = () => {
        setIsModalOpen(false);
        setRefundData(undefined);
    }

    const [refund_data, setRefundData] = useState<FraudList>();
    const handleRefund = async (data: FraudList) => {
        setRefundData(data);
        setIsModalOpen(true);
    }

    const proceedRefund = async () => {
        try {
            setRefundLoading(true);
            const body = {
                partner_reff: [refund_data?.partner_reff],
                type: refund_data?.type,
                type_trans: "REFUND"
            };
            const response = (await axios.post('/void-refund', body)).data;
            // Check if there are any errors in the response
            const hasErrors = response.data.data.some((msg: string) => msg.startsWith('Error:'));
            const hasSuccess = response.data.data.some((msg: string) => msg.startsWith('Success:'));

            // Then show appropriate toast
            if (hasSuccess && !hasErrors) {
                toast({
                    description: response.data.data[0],
                    ...defaultSuccessToastProps,
                });
                getFraudList()
                onRefund()
            } else if (hasErrors && !hasSuccess) {
                toast({
                    description: response.data.data[0],
                    ...defaultErrorToastProps,
                });
            } else if (hasErrors && hasSuccess) {
                toast({
                    description: response.data.data[0],
                    status: 'warning',
                    duration: 5000,
                    isClosable: true,
                });
            }
        } catch (error: any) {
            toast({
                description: error?.response?.data?.data[0].toString() || error?.response?.data.toString() || "Refund failed",
                ...defaultErrorToastProps,
            });
        } finally {
            setIsModalOpen(false);
            setRefundData(undefined);
            setRefundLoading(false);
        }
    }

    useEffect(() => {
        getFraudList();
    }, []);

    useEffect(() => {
        if (isLoadedDataInit) {
            setPage(0);
            getFraudList();
        }
    }, [debounceSearch, queryType]);

    useEffect(() => {
        if (isLoadedDataInit) {
            getFraudList();
        }
    }, [page]);

    useEffect(() => {
        if (isLoadedDataInit) {
            setPage(0)
            getFraudList();
        }
    }, [limit]);

    useEffect(() => {
        setDate(range_date);
        if (isLoadedDataInit) {
            if (range_date.length < 2) {
                return;
            }

            const start_date = range_date[0];
            const end_date = moment(range_date[1]);
            end_date.set({ h: 23, m: 59, s: 59 });

            const diff_day = end_date.diff(start_date, "days");

            if (diff_day >= 90) {
                toast({
                    description: "Date cannot over than 3 month",
                    ...defaultErrorToastProps,
                });
                setPage(0);
                return;
            }

            setPage(0);
            getFraudList();
        }
    }, [range_date]);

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
                        tooltipText="Search Ref, Partner ref, etc.."
                    />
                    <TableSearchFilter
                        query={queryType}
                        onQueryChange={setQueryType}
                        onDatesChange={setRangeDate}
                        dates={range_date}
                        enabledDropdownFilter={true}
                        placeholder={'Type'}
                        options={[
                            {
                                label: 'TRANSACTION',
                                value: 'TRANSACTION',
                            },
                            {
                                label: 'WITHDRAW',
                                value: 'WITHDRAW',
                            },
                            {
                                label: 'TRANSFER',
                                value: 'TRANSFER',
                            },
                        ]}
                        disabledDateFilter={false}
                        clearValue={queryType === ''}
                        fullWidth={false}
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
            <ShadowContainer p={0}>
                <Flex direction={"column"} w={"100%"} gap={"12px"}>
                    <Flex
                        borderRadius={"12px"}
                        bg={"#FFF"}
                        direction={"column"}
                        gap={"12px"}
                    >
                        <XTable
                            loading={loading}
                            data={{
                                header: [
                                    {
                                        label: 'Suspected Fraud At',
                                        key: 'suspected_fraud_at',
                                        renderValue: (data: FraudList) => moment(data.created_at).format('DD-MM-YYYY HH:mm:ss'),
                                    },
                                    {
                                        label: 'Trx Id',
                                        key: 'trx_id',
                                        renderValue: (data: FraudList) => data.merchant_reff || data.identifier_id || "-",
                                    },
                                    {
                                        label: 'Partner Reff',
                                        key: 'partner_reff',
                                        renderValue: (data: FraudList) => data.partner_reff,
                                    },
                                    {
                                        label: 'Payment Type',
                                        key: 'payment_type',
                                        renderValue: (data: FraudList) => data.account_number !== "" ? data.channel + "-" + data.account_number : data.channel,
                                    },
                                    {
                                        label: 'Type',
                                        key: 'type',
                                        renderValue: (data: FraudList) => data.type,
                                    },
                                    {
                                        label: 'Merchant Name',
                                        key: 'merchant_name',
                                        renderValue: (data: FraudList) => data.merchant.name,
                                    },
                                    {
                                        label: 'Customer Name',
                                        key: 'customer_name',
                                        renderValue: (data: FraudList) => data.customer_name,
                                    },
                                    {
                                        label: 'Payment Gateaway',
                                        key: 'payment_gateway',
                                        renderValue: (data: FraudList) => data.pg_name,
                                    },
                                    {
                                        label: 'Action',
                                        key: 'action',
                                        renderValue: (data: FraudList) => {
                                            return (
                                                <Box>
                                                    <Text cursor={'pointer'} fontSize="sm" fontWeight={'bold'} color="#0085E4" onClick={() => handleRefund(data)}>
                                                        Fraud & Refund
                                                    </Text>
                                                </Box>
                                            )
                                        },
                                    },
                                ],
                                data: fraudlist.data,
                            }}
                        />
                        <Flex p={"12px 18px"}>
                            <Pagination
                                page={page}
                                numberOfPages={total_page}
                                limit={limit}
                                onLimitChange={setLimit}
                                onPageChange={setPage}
                            />
                        </Flex>
                    </Flex>
                </Flex>
            </ShadowContainer>
            <ModalExportLoading
                setOnModalReady={setModalExport}
                progressExport={progressExport}
            />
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
                                isLoading={refund_loading}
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
                                onClick={() => proceedRefund()}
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
