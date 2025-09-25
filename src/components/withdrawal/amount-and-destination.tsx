import { Flex, Spinner, Text, useToast } from "@chakra-ui/react";
import Link from "next/link";
import { AButton } from "../button/AButton";
import { XForm } from "../form/XForm";
import Image from "next/image";
import { useState, useEffect } from "react";
import axios from "axios";
import { MasterChannel } from "data-design/src/entity/MasterChannel.entity";
import { formatRupiah } from "../input-number";
import { defaultErrorToastProps } from "@/util";

interface AmountAndDestinationProps {
    selectedChannel: { label: string | undefined, value: number }
    setSelectedChannel: (channel: { label: string | undefined, value: number }) => void
    acc_number: number
    setAccNumber: (acc_number: number) => void
    amount: number
    setAmount: (amount: number) => void
    handleInquiry: () => void
    pg: { name: string, id: number }
}

export default function AmountAndDestination(props: AmountAndDestinationProps) {
    const { 
        selectedChannel, 
        setSelectedChannel, 
        acc_number, 
        setAccNumber, 
        amount, 
        setAmount, 
        handleInquiry, 
        pg 
    } = props;
    const [channel, setChannel] = useState<{
        label: string
        value: string
    }[]>([]);
    const [balance, setBalance] = useState<{ status: string, message: string, balance: number }>();
    const [loading, setLoading] = useState<boolean>(false);
    const toast = useToast();

    async function getChannel() {
        setLoading(true)
        try {
            const response = (await axios.get('/multi-biller/channel/filter', { 
                params: {
                    limit: 9999,
                    offset: 0,
                    group: 'WITHDRAW',
                }
            })).data;
            setChannel(response?.data?.map((mc: MasterChannel) => ({
                label: mc.name,
                value: mc.id,
            })) || []);
            setLoading(false)
        } catch (error: any) {
            setLoading(false);
            toast({
                description: error.response.data.toString(),
                ...defaultErrorToastProps
            })
        }
    }

    async function getBalance() {
        try {
            const response = (await axios.get(`/balance-pg/${pg.id}`)).data;
            setBalance(response);
        } catch (error: any) {
            toast({
                description: error.response.data.toString(),
                ...defaultErrorToastProps,
            });
        }
    }

    async function handleInquiryAccount() {
        handleInquiry();
    }
    useEffect(() => {
        getChannel();
        getBalance();
    }, []);
    return (
        <Flex direction={'column'} w={'100%'} gap={'40px'}>
            {
                loading ? (
                    <Flex direction={'column'} justify="center" gap={'8px'} align="center" h="120px">
                        <Spinner size="lg" />
                        <Text fontSize={'14px'} fontWeight={400} color={'#7A7575'}>Loading ...</Text>
                    </Flex>
                ) : <>
                    <Flex bgGradient={'linear(to-r, #EDF6FF 77.69%, #E1D6FE 105.28%)'} w={'100%'} direction={'column'} gap={'16px'} py={'16px'} px={'20px'} rounded={'lg'}>
                        <Flex direction={'column'} gap={'4px'}>
                            <Text color={'#252525'} fontSize={'16px'} fontWeight={'semibold'} mb={'4px'}>Balance PG {pg.name}</Text>
                            <Text color={'#0085E4'} fontSize={'22px'} fontWeight={'semibold'}>{formatRupiah(Number(balance?.balance) || 0)}</Text>
                        </Flex>
                        <Flex direction={'row'} gap={'8px'} alignItems={'center'}>
                            <Image src={'/icons/icon-info-blue.svg'} width={18} height={18} alt={'icon info blue'} />
                            <Text color={'#555770'} fontWeight={'semibold'} fontSize={'12px'}>Includes Balance from Merchant, OnePay, Aggregator, and Other Sharing Fee</Text>
                        </Flex>
                    </Flex>
                    <Flex direction={'row'} gap={'2%'} w={'100%'} flexWrap={'wrap'}>
                        <Flex direction={'column'} flexBasis={'49%'}>
                            <Flex gap={'8px'}>
                                <Text fontSize={'14px'} fontWeight={'bold'} color={'#7A7575'}>Channel Destination</Text>
                                <Text fontSize={'14px'} fontWeight={'bold'} color={'#FF3B3B'}>*</Text>
                            </Flex>
                            <XForm
                                color={'#7A7575'}
                                w={'100%'}
                                forms={[
                                {
                                    key: 'channel',
                                    placeholder: 'Select channel',
                                    type: 'dropdown',
                                    options: channel,
                                    value: selectedChannel?.value,
                                    onChange: (e) => {
                                        const channelSelect = channel.find((x) => Number(x.value) === Number(e));
                                        setSelectedChannel({ label: channelSelect?.label, value: Number(channelSelect?.value) });
                                    },
                                    required: true,
                                },
                                ]}
                            />
                        </Flex>
                        <Flex direction={'column'} flexBasis={'49%'}>
                            <Flex gap={'8px'}>
                                <Text fontSize={'14px'} fontWeight={'bold'} color={'#7A7575'}>Account Number</Text>
                                <Text fontSize={'14px'} fontWeight={'bold'} color={'#FF3B3B'}>*</Text>
                            </Flex>
                            <XForm
                                color={'#7A7575'}
                                w={'100%'}
                                forms={[
                                {
                                    key: 'account_number',
                                    placeholder: 'Type account number',
                                    type: 'number',
                                    value: acc_number,
                                    onChange: (e) => {
                                        setAccNumber(e);
                                    },
                                    required: true,
                                    onKeyDown: (e) => {
                                        if (e.key !== "Backspace" && e.key !== "Delete" && Number.isNaN(Number(e.key))) {
                                            e.preventDefault();
                                        }
                                    },
                                    style: {
                                        border: '1px',
                                        borderColor: '#A0A3BD'
                                    },
                                },
                                ]}
                            />
                        </Flex>
                        <Flex direction={'column'} flexBasis={'100%'} mt={'16px'}>
                            <Flex gap={'8px'}>
                                <Text fontSize={'14px'} fontWeight={'bold'} color={'#7A7575'}>Amount</Text>
                                <Text fontSize={'14px'} fontWeight={'bold'} color={'#FF3B3B'}>*</Text>
                            </Flex>
                            <XForm
                                color={'#7A7575'}
                                w={'100%'}
                                forms={[
                                {
                                    key: 'amount',
                                    placeholder: 'Type amount',
                                    type: 'number',
                                    value: amount.toLocaleString('en-US'),
                                    onChange: (e) => {
                                        const num = Number(e.replace(/\./g, ''));
                                        setAmount(num);
                                    },
                                    required: true,
                                    style: {
                                        border: '1px',
                                        borderColor: '#A0A3BD'
                                    },
                                    onKeyDown: (e) => {
                                        if (e.key !== "Backspace" && e.key !== "Delete" && e.key !== "." && Number.isNaN(Number(e.key))) {
                                            e.preventDefault();
                                        }
                                    },
                                },
                                ]}
                            />
                        </Flex>
                    </Flex>
                    <Flex justify={'start'} gap={'16px'}>
                        <AButton rounded={'full'} bg={'transparent'} color={'#7E8587'} border={'1px'} borderColor={'#7E8587'} py={'10px'} px={'24px'}>
                            <Link href={`/main/withdrawal`} passHref style={{ width: '100%', height: '100%' }}>
                                <Text fontWeight={700}>Cancel</Text>
                            </Link>
                        </AButton>
                        <AButton 
                            rounded={'full'} 
                            bg={'#0085E4'} 
                            color={'white'} 
                            py={'10px'} 
                            px={'24px'}
                            isDisabled={!selectedChannel}
                            onClick={() => handleInquiryAccount()}
                        >
                            <Text fontWeight={700}>Check Account</Text>
                        </AButton>
                    </Flex>
                </>
            }
        </Flex>
    )
}