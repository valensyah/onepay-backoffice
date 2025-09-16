'use client'

import { Flex, Text } from "@chakra-ui/react"
import { XForm } from "@/components/form/XForm"
import { Checkbox } from "@chakra-ui/react"
import { AButton } from "@/components/button/AButton"
import { useState } from "react"

export function EditIPModal({
    data,
    onClose,
}: {
    data: {
        ip: string;
        is_cash_in: boolean;
        is_cash_out: boolean;
        is_rate_limit: boolean;
    }
    onClose: () => void;
}) {
    const [ip_address, setIpAddress] = useState<string>('');
    const [is_cash_in, setIsCashIn] = useState<boolean>(true);
    const [is_cash_out, setIsCashOut] = useState<boolean>(true);
    const [is_rate_limit, setIsRateLimit] = useState<boolean>(true);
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
            <Checkbox isChecked={data.is_cash_in} onChange={(val) => setIsCashIn(val.target.checked)} />
        </Flex>
        <Flex direction={'row'} justify={'space-between'} py={'12px'} px={'10px'} borderBottom={'1px'} borderColor={'#F0EEEE'}>
            <Flex direction={'column'}>
                <Text fontSize={'12px'} fontWeight={'bold'} color={'#000000'}>Cash Out</Text>
                <Text fontSize={'11px'} fontWeight={'light'} color={'#7E8587'}>Allowed to access the Disbursement via API</Text>
            </Flex>
            <Checkbox isChecked={data.is_cash_out} onChange={(val) => setIsCashOut(val.target.checked)} />
        </Flex>
        <Flex direction={'row'} justify={'space-between'} py={'12px'} px={'10px'} borderBottom={'1px'} borderColor={'#F0EEEE'}>
            <Flex direction={'column'}>
                <Text fontSize={'12px'} fontWeight={'bold'} color={'#000000'}>Rate Limit</Text>
                <Text fontSize={'11px'} fontWeight={'light'} color={'#7E8587'}>Maximum of 1200 requests every 10 minutes. limit is exceeded</Text>
            </Flex>
            <Checkbox isChecked={data.is_rate_limit} onChange={(val) => setIsRateLimit(val.target.checked)} />
        </Flex>
      </Flex>
      <Flex mt={'16px'} gap={'24px'} w={'100%'}>
        <AButton w={'48%'} bg={'transparent'} color={'#7E8587'} border={'1px'} borderColor={'#7E8587'} onClick={onClose}>Cancel</AButton>
        <AButton w={'48%'} isDisabled={!ip_address || ip_address.length < 9}>Save Whitelist</AButton>
      </Flex>
    </Flex>
  )
}