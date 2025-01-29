import { AButton } from '@/components/button/AButton';
import { OptionData } from '@/components/form/interface';
import { currencyFormatter } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import {
    defaultErrorToastProps,
    IPagination
} from '@/util';
import {
    Badge,
    Flex,
    GridItem,
    Image,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalOverlay,
    Portal,
    Text,
    useDisclosure,
    useToast
} from '@chakra-ui/react';
import axios from 'axios';
import { MasterChannel } from 'data-design/src/entity/MasterChannel.entity';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import { Transaction as Trx } from 'data-design/src/entity/Transaction.entity';
import moment from 'moment';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
    generateGetServerSideProps,
    WithAdminPageProps,
} from '../../../../cookies.util';
import { Progress } from '@chakra-ui/react';
import { CalendarFilter } from '@/components/table-search-filter/CalendarFilter';
import { DateFilter } from '@/components/table-search-filter/DateFilter';
import { MasterPG, PGStatus } from 'data-design/src/entity/MasterPG.entity';

export const getServerSideProps =
    generateGetServerSideProps('Daftar Transaksi');

export namespace TransactionData {
    export interface detailSummary {
        count: number;
        vol: number;
        vol_final: number;
    }
    export interface SummaryTransaction {
        volume_paid: detailSummary;
        volume_unpaid: detailSummary;
        volume_settled: detailSummary;
        volume_expired?: detailSummary;
        volume_failed: detailSummary;
    }
}

interface Transaction extends Trx {
    item_qty?: number;
}

