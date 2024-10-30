import { Box, Flex, Text, Tooltip, Image } from '@chakra-ui/react';
import { CSSProperties } from 'react';

interface XFormLabelProps {
  label?: string;
  prefix?: string;
  style?: CSSProperties;
  children: any;
  rowMode?: boolean;
  color?: string;
  withBorder?: boolean;
  index?: number;
  tooltip?: string;
  bottom_text?: string;
  isRequired?: boolean;
}

export function XFormLabel(props: XFormLabelProps) {
  return (
    <Flex
      direction={props.rowMode ? 'row' : 'column'}
      align={props.rowMode ? 'center' : ''}
      style={props.style}
      gap={'4px'}
      flex={1}
      borderTop={
        props.withBorder && props.index === 0
          ? 'solid 1px rgba(0, 0, 0, .12)'
          : ''
      }
      borderBottom={props.withBorder ? 'solid 1px rgba(0, 0, 0, .12)' : ''}
    >
      <Flex direction={'row'} gap={'9.3px'} alignItems={'center'}>
        {props.label && (
          <Text
            flex={props.rowMode ? 1 : ''}
            fontWeight={400}
            p={props.rowMode ? '18px 18px' : ''}
            color={props.color ?? '#A0A3BD'}
            fontSize={'.9em'}
          >
            {props.label}
          </Text>
        )}
        {props.isRequired && <Text color={'red'}>*</Text>}
        {props.tooltip && (
          <Tooltip label={props.tooltip} fontSize="sm">
            <Image src="/icons/information_tooltip.svg" />
          </Tooltip>
        )}
      </Flex>
      <Flex flex={props.rowMode ? 4 : ''} align={'center'} gap={'12px'}>
        {props.prefix && <Text fontWeight={600}>{props.prefix}</Text>}
        <Flex
          flex={1}
          position={'relative'}
          direction={'column'}
          pr={props.rowMode ? '24px' : ''}
        >
          {props.children}
        </Flex>
      </Flex>
      {props.bottom_text && (
        <Flex
          direction={'row'}
          gap={'9.3px'}
          alignItems={'center'}
          bg={'#F7F7F7'}
          p={0.1}
        >
          <Text
            px={1}
            flex={props.rowMode ? 1 : ''}
            fontWeight={400}
            p={props.rowMode ? '18px 18px' : ''}
            color={props.color ?? '#A0A3BD'}
            fontSize={'.6em'}
          >
            {props.bottom_text}
          </Text>
        </Flex>
      )}
    </Flex>
  );
}
