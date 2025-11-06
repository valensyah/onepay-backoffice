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
    <Flex direction={'column'} gap={'8px'} p={'16px'} rounded={'sm'} bg={'#FFF'} border={props.limit_status.toLowerCase() === 'warning' ? '1px solid #FE6A32' : props.merchant_mid[0].is_active ? '1px solid #0085E4' : '1px solid #7676801F'}>
      <Flex direction={'row'} gap={'8px'} justify={'space-between'} align={'center'} pb={'8px'} borderBottom={'1px solid #C4C4C4'}>
        <Flex direction={'column'} justify={'start'}>
          <Text fontSize={'sm'} fontWeight={600}>{ props.name ?? '-' }</Text>
          <Text fontSize={'xs'} color={props.merchant_mid[0].is_active && props.limit_status.toLowerCase() === 'warning' ? '#7E8587' : '#0085E4'} fontWeight={'medium'}>{ props.mid ?? '-' }</Text>
        </Flex>
        
          {props.merchant_mid[0].is_active && props.limit_status.toLowerCase() === 'warning' && (
            <Flex gap={'8px'}>
              <Text
                rounded={'md'}
                p={'4px 12px'}
                fontWeight={600}
                border={''}
                bg={'#FE6A321A'}
                color={'#FE6A32'}
                fontSize={'xs'}
                onClick={() => props.applyMID({
                  midId: props.id,
                  pgId: props.pgId,
                })}
                h={'fit-content'}
              >
                Limit Warning
              </Text>
              <Text
                rounded={'md'}
                p={'4px 12px'}
                fontWeight={600}
                border={''}
                bg={'#EDF6FF'}
                color={'#0085E4'}
                fontSize={'xs'}
                onClick={() => props.applyMID({
                  midId: props.id,
                  pgId: props.pgId,
                })}
                h={'fit-content'}
              >
                Active
              </Text>
            </Flex>
          )}
          
          {props.merchant_mid[0].is_active && props.limit_status.toLowerCase() !== 'warning' && (
            <Text
              rounded={'md'}
              p={'4px 12px'}
              fontWeight={600}
              border={''}
              bg={'#EDF6FF'}
              color={'#0085E4'}
              fontSize={'xs'}
              onClick={() => props.applyMID({
                midId: props.id,
                pgId: props.pgId,
              })}
              h={'fit-content'}
            >
              Active
            </Text>
          )}
          
          {!props.merchant_mid[0].is_active && (
            <Text
              rounded={'md'}
              p={'4px 12px'}
              fontWeight={300}
              border={'1px solid #2394E5'}
              bg={'#0085E4'}
              color={'#FFFFFF'}
              fontSize={'10px'}
              onClick={() => props.applyMID({
                midId: props.id,
                pgId: props.pgId,
              })}
              h={'fit-content'}
            >
              Apply this MID
            </Text>
          )}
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