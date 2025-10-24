import { AButton } from "@/components/button/AButton";
import { Flex, Text } from "@chakra-ui/react";

interface CardItem {
    biller_name?: string;
    biller_id?: string;
    is_default?: boolean;
}
export function CardBiller(props: CardItem) {
  return (
    <Flex direction={'row'} justify={'space-between'} p={'16px'} rounded={'sm'} bg={'#FFF'} border={'1px solid #7676801F'}>
      <Flex direction={'column'} justify={'start'}>
        <Text fontSize={'sm'} fontWeight={600}>{ props.biller_name ?? 'John Doe' }</Text>
        <Text fontSize={'xs'} color={'#0085E4'} fontWeight={'medium'}>{ props.biller_id ?? '0898228371161' }</Text>
      </Flex>
      <AButton 
        rounded={props.is_default ? 'sm' : 'lg'} 
        p={props.is_default ? '4px 8px' : '4px 12px'} 
        fontWeight={props.is_default ? 600 : 300}
        border={props.is_default ? '' : '1px solid #2394E5'}
        bg={props.is_default ? '#FE6A321A' : '#EDF6FF'}
        color={props.is_default ? '#FE6A32' : '#0085E4'}
      >
        { props.is_default ? 'Default' : 'Set default' }
      </AButton>
    </Flex>
  );
}