import { Button, Flex, Image, Radio, RadioGroup, Stack, Text } from "@chakra-ui/react";
import { AvailablePaymentMethod } from "data-design/src/entity/AvailablePaymentMethod.entity";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { useEffect, useState } from "react";
import { AButton } from "../button/AButton";
import { XInputRangeDate } from "../form/input/XInputRangeDate";
import { XInputSelect } from "../form/input/XInputSelect";
import { XInputText } from "../form/input/XInputText";

interface TableMarkSettlementFilterProps {
  selectedMerchantID: number | null
  onSelectedMerchant(id: number | null): void
  selectedPaymentMethodID: number | null
  onSelectedPaymentMethod(id: number | null): void
  selectedRangeDate: Date[]
  onSelectedRangeDate(dates: Date[]): void
  listMerchant: Merchant[]
  listPaymentMethod: AvailablePaymentMethod[]
  onSubmit?(): void
  loading?: boolean
}

export function TableMarkSettlementFilter(props: TableMarkSettlementFilterProps) {
  const [merchant_type, setMerchantType] = useState<'all' | 'selected'>('all');
  const [payment_type, setPaymentType] = useState<'all' | 'selected'>('all');

  useEffect(() => {
    if (payment_type === 'all') {
      props.onSelectedPaymentMethod(null);
    }
    if (merchant_type === 'all') {
      props.onSelectedMerchant(null);
    }
  }, [payment_type, merchant_type]);

  return (
    <Flex
      align={'center'}
      gap={'12px'}
      direction={'column'}
      w={'100%'}
      px={'12px'}
      fontSize={'.9em'}
      fontWeight={400}>
      <Flex
        minH={'40px'}
        w={'100%'}
        flex={1}
        align={'center'}>
        <Flex
          flex={1}
          align={'center'}>
          <Text>
            Merchant
          </Text>
        </Flex>
        <Flex
          flex={3}
          align={'center'}
          gap={'12px'}>
          <RadioGroup
            value={merchant_type}
            onChange={setMerchantType as any}>
            <Stack
              direction='row'>
              <Radio
                value={'all'}>
                All Merchant
              </Radio>
              <Radio
                value={'selected'}>
                Selected Merchant
              </Radio>
            </Stack>
          </RadioGroup>
          { merchant_type === 'selected' && <XInputSelect
            options={props.listMerchant.map((item: Merchant) => ({
              label: item.name,
              value: item.id
            }))}
            leftItem={<Image
              ml={'12px'}
              w={'20px'}
              h={'20px'}
              objectFit={'contain'}
              src={'/icons/icon-search.svg'} />}
            placeholder={'Search'}
            value={props.selectedMerchantID ?? undefined}
            onChange={props.onSelectedMerchant}
            key={''}
            style={{
              width: '250px'
            }} type={"dropdown"} /> }
        </Flex>
      </Flex>
      <Flex
        minH={'40px'}
        w={'100%'}
        flex={1}
        align={'center'}>
        <Flex
          flex={1}
          align={'center'}>
          <Text>
            Payment Type
          </Text>
        </Flex>
        <Flex
          flex={3}
          align={'center'}
          gap={'12px'}>
          <RadioGroup
            value={payment_type}
            onChange={setPaymentType as any}>
            <Stack
              direction='row'>
              <Radio
                value={'all'}>
                All Payment Type
              </Radio>
              <Radio
                value={'selected'}>
                Selected Payment Type
              </Radio>
            </Stack>
          </RadioGroup>
          { payment_type === 'selected' && <XInputSelect
            options={props.listPaymentMethod.map((item: AvailablePaymentMethod) => ({
              label: item.name,
              value: item.id
            }))}
            leftItem={<Image
              ml={'12px'}
              w={'20px'}
              h={'20px'}
              objectFit={'contain'}
              src={'/icons/icon-search.svg'} />}
            placeholder={'Search'}
            value={props.selectedPaymentMethodID ?? undefined}
            onChange={props.onSelectedPaymentMethod}
            key={''}
            style={{
              width: '250px'
            }} type={"dropdown"} /> }
        </Flex>
      </Flex>
      <Flex
        minH={'40px'}
        w={'100%'}
        flex={1}
        align={'center'}>
        <Flex
          flex={1}
          align={'center'}>
          <Text>
            Transaction Date
          </Text>
        </Flex>
        <Flex
          flex={3}
          align={'center'}
          gap={'12px'}>
          <XInputRangeDate
            rightItem={<Image
              mr={'12px'}
              w={'20px'}
              h={'20px'}
              objectFit={'contain'}
              src={'/icons/icon-calendar.svg'} />}
            type={'range-date'}
            key={''}
            dates={props.selectedRangeDate}
            onDateChange={props.onSelectedRangeDate}
            style={{
              paddingRight: '36px',
              width: '250px'
            }} />
          <Button
            h={'34px'}
            fontSize={'.95em'}
            fontWeight={400}
            borderRadius={999}
            border={'solid 1px #3AB7D7'}
            bg={'#3AB7D7'} color='white'
            _hover={{
              bg: '#3AB7D7CC'
            }}
            isLoading={props.loading}
            onClick={props.onSubmit}>
            Search
          </Button>
        </Flex>
      </Flex>
    </Flex>
  );
}
