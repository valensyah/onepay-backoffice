'use client'

import { Flex, Text } from "@chakra-ui/react"
import { XForm } from "@/components/form/XForm"
import { Checkbox } from "@chakra-ui/react"
import { AButton } from "@/components/button/AButton"
import { useEffect, useState } from "react"
import { IPagination } from "@/util"
import { FlowType } from "data-design/src/entity/FlowType.entity"
import { WhitelistIP } from "data-design/src/entity/WhitelistIP.entity"

export function EditIPModal({
    data,
    onClose,
    editIP,
    flow_type
}: {
    data: WhitelistIP | undefined
    onClose: () => void;
    editIP: (ip_address: string, whitelistAssign: { flow_type_id: number | undefined }[]) => void;
    flow_type: IPagination<FlowType>
}) {
    const [ip_address, setIpAddress] = useState<string>('');
    const [whitelistAssign, setWhitelistAssign] = useState<{ flow_type_id: number | undefined }[]>([]);

    useEffect(() => {
        setIpAddress(data?.ip || '');
        setWhitelistAssign(data?.whitelist_flow_types.map(val => ({ flow_type_id: val.flowType.id })) || []);
    }, [data])
  return (
    <Flex direction={'column'} gap={'24px'}>
        <Flex direction={'column'} gap={'8px'}>
            <Text fontSize={'24px'} fontWeight={'extra-bold'} color={'#555770'}>Edit IP Address</Text>
            <Text fontSize={'14px'} fontWeight={'light'} color={'#14142B'}>{data?.ip}</Text>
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
        {
            flow_type?.data.map((item: any, index: number) => {
                return <Flex key={index} direction={'row'} justify={'space-between'} py={'12px'} px={'10px'} borderBottom={'1px'} borderColor={'#F0EEEE'}>
                    <Flex direction={'column'}>
                        <Text fontSize={'12px'} fontWeight={'bold'} color={'#000000'}>{ item.name }</Text>
                        <Text fontSize={'11px'} fontWeight={'light'} color={'#7E8587'}>{ item.description }</Text>
                    </Flex>
                    <Checkbox isChecked={whitelistAssign.some((items) => items.flow_type_id === item.id)} onChange={(val) => {
                        if (val.target.checked) {
                            setWhitelistAssign(prev => [...prev, { flow_type_id: item.id }]);
                        } else {
                            setWhitelistAssign(prev => prev.filter((val) => val.flow_type_id !== item.id));
                        }
                    }} />
                </Flex>
            })
        }
      </Flex>
      <Flex mt={'16px'} gap={'24px'} w={'100%'}>
        <AButton w={'48%'} bg={'transparent'} color={'#7E8587'} border={'1px'} borderColor={'#7E8587'} onClick={onClose}>Cancel</AButton>
        <AButton w={'48%'} isDisabled={!ip_address || ip_address.length < 9} onClick={() => editIP(ip_address, whitelistAssign)}>Save Whitelist</AButton>
      </Flex>
    </Flex>
  )
}