export default function (props: WithAdminPageProps) {
    const [isLoadedDataInit, setIsLoadedDataInit] = useState(false)
    const router = useRouter();
    const { type } = router.query;
    const [loading, setLoading] = useState<boolean>(false);
    const [loading_settlement_process, setLoadingSettlementProcess] = useState<boolean>(false);
    const [queryPg, setQueryPg] = useState<string>('');
    const [optionsDataPaymentGateway, setOptionsDataPaymentGateway] = useState<{ label: string; value: string; }[]>([]);
    const [queryChannel, setQueryChannel] = useState<string>('');
    // const [idMerchant, setIdMerchant] = useState<number>();
    const [queryMerchant, setQueryMerchant] = useState<string>('');
    const [list_transaction, setListTransaction] = useState<
        IPagination<Transaction>
    >({
        total: 0,
        data: [],
    });
    const [transaction, setTransaction] = useState<Transaction>({} as any);

    // const modalSettlement = useDisclosure();

    const [optionsStatus] = useState<OptionData[]>([
        {
            label: 'PAID & SETTLED',
            value: 'SETTLED',
        },
        {
            label: 'PAID',
            value: 'PAID',
        },
        {
            label: 'UNPAID',
            value: 'UNPAID',
        },
        {
            label: 'EXPIRED',
            value: 'EXPIRED',
        },
        {
            label: 'FAILED',
            value: 'FAILED',
        },
    ]);
    const [optionsPg] = useState<OptionData[]>([
        {
            label: 'LINKQU',
            value: 'LINKQU',
        },
        {
            label: 'PAYLABS',
            value: 'PAYLABS',
        },
    ]);

    const [optionsChannel, setOptionsChannel] = useState<{ label: string; value: string }[]>([]);
    const [optionsMerchant, setOptionsMerchant] = useState<{ label: string; value: string }[]>([]);
    const DEFAULT_DETAIL_SUMMARY: TransactionData.detailSummary = {
        count: 0,
        vol: 0,
        vol_final: 0,
    };
    const DEFAULT_SUMMARY_TRANSACTION: TransactionData.SummaryTransaction = {
        volume_paid: { ...DEFAULT_DETAIL_SUMMARY },
        volume_unpaid: { ...DEFAULT_DETAIL_SUMMARY },
        volume_settled: { ...DEFAULT_DETAIL_SUMMARY },
        volume_expired: { ...DEFAULT_DETAIL_SUMMARY },
        volume_failed: { ...DEFAULT_DETAIL_SUMMARY },
    };
    const [summary, setSummary] = useState<TransactionData.SummaryTransaction>(
        DEFAULT_SUMMARY_TRANSACTION,
    );

    const [page, setPage] = useState<number>(0);
    const [limit, setLimit] = useState<number>(10);
    const [q, setQ] = useState<string>('');
    const [range_date, setRangeDate] = useState<Date[]>([
        moment().toDate(), 
        moment().toDate(),
    ]);

    const total_page = Math.ceil(list_transaction.total / limit);
    const toast = useToast();

    // PAYLABS
    const [modalSettlement, setModalSettlement] = useState({ isOpen: false, onClose: () => setModalSettlement({ ...modalSettlement, isOpen: false }) });
    const generateSettlementProcess = async () => {
        setLoading(true);
        setModalSettlement({ ...modalSettlement, isOpen: true });
    
        try {
            const response = await axios.post(`/generate-settlement`, {
                end_date: moment(range_date[1]).format('YYYY-MM-DD'),
            });
    
            if (response.status === 200) {
                console.log(`Generate settlement process for PAYLABS`);
                toast({
                    description: 'Settlement process generated successfully!',
                    status: 'success',
                    duration: 5000,
                    isClosable: true,
                });
            } else {
                throw new Error(`Failed to generate settlement process: ${response.statusText}`);
            }
        } catch (error) {
            handleError(error);
        } finally {
            setLoading(false);
            setModalSettlement({ ...modalSettlement, isOpen: false });
        }
    };
    
    const handleError = (error:any) => {
        let errorMessage = 'An unexpected error occurred. Please try again later.';
    
        if (axios.isAxiosError(error)) {
            if (error.response) {
                // Handle specific HTTP error codes
                if (error.response.status === 500) {
                    errorMessage = `${error.response.data.message}`;
                } else {
                    errorMessage = error.response.data.message || error.response.statusText;
                }
            } else if (error.request) {
                errorMessage = 'No response received from the server. Please check your network connection.';
            } else {
                errorMessage = error.message;
            }
        } else if (error instanceof Error) {
            errorMessage = error.message;
        }
    
        console.error(`Error: ${errorMessage}`);
        toast({
            description: errorMessage,
            ...defaultErrorToastProps,
        });
    };

    const getListPg = async () =>{
        try {
            const response = await axios.get('/assign-payment-method-pg', {
              params: {
                limit: 1000,
                offset: 0,
              },
            });
            const list: any = response.data;
            const uniquePGs = Array.from<string>(
                new Set(
                    list.data.map((pg: MasterPG) => {
                        if (pg.status === PGStatus.ACTIVE) {
                            return pg.pg_code.toUpperCase();
                        }
                    })
                )
            ).map((pgName) => ({
                label: pgName,
                value: pgName,
            }));
            setOptionsDataPaymentGateway(uniquePGs);
          } catch (err: any) {
            toast({
              description: err.response.data.toString(),
              ...defaultErrorToastProps,
            });
          }
    }

    // LINKQU
    const [callback_url, setCallbackUrl] = useState<string>('');
    const [checkedTransactions, setCheckedTransactions] = useState<(Transaction)[]>([]);
    const [progress, setProgress] = useState(0);
    const handleCheckboxChange = (trx: Transaction, isChecked: boolean) => {
        if (isChecked) {
            setCheckedTransactions([...checkedTransactions, trx]);
        } else {
            setCheckedTransactions(checkedTransactions.filter((transactionId) => transactionId !== trx));
        }
    };
    const updateSettlementProcess = async () => {
        setLoading(true);
        setModalSettlement({ ...modalSettlement, isOpen: true });
        const totalTransactions = checkedTransactions.length;
        console.log(`Total Transaction: ${totalTransactions}`);
        for (const [index, trx] of checkedTransactions.entries()) {
            try {
                const response = await axios.put(`/check-status/transaction/${trx.id}`, {
                    callback_url: callback_url,
                    merchant_id: trx.merchant.id,
                });

                // Hanya perbarui progress jika status respons adalah 200 (berhasil)
                if (response.status === 200) {
                    console.log(`Webhook resent for transaction ID: ${trx.id}`);

                    // Update progres berdasarkan transaksi yang berhasil diproses
                    const currentProgress = ((index + 1) / totalTransactions) * 100;
                    setProgress(currentProgress);
                } else {
                    console.error(`Failed to resend webhook for transaction ID: ${trx.id}`);
                }
            } catch (error) {
                console.error(`Error resending webhook for transaction ID: ${trx.id}`, error);
            }
        }

        setTimeout(() => {
            setLoading(false);
            setModalSettlement({ ...modalSettlement, isOpen: false });
            setProgress(0);
            getListTransaction();

            // Uncheck all checkboxes
            const checkboxes = document.querySelectorAll('.transaction-checkbox') as NodeListOf<HTMLInputElement>;
            checkboxes.forEach((checkbox) => {
                checkbox.checked = false;
            });
            // Uncheck the "Select All" checkbox
            const checkAll = document.querySelector('#check-all') as HTMLInputElement;
            if (checkAll) {
                checkAll.checked = false;
            }
        }, 2000);
    };
    const handleCheckAll = (isChecked: boolean) => {
        const checkboxes = document.querySelectorAll('.transaction-checkbox') as NodeListOf<HTMLInputElement>;
        const allTransactions = list_transaction.data; // Mendapatkan semua transaksi dari list_transaction.data

        if (isChecked) {
            // Jika checkbox "Select All" dicentang, tambahkan semua transaksi ke state checkedTransactions
            setCheckedTransactions(allTransactions);
        } else {
            // Jika checkbox "Select All" tidak dicentang, kosongkan checkedTransactions
            setCheckedTransactions([]);
        }

        checkboxes.forEach((checkbox, index) => {
            checkbox.checked = isChecked;
            // handleCheckboxChange(allTransactionIds[index], isChecked);
        });
    };

    async function getListTransaction() {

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
        setLoading(true);

        try {
            const response = await axios.get('/transaction', {
                params: {
                    limit,
                    offset: page * limit,
                    type,
                    start_date: moment(range_date[0]).format('YYYY-MM-DD'),
                    end_date: moment(range_date[1]).format('YYYY-MM-DD'),
                    id: q,
                    merchant_id: queryMerchant,
                    pg_name: queryPg,
                    channel_name: queryChannel,
                    status: 'PAID',
                    status_except: '',
                },
            });

            if (queryPg) {
                setListTransaction(response.data);
            } else {
                setListTransaction({
                    total: 0,
                    data: [],
                });
            }

            if (response.data.data.length === 0) {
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
            setIsLoadedDataInit(true)
        }
    }

    async function getListMerchant() {
        try {
            const response = await axios.get('/merchant', {
                params: {
                    limit: 1000,
                    offset: 0,
                    only_production: true,
                    q: '',
                    menu: 'TRANSACTION',
                },
            });

            // setListMerchant(response.data);
            const merchants: any = response.data;
            setOptionsMerchant(
                Array.from(
                    new Set(
                        merchants.data.map((merchant: Merchant) => ({
                            label: merchant.name.toUpperCase(),
                            value: merchant.id,
                        })),
                    ),
                ),
            );
        } catch (err: any) {
            toast({
                description: err.response.data.toString(),
                ...defaultErrorToastProps,
            });
        }
    }

    async function getListChannel() {
        try {
            const response = await axios.get('/multi-biller/channel', {
                params: {
                    limit: 1000,
                    offset: 0,
                    only_production: true,
                    q: '',
                    groups: ['VIRTUAL_ACCOUNT', 'QRIS', 'EWALLET', 'DEBIT', 'CREDIT', 'OTC']
                },
            });

            const channels: any = response.data;
            const uniqueChannelNames = Array.from(
                new Set<string>(channels.data.map((channel: MasterChannel) => {
                    if (channel.assign_payment_method.some((assign_payment_method: any) => assign_payment_method.type === 'TRANSACTION')) {
                        return channel.name.toUpperCase();
                    }
                }))
            );
            setOptionsChannel(
                uniqueChannelNames.map((channelName: string) => ({
                    label: channelName,
                    value: channelName,
                }))
            );
        } catch (err: any) {
            toast({
                description: err.response.data.toString(),
                ...defaultErrorToastProps,
            });
        }
    }


    // const TransactionGridItem = ({ text, count }: { text: string, count: any }) => (
    //     <GridItem>
    //         {text} Transaction{' '}
    //         <Text fontWeight="bold" as="span">
    //             {count}
    //         </Text>
    //     </GridItem>
    // );

    useEffect(() => {
        getListMerchant();
        getListChannel();
        getListPg();
        // getListTransaction();
        setIsLoadedDataInit(true)
    }, []);

    useEffect(() => {
        if (isLoadedDataInit) {
            getListTransaction();
        }
    }, [page, limit]);

    useEffect(() => {
        // Reset datepicker
        const today = new Date();
        setRangeDate([today, today]); // Reset range_date to H-7 until yesterday
        // if (isLoadedDataInit) {
        //     setPage(0);
        //     getListTransaction();
        // }
    }, [queryPg]);

    useEffect(() => {
        if (isLoadedDataInit) {
            getListTransaction();
        }
    }, [queryMerchant, queryChannel]);

    useEffect(() => {
        if (isLoadedDataInit) {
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
                setListTransaction({
                    total: 0,
                    data: [],
                });
                setSummary({
                    volume_paid: {
                        count: 0,
                        vol: 0,
                        vol_final: 0,
                    },
                    volume_unpaid: {
                        count: 0,
                        vol: 0,
                        vol_final: 0,
                    },
                    volume_settled: {
                        count: 0,
                        vol: 0,
                        vol_final: 0,
                    },
                    volume_failed: {
                        count: 0,
                        vol: 0,
                        vol_final: 0,
                    },
                });
                return;
            }

            setPage(0);
            getListTransaction();
        }
    }, [range_date]);

    return (
        <TemplateAuth admin={props.admin}>
            <Flex direction={'column'} gap={'20px'}>
                <PageStep
                    items={[
                        {
                            label: 'Settlement',
                        },
                    ]}
                />
                <Flex justify={'space-between'}>
                    <Text fontSize={'1.9em'} fontWeight={900}>
                        Settlement
                    </Text>
                </Flex>
                {/* <Portal> */}

                {/* {modalSettlementProcess()} */}

                {/* </Portal> */}
                <ShadowContainer p={0}>
                    <Flex direction={'column'} w={'100%'} gap={'12px'}>
                        <Flex p={'12px'} align={'center'} gap={'10px'}>
                            <TableSearchFilter
                                query={queryPg}
                                onQueryChange={setQueryPg}
                                onDatesChange={setRangeDate}
                                dates={range_date}
                                enabledDropdownFilter={true}
                                placeholder={'Select PG'}
                                options={optionsDataPaymentGateway}
                                disabledDateFilter={true}
                                clearValue={queryPg === ''}
                            />
                            <TableSearchFilter
                                query={queryChannel}
                                onQueryChange={setQueryChannel}
                                onDatesChange={setRangeDate}
                                dates={range_date}
                                enabledDropdownFilter={true}
                                placeholder={'Select Channel'}
                                options={optionsChannel}
                                disabledDateFilter={true}
                                clearValue={queryChannel === ''}
                            />
                            <TableSearchFilter
                                query={queryMerchant}
                                onQueryChange={setQueryMerchant}
                                onDatesChange={setRangeDate}
                                dates={range_date}
                                enabledDropdownFilter={true}
                                placeholder={'Select Merchant'}
                                options={optionsMerchant}
                                disabledDateFilter={true}
                                clearValue={queryMerchant === ''}
                            />
                            {/* <CalendarFilter
                                query={queryStatus}
                                onQueryChange={setQueryStatus}
                                onDatesChange={setRangeDate}
                                dates={range_date}
                                placeholder={'Select Date'}
                                options={optionsStatus}
                                clearValue={queryStatus === ''}
                                pgName={queryPg}
                            /> */}

                            <DateFilter
                                date={range_date[1]}
                                onDateChange={(date) => {
                                    setRangeDate([date, date]);
                                }}
                                pgName={queryPg}
                            />

                        </Flex>
                        <Flex borderRadius={'12px'} bg={'#FFF'} direction={'column'} gap={'12px'}>
                            {queryPg === 'LINKQU' && (
                                <div style={{ marginLeft: '20px' }}>
                                    <input
                                        id='check-all'
                                        style={{ marginRight: '10px' }}
                                        type="checkbox"
                                        onChange={(e) => handleCheckAll(e.target.checked)}
                                    />
                                    <span>Select All</span>
                                </div>
                            )}

                            <XTable
                                loading={loading}
                                data={{
                                    header: [
                                        {
                                            label: '',
                                            key: 'checkbox',
                                            renderValue(trx: Transaction) {
                                                return queryPg === 'LINKQU' ? (
                                                    <input
                                                        type="checkbox"
                                                        className="transaction-checkbox"
                                                        onChange={(e) => handleCheckboxChange(trx, e.target.checked)}
                                                    />
                                                ) : null; // Hanya tampilkan checkbox jika pg_name = 'LINKQU'
                                            },
                                        },
                                        {
                                            label: 'ID',
                                            key: 'ud',
                                            renderValue(trx: Transaction) {
                                                return trx.id;
                                            },
                                        },
                                        {
                                            label: 'Date Created',
                                            key: 'created_at',
                                            renderValue(trx: Transaction) {
                                                return moment(trx.created_at).format('YYYY-MM-DD HH:mm');
                                            },
                                        },
                                        {
                                            label: 'Merchant Name',
                                            key: 'merchant',
                                            renderValue(trx: Transaction) {
                                                return trx.merchant.name;
                                            },
                                        },
                                        {
                                            label: 'Payment Type',
                                            key: 'method',
                                            renderValue(trx: Transaction) {
                                                if (trx.data_qris.length > 0) {
                                                    return 'QRIS';
                                                } else if (trx.data_ewallet.length > 0) {
                                                    return 'E-Wallet';
                                                } else if (trx.data_ovo.length > 0) {
                                                    return 'OVO';
                                                } else if (trx.data_virtual_account.length > 0) {
                                                    return `${trx.type?.assign_payment_method?.channel?.name?.toUpperCase()}`;
                                                } else {
                                                    return 'Data not available';
                                                }
                                            },
                                        },
                                        {
                                            label: 'Account Number',
                                            key: 'method',
                                            renderValue(trx: Transaction) {
                                                if (trx.data_virtual_account.length > 0) {
                                                    return `${trx.data_virtual_account[0].virtual_account_number}`;
                                                } else {
                                                    return '';
                                                }
                                            },
                                        },
                                        {
                                            label: 'Amount (IDR)',
                                            key: 'amount',
                                            renderValue(trx: Transaction) {
                                                return currencyFormatter.format(trx.amount);
                                            },
                                        },
                                        {
                                            label: 'Fee (IDR)',
                                            key: 'fee',
                                            renderValue(trx: Transaction) {
                                                return currencyFormatter.format(trx.fee_final);
                                            },
                                        },
                                        {
                                            label: 'Aditional Fee (IDR)',
                                            key: 'aditional_fee',
                                            renderValue(trx: Transaction) {
                                                return currencyFormatter.format(trx.aditional_fee_final);
                                            },
                                        },
                                        {
                                            label: 'Net Amount (IDR)',
                                            key: 'total_fee',
                                            renderValue(trx: Transaction) {
                                                return currencyFormatter.format(Number(trx.amount) - ( Number(trx.fee_final) + Number(trx.aditional_fee_final)));
                                            },
                                        },
                                        {
                                            label: 'Identifier Id',
                                            key: 'identifier_id',
                                            renderValue(trx: Transaction) {
                                                return trx.identifier_id || '-';
                                            },
                                        },
                                        {
                                            label: 'Partner Reff',
                                            key: 'partner_reff',
                                            renderValue(trx: Transaction) {
                                                return trx.partner_reff || '-';
                                            },
                                        },

                                        // {
                                        //     label: 'Status',
                                        //     key: 'status',
                                        //     renderValue(trx: Transaction) {
                                        //         const getStatusStyle = (status: string) => {
                                        //             switch (status) {
                                        //                 case 'EXPIRED':
                                        //                     return <Badge colorScheme="red">EXPIRED</Badge>;
                                        //                 case 'SETTLED':
                                        //                     return <Badge colorScheme="green">SETTLED</Badge>;
                                        //                 case 'PAID':
                                        //                     return <Badge colorScheme="green">PAID</Badge>;
                                        //                 case 'UNPAID':
                                        //                     return <Badge>UNPAID</Badge>;
                                        //                 case 'FAILED':
                                        //                     return <Badge colorScheme="red">FAILED</Badge>;
                                        //                 default:
                                        //                     return <Badge>UNKNOWN</Badge>;
                                        //             }
                                        //         };

                                        //         const getStatus = (data: any) => {
                                        //             if (
                                        //                 moment.utc(moment()).isAfter(trx.expiry_date) &&
                                        //                 trx.success !== true &&
                                        //                 data[0].status === 'WAITING_FOR_PAYMENT'
                                        //             ) {
                                        //                 return 'EXPIRED';
                                        //             } else if (
                                        //                 trx.success === true &&
                                        //                 data[0].status === 'SETTLED'
                                        //             ) {
                                        //                 return 'SETTLED';
                                        //             } else if (
                                        //                 trx.success === false &&
                                        //                 data[0].status === 'PAID'
                                        //             ) {
                                        //                 return 'PAID';
                                        //             } else if (
                                        //                 trx.success === false &&
                                        //                 data[0].status === 'FAILED'
                                        //             ) {
                                        //                 return 'FAILED';
                                        //             } else {
                                        //                 return 'UNPAID';
                                        //             }
                                        //         };

                                        //         let status = '';
                                        //         if (trx.data_qris.length > 0) {
                                        //             status = getStatus(trx.data_qris);
                                        //         } else if (trx.data_ewallet.length > 0) {
                                        //             status = getStatus(trx.data_ewallet);
                                        //         } else if (trx.data_virtual_account.length > 0) {
                                        //             status = getStatus(trx.data_virtual_account);
                                        //         } else if (trx.data_ovo.length > 0) {
                                        //             status = getStatus(trx.data_ovo);
                                        //         }

                                        //         return getStatusStyle(status);
                                        //     },
                                        // },
                                    ],
                                    // data: list_transaction.data,
                                    data: list_transaction.data.filter(trx => trx.status !== 'FAILED'),
                                }}
                            />

                            {!queryPg && (
                                <div>
                                    <div style={{ textAlign: 'center', marginBottom: '100px' }}>
                                        Please select PG first
                                    </div>
                                </div>
                            )}

                            {queryPg === 'PAYLABS' && (
                                <AButton
                                    isLoading={loading}
                                    onClick={generateSettlementProcess}
                                    bgColor={'red'}
                                    color={'white'}
                                    borderWidth={'1px'}
                                    borderColor={'#E70000'}
                                    width={'300px'}
                                    marginRight={'20px'}
                                    ml={'auto'}
                                >
                                    Generate Settlement Process
                                </AButton>
                            )}
                            {queryPg === 'LINKQU' && (
                                <AButton
                                    isLoading={loading}
                                    onClick={updateSettlementProcess}
                                    bgColor={'red'}
                                    color={'white'}
                                    borderWidth={'1px'}
                                    borderColor={'#E70000'}
                                    width={'300px'}
                                    marginRight={'20px'}
                                    ml={'auto'}
                                    isDisabled={checkedTransactions.length === 0} // Disable jika tidak ada transaksi yang dicek
                                >
                                    Update Settlement Process
                                </AButton>
                            )}
                            <Modal
                                isOpen={modalSettlement.isOpen}
                                onClose={modalSettlement.onClose}
                                isCentered
                                closeOnOverlayClick={false} // Mencegah penutupan modal saat mengklik overlay
                            >
                                <ModalOverlay />
                                <ModalContent maxW={'600px'}>
                                    <Flex py={6}>
                                        <Image className="animate-spin" src={'/icons/repeat-circle.svg'} mr={3} width={'80px'} pl={6} />
                                        <Text my={'auto'} fontWeight={'bold'} fontSize={'xl'}>
                                            Generate Settlement
                                        </Text>
                                    </Flex>
                                    {/* Hapus ModalCloseButton */}
                                    <ModalBody pb={6}>
                                        <Text mb={4}>Settlement is being processed. Do not close or refresh the page.</Text>
                                        {/* Progress Bar hanya muncul jika pg_name bukan PAYLABS */}
                                        {queryPg !== 'PAYLABS' && (
                                            <>
                                                <Progress value={progress} size="sm" colorScheme="blue" /> {/* Progress Bar */}
                                                <Text mt={2} fontSize="sm">
                                                    {Math.round(progress)}% Complete
                                                </Text>
                                            </>
                                        )}
                                    </ModalBody>
                                </ModalContent>
                            </Modal>

                            <Flex p={'12px 18px'}>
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

            </Flex >
        </TemplateAuth >
    );

}