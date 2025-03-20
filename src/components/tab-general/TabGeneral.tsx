import { Box, Flex, Text, Tooltip } from '@chakra-ui/react';
import { InfoOutlineIcon } from '@chakra-ui/icons';

export interface ItemTabGeneral {
  label: string;
  key: any;
  tooltip?: string;
}

interface TabGeneralProps {
  tabs: ItemTabGeneral[];
  active?: any;
  onChange?(active: any): void;
}

export function TabGeneral(props: TabGeneralProps) {
  return (
    <Box className="custom-tab-scrollbar" outline={'none'} w={'100%'} overflow={'auto'} position={'relative'}>
      <Flex flex={1} w={'100%'}>
        {props.tabs.map((item: ItemTabGeneral, i: number) => {
          const is_active = item.key === props.active;
          return (
            <Flex
              direction={'column'}
              cursor={'pointer'}
              onClick={() => props.onChange && props.onChange(item.key)}
              key={i}
            >
              {item.tooltip ? (
                <Flex align="center">
                  <Text
                    p={'16px 32px'}
                    fontSize={'.9em'}
                    color={is_active ? '#2394E5' : '#14142B'}
                    w={'max'}
                  >
                    {item.label}
                  </Text>
                  <Tooltip label={item.tooltip} fontSize="md">
                    <InfoOutlineIcon
                      color={is_active ? '#2394E5' : '#14142B'}
                    />
                  </Tooltip>
                </Flex>
              ) : (
                <Text
                  p={'16px 32px'}
                  fontSize={'.9em'}
                  color={is_active ? '#2394E5' : '#14142B'}
                  w={'max'}
                >
                  {item.label}
                </Text>
              )}
              <Box
                w={'100%'}
                h={'2px'}
                bg={is_active ? '#2394E5' : 'transparent'}
              />
            </Flex>
          );
        })}
      </Flex>
    </Box>
  );
}
