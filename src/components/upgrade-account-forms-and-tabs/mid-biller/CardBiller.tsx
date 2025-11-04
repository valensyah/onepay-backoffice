import { AButton } from "@/components/button/AButton";
import { Flex, Text } from "@chakra-ui/react";
import { MIDList } from "data-design/src/entity/MIDList.entity";
import { currencyFormatter } from "@/util";

interface CardBillerProps {
    applyMID: (params: { midId: number, pgId: number }) => Promise<void>,
    pgId: number,
}
export function CardBiller(props: MIDList & CardBillerProps) {
  return (
    <Flex direction={'column'} gap={'8px'} p={'16px'} rounded={'sm'} bg={'#FFF'} border={'1px solid #7676801F'}>
      <Flex direction={'row'} gap={'8px'} justify={'space-between'} align={'center'} pb={'8px'} borderBottom={'1px solid #C4C4C4'}>
        <Flex direction={'column'} justify={'start'}>
          <Text fontSize={'sm'} fontWeight={600}>{ props.name ?? '-' }</Text>
          <Text fontSize={'xs'} color={'#0085E4'} fontWeight={'medium'}>{ props.mid ?? '-' }</Text>
        </Flex>
        <Text 
          rounded={'md'}
          p={'4px 12px'}
          fontWeight={props.merchant_mid[0].is_active ? 600 : 300}
          border={props.merchant_mid[0].is_active || props.limit_status.toLowerCase() === 'warning' ? '' : '1px solid #2394E5'}
          bg={props.merchant_mid[0].is_active ? props.limit_status.toLowerCase() === 'warning' ? '#FE6A321A' : '#EDF6FF' : '#0085E4'}
          color={props.merchant_mid[0].is_active ? props.limit_status.toLowerCase() === 'warning' ? '#FE6A32' : '#0085E4' : '#FFFFFF'}
          fontSize={props.merchant_mid[0].is_active ? 'xs' : '10px'}
          onClick={() => props.applyMID({
              midId: props.id,
              pgId: props.pgId,
          })}
          h={'fit-content'}
        >
          { props.merchant_mid[0].is_active ? props.limit_status.toLowerCase() === 'warning' ? 'Limit Warning' : 'Active' : 'Apply this MID' }
        </Text>
      </Flex>
      <Text fontSize={'xs'} fontWeight={'medium'}>
        <span style={{ 
          color: props.merchant_mid[0].is_active ? 
          props.limit_status.toLowerCase() === 'warning' ? 
          '#FE6A32' : '#0085E4' : '#7E8587',
          fontWeight: 400
          }}
        >
          { currencyFormatter.format(props.daily_limit_used) }
        </span> <span style={{ color: '#7E8587', fontWeight: 500 }}>of</span> <span style={{ color: '#7E8587', fontWeight: 400 }}>
          { currencyFormatter.format(props.daily_limit) }
        </span>
      </Text>
    </Flex>
  );
}