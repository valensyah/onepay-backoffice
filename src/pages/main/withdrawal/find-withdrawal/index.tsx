import { AButton } from '@/components/button/AButton';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination } from '@/util';
import { Badge, Flex, Image, Text } from '@chakra-ui/react';
import axios from 'axios';
import { GeneralConstant } from 'data-design/src/entity/GeneralConstant.entity';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../../cookies.util';
import { Back } from '@/components/back/Back';

interface WithdrawalData {
    id: number;
    partner_reff: string;
    amount: number;
    pg_fee_final: number;
    pg_additional_fee_final: number;
    status: string;
    pg_name: string;
    channel_name: string;
    account_number: string;
    account_name: string;
}

export const getServerSideProps = generateGetServerSideProps('withdrawal');

export default function (props: WithAdminPageProps) {
    const [loading, setLoading] = useState<boolean>(false);
    const [checkingStatus, setCheckingStatus] = useState<boolean>(false);
    const [partnerReff, setPartnerReff] = useState<string>('');
    const [withdrawalData, setWithdrawalData] = useState<WithdrawalData | null>(null);
    const [hasSearched, setHasSearched] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);


    const formatRupiah = (amount: number) => {
        // Convert to integer to remove decimal places
        const integerAmount = Math.floor(amount);
        // Format with thousand separators
        return `Rp. ${integerAmount.toLocaleString('id-ID')}`;
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'SUCCESS':
                return <Badge colorScheme="green">SUCCESS</Badge>;
            case 'ON_PROCESS':
                return <Badge colorScheme="yellow">ON PROCESS</Badge>;
            case 'FAILED':
                return <Badge colorScheme="red">FAILED</Badge>;
            default:
                return <Badge>{status}</Badge>;
        }
    };

    const checkStatus = async () => {
        if (!withdrawalData) return;

        try {
            setCheckingStatus(true);
            setError(null);

            await axios.put('/withdrawal-check-status', {
                partner_reff: withdrawalData.partner_reff
            });

            // Refresh data after status check
            await findWithdrawal(withdrawalData.partner_reff);
        } catch (err: any) {
            setError(err.response?.data?.toString() || 'Gagal memeriksa status');
        } finally {
            setCheckingStatus(false);
        }
    };

    const handleFindClick = () => {
        findWithdrawal();
    };

    const findWithdrawal = async (reff?: string) => {
        const searchReff = reff || partnerReff;
        if (!searchReff.trim()) {
            setError('Please enter the partner reff first');
            return;
        }

        setLoading(true);
        setError(null);
        setHasSearched(true);

        try {
            const response = await axios.get(`/withdrawal/${searchReff}`);
            setWithdrawalData(response.data);
        } catch (err: any) {
            setWithdrawalData(null);
            if (err.response?.status === 400) {
                setError('Withdrawal history not found');
            } else {
                setError(err.response?.data?.toString() || 'An error occurred');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <TemplateAuth
            admin={props.admin}>
            <Flex
                direction={'column'}
                gap={'20px'}>
                <PageStep
                    items={[
                        {
                            label: 'Wthdrawal',
                            href: '/main/withdrawal',
                        },
                        {
                            label: 'Find Withdrawal',
                        },
                    ]}
                />
                <Flex
                    direction={'column'}
                    gap={'10px'}>
                    <Text
                        fontSize={'1.9em'}
                        fontWeight={900}>
                        Find Withdrawal
                    </Text>
                    <Back />
                </Flex>
                <Flex
                    borderRadius={'12px'}
                    bg={'#FFF'}
                    direction={'column'}
                    align="center"
                    minH="400px"
                    position="relative"
                    overflow="hidden"
                    paddingTop={"40px"}
                    paddingLeft={"20px"}
                    paddingRight={"20px"}
                >
                    <Text
                        as="h2"
                        fontSize="24px"
                        fontWeight="bold"
                        mb="20px">
                        Track your withdrawal
                    </Text>
                    <Flex gap="16px" w="100%" maxW="800px">
                        <input
                            style={{
                                width: '100%',
                                padding: '12px 24px',
                                border: '1px solid #E2E8F0',
                                borderRadius: '100px',
                                fontSize: '16px'
                            }}
                            placeholder="Type Partner Reff ..."
                            value={partnerReff}
                            onChange={(e) => setPartnerReff(e.target.value)}
                        />
                        <AButton
                            size="lg"
                            borderRadius="full"
                            bg="#0095FF"
                            color="white"
                            px="32px"
                            isLoading={loading}
                            onClick={handleFindClick}
                            _hover={{ bg: '#0077CC' }}>
                            Track Withdrawal
                        </AButton>
                    </Flex>
                    {!hasSearched && (
                        <Image src="/withdrawal-find.png" alt="Search by partner reff" width="200px" mt="20px" />
                    )}
                    {error && (
                        <>
                            {error === 'Withdrawal history not found' ? (
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '80px' }}>
                                    <Image src="/withdrawal-not-found.png" alt="Search by partner reff" width="200px" mt="20px" />
                                    <Text mt="2" fontSize="lg" color="gray.600">
                                        Partner Reff Not Found
                                    </Text>
                                </div>
                            ) : (
                                <Text color="red.500" mt="40px" fontSize="lg">
                                    {error}
                                </Text>
                            )}
                        </>
                    )}
                    {withdrawalData && (
                        <Flex
                            direction="column"
                            w="100%"
                            maxW="800px"
                            mt="40px"
                            gap="16px"
                        >
                            <Flex
                                direction="column"
                                bg="gray.100"
                                borderRadius="12px"
                                p="24px"
                                gap="16px"
                                backgroundColor="#F5F4F5"
                                border={"0.5px solid #7E8587"}>
                                <Flex justify="space-between" align="center">
                                    <Text color="gray.600">Partner Ref#</Text>
                                    <Text fontWeight="600">{withdrawalData.partner_reff}</Text>
                                </Flex>
                                <Flex justify="space-between" align="center">
                                    <Text color="gray.600">Amount</Text>
                                    <Text fontWeight="600">{formatRupiah(withdrawalData.amount)}</Text>
                                </Flex>
                                <Flex justify="space-between" align="center">
                                    <Text color="gray.600">Fee Final</Text>
                                    <Text fontWeight="600">{formatRupiah(withdrawalData.pg_fee_final)}</Text>
                                </Flex>
                                <Flex justify="space-between" align="center">
                                    <Text color="gray.600">Additional Fee Final</Text>
                                    <Text fontWeight="600">{formatRupiah(withdrawalData.pg_additional_fee_final)}</Text>
                                </Flex>
                                <Flex justify="space-between" align="center">
                                    <Text color="gray.600">Status</Text>
                                    {getStatusStyle(withdrawalData.status)}
                                </Flex>
                            </Flex>

                            <Flex
                                direction="column"
                                bg="gray.100"
                                borderRadius="12px"
                                p="24px"
                                gap="16px"
                                mt="8px"
                                backgroundColor="#F5F4F5"
                                border={"0.5px solid #7E8587"}>
                                <Flex justify="space-between" align="center">
                                    <Text color="gray.600">Payment Gateway</Text>
                                    <Text fontWeight="600">{withdrawalData.pg_name}</Text>
                                </Flex>
                                <Flex justify="space-between" align="center">
                                    <Text color="gray.600">Channel Bank</Text>
                                    <Text fontWeight="600">{withdrawalData.channel_name}</Text>
                                </Flex>
                                <Flex justify="space-between" align="center">
                                    <Text color="gray.600">Account Number</Text>
                                    <Text fontWeight="600">{withdrawalData.account_number}</Text>
                                </Flex>
                                <Flex justify="space-between" align="center">
                                    <Text color="gray.600">Account Name</Text>
                                    <Text fontWeight="600">{withdrawalData.account_name}</Text>
                                </Flex>
                            </Flex>

                            <Flex justify="center" w="100%" mb="40px">
                                <AButton
                                    size="lg"
                                    width={"250px"}
                                    borderRadius="full"
                                    bg="#0095FF"
                                    color="white"
                                    mt="16px"
                                    _hover={{ bg: '#0077CC' }}
                                    onClick={checkStatus}
                                    isLoading={checkingStatus}>
                                    Check Status
                                </AButton>
                            </Flex>
                        </Flex>
                    )}
                </Flex>
            </Flex>
        </TemplateAuth>
    );
}
