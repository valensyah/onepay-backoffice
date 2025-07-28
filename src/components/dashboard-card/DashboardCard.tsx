import { Flex, Image, Text } from "@chakra-ui/react";

interface DashboardCardProps {
  title?: string
  description?: string
  bgGradient?: string
  bgColor?: string
  icon?: string
  cleanBg?: boolean
  w?: string | number
  leftAlign?: boolean
  color?: string
  iconWidth?: string | number
  ml?: string | number
}

export function DashboardCard(props: DashboardCardProps) {
  return (
    <Flex
      bg={props.bgColor ?? '#FFF'}
      bgGradient={(props.bgGradient && !props.cleanBg) ? props.bgGradient : ''}
      direction={'column'}
      p={'24px'}
      w={props.w ?? '290px'}
      gap={'20px'}
      borderRadius={10}
      position={'relative'}
      flex={1}>
      <Image 
        objectFit={'contain'}
        position={'absolute'}
        left={0}
        h={'100%'}
        top={0}
        src={props.icon}
        w={props.iconWidth}
        ml={props.ml} />
      <Flex
        direction={'column'}
        gap={'0px'}
        align={props.leftAlign ? 'flex-start' : 'center'}
        color={props.cleanBg ? '#4E4B66' : '#FFF'}>
        <Text 
          color={'grey'}
          fontSize={'.8em'}
          fontWeight={700}>
          { props.title }
        </Text>
        <Text
          mt={'-5px'}
          fontSize={'1.8em'}
          color={props.color??'white'} 
          fontWeight={700}>
          { props.description }
        </Text>
      </Flex>
    </Flex>
  );
}
