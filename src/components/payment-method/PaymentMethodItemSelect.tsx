import { Checkbox, Flex, Image, Text } from "@chakra-ui/react";
import { AvailablePaymentMethod } from "data-design/src/entity/AvailablePaymentMethod.entity";
import { FeeType } from "data-design/src/entity/fee-type.enum";
import { PaymentResourceAccess } from "data-design/src/entity/PaymentResourceAccess.entity";
import { useEffect, useState } from "react";
import { XInputNumber } from "../form/input/XInputNumber";
import { currencyFormatter } from "../input-number";

interface PaymentMethodItemSelectProps {
  data: AvailablePaymentMethod
  pra?: PaymentResourceAccess

  onSelect?(fee: number, fee_type: FeeType, additional_fee: number, additional_fee_type: FeeType, selected: boolean): void

  selected?: boolean
  merchant_base_url?: string
}

function ParseFloat(str: string, val: number) {
  str = str.toString();
  str = str.slice(0, (str.indexOf(".")) + val + 1);
  return str;
}

export function PaymentMethodItemSelect(props: PaymentMethodItemSelectProps) {
  const [value, setValue] = useState<number>(props.pra?.fee ? Math.trunc(props.pra?.fee) as any : Math.trunc(props.data.fee) as any);
  const [additionalValue, setAdditionalValue] = useState<number>(props.pra?.aditional_fee ? props.pra?.aditional_fee : props.data.aditional_fee as any);

  useEffect(() => {
    props.onSelect && props.onSelect(value, FeeType.AMOUNT, additionalValue, FeeType.PERCENT, props.selected ?? false);
  }, [value, additionalValue]);

  return (
    <Flex
      align={'center'}
      bg={'#FFF'}
      p={'8px 17px'}
      gap={'12px'}
      border={'solid 1px #EEE'}>
      <Flex
        flex={3}
        gap={'12px'}
        align={'center'}>
        <Checkbox
          fontWeight={700}
          isChecked={props.selected}
          disabled={props.data.status === 'INACTIVE' ? true : false}
          onChange={() => props.onSelect && props.onSelect(value, FeeType.AMOUNT, additionalValue, FeeType.PERCENT, !(props.selected ?? false))} />
        <Flex flexDirection={'column'}>
          <Flex>
            <Image
              w={'70px'}
              objectFit={'contain'}
              src={`${props.merchant_base_url}/logos/${props.data.logo}`} />
            <Text marginLeft={'10px'}>
              {props.data.name}
            </Text>
          </Flex>
          {
            props.data.status == 'ACTIVE' ?
              <Flex
                bg={'#D0F0C0'}
                marginTop={'5px'}
                paddingLeft={'10px'}
                paddingRight={'10px'}
                borderRadius={'10px'}
                fontSize={'8pt'}
                width={'120px'}>
                Channel is <Text color={'green'} marginLeft={'5px'}>Active</Text>
              </Flex>
              :
              <Flex
                bg={'#F8D4D4'}
                marginTop={'5px'}
                paddingLeft={'10px'}
                paddingRight={'10px'}
                borderRadius={'10px'}
                fontSize={'8pt'}
                width={'120px'}>
                Channel is <Text color={'red'} marginLeft={'5px'}>Inactive</Text>
              </Flex>

          }
        </Flex>

      </Flex>
      <Flex direction={'row'} gap={'20px'}>
        <Flex
          flex={1}
          direction={'column'}
          gap={'4px'}>
          <Text
            color={'#7A7575'}
            fontSize={'.8em'}>
            Custom Fee (AMOUNT)<span style={{ color: 'red' }}> * </span>
          </Text>
          <XInputNumber
            key={"fee"}
            label={"Fee"}
            placeholder={'Fee'}
            type={"number"}
            disabled={props.data.status === 'INACTIVE' ? true : false}
            value={typeof String(value) === 'string' ? Number(String(value).replace(/,/g, '')).toLocaleString() : Number(String(value).toLocaleString())}
            onChange={setValue} />
          <Flex>
            <Flex
              align={'center'}
              gap={'3px'}
              p={'2px 4px'}
              border={'solid .5px #7A7575'}
              bg={'#F0EEEE'}
              borderRadius={7}>
              <Image
                src={'/icons/icon-info-gray.svg'}
                w={'12px'}
                h={'12px'}
                objectFit={'contain'} />
              <Text
                color={'#666060'}
                fontSize={'.7em'}>
                Default fee {currencyFormatter.format(props.data.fee)}
              </Text>
            </Flex>
          </Flex>
        </Flex>
        <Flex
          flex={1}
          direction={'column'}
          gap={'4px'}>
          <Text
            color={'#7A7575'}
            fontSize={'.8em'}>
            Custom Additional Fee (%)<span style={{ color: 'red' }}> * </span>
          </Text>
          <XInputNumber
            key={""}
            placeholder={'Additional Fee'}
            type={"number"}
            value={ParseFloat(String(additionalValue), 2)}
            disabled={props.data.status === 'INACTIVE' ? true : false}
            onChange={(value: string) => {
              const numValue = parseFloat(value.replace(/,/g, ''));
              if (numValue > 100) {
                alert("Maximal is 100%");
                setAdditionalValue(100);
                return;
              }
              // @ts-ignore
              setAdditionalValue(value)
            }
            }
          />
          <Flex>
            <Flex
              align={'center'}
              gap={'3px'}
              p={'2px 4px'}
              border={'solid .5px #7A7575'}
              bg={'#F0EEEE'}
              borderRadius={7}>
              <Image
                src={'/icons/icon-info-gray.svg'}
                w={'12px'}
                h={'12px'}
                objectFit={'contain'} />
              <Text
                color={'#666060'}
                fontSize={'.7em'}>
                Default additional fee {parseFloat(String(props.data.aditional_fee)).toString() + '%'}
              </Text>
            </Flex>
          </Flex>
        </Flex>
      </Flex>
    </Flex>
  );
}
