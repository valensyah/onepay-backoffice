import { Flex, Input, Image, Spinner, Text } from '@chakra-ui/react';
import { AButton } from '@/components/button/AButton';
import { InputIconContainer } from './InputIconContainer';
import { useEffect, useState } from 'react';
import { uuid } from 'uuidv4';
import { XFormItemCustomFile } from './interface';
import { XFormLabel } from './XFormLabel';

interface XInputCustomFileProps extends XFormItemCustomFile {}

export function XInputCustomFile(props: XInputCustomFileProps) {
  // let current_date = new Date();
  // const id = current_date.getTime().toString();

  const [id, setId] = useState<string>('');
  const [fileValue, setFileValue] = useState<string>('');
  useEffect(() => {
    const current_date = new Date();
    setId(uuid());
  }, []);

  return (
    <XFormLabel
      prefix={props.prefix}
      isRequired={props.required}
    >
      <InputIconContainer
        style={props.containerStyle}
      >
        <Flex justify="space-between" align="center" width="100%">
          <AButton
            variant={'outline'}
            borderColor={'#B1BBBD'}
            color={'#B1BBBD'}
            p={'12px 48px !important'}
            hidden={props.value ? true : false}
            onClick={(e) => {
              document.getElementById(id)?.click();
            }}
          >
            Upload Logo
          </AButton>
          <Flex align="center" marginLeft={'10px'} hidden={props.value ? false : true}>
            <Image
              w={'18px'}
              h={'18px'}
              objectFit={'contain'}
              src={'/icons/icon-check.svg'}
              marginRight={'8px'}
            />
            <Text fontSize="sm" color="#333" marginRight={'8px'}>
              {props.value
                ? props.placeholder + '.' + props.value.split('.').pop()!
                : ''}
            </Text>
            <Image
              w={'18px'}
              h={'18px'}
              objectFit={'contain'}
              src={'/icons/icon-cross-red.svg'}
              cursor={'pointer'}
              onClick={(e) => {
                if (!props.onChange) {
                  return;
                }
                setFileValue('')
                props.onChange(null);
              }}
            />
          </Flex>
        </Flex>
      </InputIconContainer>

      <Input
        id={id}
        value={fileValue}
        disabled={props.disabled}
        border={`solid 1.8px ${props.error ? 'red !important' : '#C7C9D9'}`}
        type={'file'}
        fontSize={'.9em'}
        p={'12px 12px'}
        h={'54px'}
        accept={props.accept}
        onChange={(e) => {
          if (!props.onChange) {
            return;
          }
          const files = e.target.files;
          if (!files) {
            return;
          }
          props.onChange(files[0]);
        }}
        placeholder={props.placeholder}
        hidden
      />
      {props.loading && (
        <Spinner right={'15px'} mt={'15px'} position={'absolute'} />
      )}
    </XFormLabel>
  );
}
