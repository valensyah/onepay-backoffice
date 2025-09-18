'use client'

import { Flex, Text } from "@chakra-ui/react"
import { XForm } from "@/components/form/XForm"
import { Checkbox } from "@chakra-ui/react"
import { AButton } from "@/components/button/AButton"
import { useEffect, useState } from "react"
import { IPagination } from "@/util"
import { FlowType } from "data-design/src/entity/FlowType.entity"
import axios from "axios"

export function EditIPModal({
    data,
    onClose,
    editIP
}: {
    data: {
        ip: string;
        is_cash_in: boolean;
        is_cash_out: boolean;
        is_rate_limit: boolean;
    }
    onClose: () => void;
    editIP: (ip_address: string, whitelistAssign: { flow_type_id: number | undefined }[]) => void;
}) {
    const [ip_address, setIpAddress] = useState<string>('');
    const [is_cash_in, setIsCashIn] = useState<boolean>(true);
    const [is_cash_out, setIsCashOut] = useState<boolean>(true);
    const [is_rate_limit, setIsRateLimit] = useState<boolean>(true);
    const [flow_type, setFlowType] = useState<IPagination<FlowType>>({
        data: [],
        total: 0,
    });
    const [whitelistAssign, setWhitelistAssign] = useState<{ flow_type_id: number | undefined }[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    async function getFlowType() {
        setLoading(true);
        try {
            const response = (await axios.get('/flow-type', {
            params: {
                limit: 10,
                offset: 0
            }
            })).data
            setFlowType(response);
            setWhitelistAssign([
                { flow_type_id: response.data.find((item: FlowType) => item.code === 'CASH_IN')?.id },
                { flow_type_id: response.data.find((item: FlowType) => item.code === 'CASH_OUT')?.id },
                { flow_type_id: response.data.find((item: FlowType) => item.code === 'RATE_LIMIT')?.id },
            ])
        } catch (err: any) {
            alert(err.response.data.toString());
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getFlowType();
        setIpAddress(data.ip);
        setIsCashIn(data.is_cash_in);
        setIsCashOut(data.is_cash_out);
        setIsRateLimit(data.is_rate_limit);
    }, [])

    useEffect(() => {
        const typeCashIn = 'CASH_IN'
        if (is_cash_in) {
            setWhitelistAssign(prev => [...prev, { flow_type_id: flow_type.data.find((item) => item.code === typeCashIn)?.id}]);
        } else {
            setWhitelistAssign(prev => prev.filter((item) => item.flow_type_id !== flow_type.data.find((item) => item.code === typeCashIn)?.id));
        }

        setWhitelistAssign(prev => prev.filter(item => Object.keys(item).length > 0))
    }, [is_cash_in])

    useEffect(() => {
        const typeCashOut = 'CASH_OUT'
        if (is_cash_out) {
            setWhitelistAssign(prev => [...prev, { flow_type_id: flow_type.data.find((item) => item.code === typeCashOut)?.id}]);
        } else {
            setWhitelistAssign(prev => prev.filter((item) => item.flow_type_id !== flow_type.data.find((item) => item.code === typeCashOut)?.id));
        }

        setWhitelistAssign(prev => prev.filter(item => Object.keys(item).length > 0))
    }, [is_cash_out])

    useEffect(() => {
        const typeRateLimit = 'RATE_LIMIT'
        if (is_rate_limit) {
            setWhitelistAssign(prev => [...prev, { flow_type_id: flow_type.data.find((item) => item.code === typeRateLimit)?.id}]);
        } else {
            setWhitelistAssign(prev => prev.filter((item) => item.flow_type_id !== flow_type.data.find((item) => item.code === typeRateLimit)?.id));
        }

        setWhitelistAssign(prev => prev.filter(item => Object.keys(item).length > 0))
    }, [is_rate_limit])
  return (
    <Flex direction={'column'} gap={'24px'}>
        <Flex direction={'column'} gap={'8px'}>
            <Text fontSize={'24px'} fontWeight={'extra-bold'} color={'#555770'}>Edit IP Address</Text>
            <Text fontSize={'14px'} fontWeight={'light'} color={'#14142B'}>{data.ip}</Text>
        </Flex>
      <Flex direction={'column'} gap={'8px'}>
        <Flex direction={'column'}>
            <Flex gap={'8px'}>
                <Text fontSize={'14px'} fontWeight={'bold'} color={'#7A7575'}>IP Address</Text>
                <Text fontSize={'14px'} fontWeight={'bold'} color={'#FF3B3B'}>*</Text>
            </Flex>
            <XForm
                color={'#7A7575'}
                w={'100%'}
                forms={[
                {
                    key: 'ip_address',
                    placeholder: 'EG. 192.168.1.1',
                    type: 'text',
                    value: ip_address,
                    onChange: setIpAddress,
                    required: true,
                },
                ]}
            />
        </Flex>
        <Flex direction={'row'} justify={'space-between'} py={'12px'} px={'10px'} borderBottom={'1px'} borderColor={'#F0EEEE'}>
            <Flex direction={'column'}>
                <Text fontSize={'12px'} fontWeight={'bold'} color={'#000000'}>Cash In</Text>
                <Text fontSize={'11px'} fontWeight={'light'} color={'#7E8587'}>Allowed to access the Transaction via API</Text>
            </Flex>
            <Checkbox isChecked={is_cash_in} onChange={(val) => setIsCashIn(val.target.checked)} />
        </Flex>
        <Flex direction={'row'} justify={'space-between'} py={'12px'} px={'10px'} borderBottom={'1px'} borderColor={'#F0EEEE'}>
            <Flex direction={'column'}>
                <Text fontSize={'12px'} fontWeight={'bold'} color={'#000000'}>Cash Out</Text>
                <Text fontSize={'11px'} fontWeight={'light'} color={'#7E8587'}>Allowed to access the Disbursement via API</Text>
            </Flex>
            <Checkbox isChecked={is_cash_out} onChange={(val) => setIsCashOut(val.target.checked)} />
        </Flex>
        <Flex direction={'row'} justify={'space-between'} py={'12px'} px={'10px'} borderBottom={'1px'} borderColor={'#F0EEEE'}>
            <Flex direction={'column'}>
                <Text fontSize={'12px'} fontWeight={'bold'} color={'#000000'}>Rate Limit</Text>
                <Text fontSize={'11px'} fontWeight={'light'} color={'#7E8587'}>Maximum of 1200 requests every 10 minutes. limit is exceeded</Text>
            </Flex>
            <Checkbox isChecked={is_rate_limit} onChange={(val) => setIsRateLimit(val.target.checked)} />
        </Flex>
      </Flex>
      <Flex mt={'16px'} gap={'24px'} w={'100%'}>
        <AButton w={'48%'} bg={'transparent'} color={'#7E8587'} border={'1px'} borderColor={'#7E8587'} onClick={onClose}>Cancel</AButton>
        <AButton w={'48%'} isDisabled={!ip_address || ip_address.length < 9} onClick={() => editIP(ip_address, whitelistAssign)}>Save Whitelist</AButton>
      </Flex>
    </Flex>
  )
}