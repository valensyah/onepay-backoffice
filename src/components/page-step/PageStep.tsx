import { Flex, Image, Link, Text } from "@chakra-ui/react";

export interface PageStepItem {
  label: string
  href?: string
}

interface PageStepProps {
  icon?: string
  items?: PageStepItem[]
}

export function PageStep(props: PageStepProps) {
  return (
    <Flex
      align={'center'}
      gap={'8px'}>
      <Flex
        w={'32px'}
        h={'32px'}
        bg={'#FFF'}
        align={'center'}
        justify={'center'}
        borderRadius={999}>
        <Image
          src={props.icon ?? '/icons/icon-gray-dashboard.svg'}
          objectFit={'contain'}
          w={'18px'}
          h={'18px'} />
      </Flex>
      {
        (props.items ?? []).map((item: PageStepItem, i: number) => (
          <Flex
            key={i}
            align={'center'}
            gap={'8px'}>
            <Image
              src={'/icons/icon-arrow-right.svg'}
              objectFit={'contain'}
              w={'14px'}
              h={'14px'} />
            <Link href={item.href}>
              <Text
                bg={item.href ? '' : '#14142B19'}
                borderRadius={7}
                p={'5px 10px'}
                fontSize={'.8em'}
                >
                { item.label }
              </Text>
            </Link>
          </Flex>
        ))
      }
    </Flex>
  );
}
