import { AButton } from "@/components/button/AButton";
import { Flex, Text } from "@chakra-ui/react";
import { MIDList } from "data-design/src/entity/MIDList.entity";

interface CardBillerProps {
    applyMID: (params: { midId: number, pgId: number }) => Promise<void>,
    pgId: number,
}
export function CardBiller(props: MIDList & CardBillerProps) {
  return (
    <Flex direction={'row'} gap={'8px'} justify={'space-between'} p={'16px'} rounded={'sm'} bg={'#FFF'} border={'1px solid #7676801F'}>
      <Flex direction={'column'} justify={'start'}>
        <Text fontSize={'sm'} fontWeight={600}>{ props.name ?? '-' }</Text>
        <Text fontSize={'xs'} color={'#0085E4'} fontWeight={'medium'}>{ props.mid ?? '-' }</Text>
      </Flex>
      <AButton 
        rounded={props.merchant_mid[0].is_active ? 'sm' : 'lg'} 
        py={'4px'}
        px={props.merchant_mid[0].is_active ? '8px' : '12px'}
        fontWeight={props.merchant_mid[0].is_active ? 600 : 300}
        border={props.merchant_mid[0].is_active ? '' : '1px solid #2394E5'}
        bg={props.merchant_mid[0].is_active ? '#FE6A321A' : '#EDF6FF'}
        color={props.merchant_mid[0].is_active ? '#FE6A32' : '#0085E4'}
        fontSize={props.merchant_mid[0].is_active ? 'xs' : '10px'}
        onClick={() => props.applyMID({
            midId: props.id,
            pgId: props.pgId,
        })}
      >
        { props.merchant_mid[0].is_active ? 'Default' : 'Set default' }
      </AButton>
    </Flex>
  );
}