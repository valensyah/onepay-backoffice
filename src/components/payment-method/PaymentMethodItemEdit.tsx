import { Flex, Image, Text } from "@chakra-ui/react";
import { PaymentResourceAccess } from "data-design/src/entity/PaymentResourceAccess.entity";
import { useEffect, useState } from "react";
import { XInputNumber } from "../form/input/XInputNumber";

interface PaymentMethodItemEditProps {
  data: PaymentResourceAccess
  merchant_base_url?: string
  tabCurrent?: string
}

export function PaymentMethodItemEdit(props: PaymentMethodItemEditProps) {
  const [temp, setTemp] = useState<PaymentResourceAccess>(props.data);

  // Handle data updates

  useEffect(() => {
    setTemp(props.data);
  }, [temp, props.data]);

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
        <Flex flexDirection={'column'}>
          <Flex>
            <Image
              w={'50px'}
              h={'30px'}
              objectFit={'contain'}
              src={`${props.merchant_base_url}/logos/${props.data.available_payment_method.logo}`} />
            <Text marginLeft={'10px'}>
              {props.data.available_payment_method.name}
            </Text>
          </Flex>
          {
            props.data.available_payment_method.status == 'ACTIVE' ?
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
                width={'170px'}>
                Channel is currently <Text color={'red'} marginLeft={'5px'}>Inactive</Text>
              </Flex>

          }
        </Flex>
      </Flex>
      <Flex
        flex={1}
        direction={'column'}>
        <Text
          color={'#7A7575'}
          fontSize={'.8em'}>
          Fee (AMOUNT) <span style={{ color: 'red' }}> * </span>
        </Text>
        <XInputNumber
          key={""}
          value={parseFloat(String(temp.fee)).toFixed(2)}
          disabled
          type={"number"} />
      </Flex>
      <Flex
        flex={1}
        direction={'column'}>
        <Text
          color={'#7A7575'}
          fontSize={'.8em'}>
          Additional Fee (%) <span style={{ color: 'red' }}> * </span>
        </Text>
        <XInputNumber
          key={""}
          value={parseFloat(String(temp.aditional_fee)).toFixed(2)}
          disabled
          type={"number"} />
      </Flex>
      {/* <Flex
        flex={1}
        direction={'column'}>
        <Text
          color={'#7A7575'}
          fontSize={'.8em'}>
          Bank Fee<span style={{ color: 'red' }}>*</span>
        </Text>
        <XInputNumber
          key={""}
          type={"number"} />
      </Flex> */}
    </Flex>
  );
}
