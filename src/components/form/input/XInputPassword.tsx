import { Input, Box, Checkbox } from '@chakra-ui/react';
import React, { useState } from 'react';
import { XFormItem, XFormItemPassword } from "../interface";
import { Flex } from '@chakra-ui/react';

interface XInputPasswordProps extends XFormItemPassword {}

export function XInputPassword(props: XInputPasswordProps) {
  const [show, setShow] = useState<boolean>(false);
  const isError = Boolean(props.error);

  return (
    <>
      <Input 
        disabled={props.disabled}
        type={show ? 'text' : 'password'}
        value={props.value}
        border={isError ? 'solid 1px red !important' : 'solid 1px #A0A3BD !important'}
        fontSize={'.9em'}
        p={'12px'}
        onChange={e => props.onChange && props.onChange(e.target.value)}
        placeholder={props.placeholder}
        onKeyDown={props.onKeyDown} 
      />
      {isError && (
        <Box color="red" fontSize="0.8em" mt="2px">
          {props.error}
        </Box>
      )}
      <Flex 
        position={'absolute'}
        marginTop={'11px'}
        right={'20px'}
        cursor={'pointer'}
        zIndex={999}
      >
        <Checkbox onChange={e => setShow(e.target.checked)}></Checkbox>
      </Flex>
    </>
  );
}