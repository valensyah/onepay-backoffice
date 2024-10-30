import { Flex, Image, Input } from "@chakra-ui/react";
import { AvailablePaymentMethod } from "data-design/src/entity/AvailablePaymentMethod.entity";
import moment from "moment";
import { useRef, useState } from "react";
import { AButton } from "../button/AButton";
import { XInputRangeDate } from "../form/input/XInputRangeDate";
import { XInputSelect } from "../form/input/XInputSelect";
import { XInputText } from "../form/input/XInputText";
import { XInputDate } from "../form/input/XInputDate";

interface TableMatchingSettlementFilterProps {
  onFileChange?(file: any): void
  onDownloadSample?(): void
  listAvailablePaymentMethod: AvailablePaymentMethod[]
  selectedPaymentMethod: number | null
  onPaymentMethodChange?(value: number | null): void
  rangeDate: Date[]
  onRangeDateChange?(rangeDate: Date[]): void
  onSearch?():void
}

export function TableMatchingSettlementFilter(props: TableMatchingSettlementFilterProps) {
  const file_ref = useRef<any>(null);
  const [date, setDate] = useState<Date>(new Date())

  function onFileChange(event: any) {
    const file = file_ref.current.files[0];
    if (!file) {
      return;
    }
    
    if (props.onFileChange) {
      props.onFileChange(file);
    }
    event.target.value = '';
  }

  return (
    <Flex
      align={'center'}
      justify={'space-between'}
      flex={1}>
      <Flex
        align={'center'}
        gap={'12px'}>
        <XInputSelect
          options={[
            { label: 'All Payment Methods', value: null },
            ...props.listAvailablePaymentMethod.map((value: AvailablePaymentMethod) => ({
              label: value.name,
              value: value.id
            }))
          ]}
          leftItem={<Image
            ml={'12px'}
            w={'20px'}
            h={'20px'}
            objectFit={'contain'}
            src={'/icons/icon-search.svg'} />}
          placeholder={'Choose'}
          key={'x'}
          value={props.selectedPaymentMethod ?? undefined}
          onChange={(value: number | null) => props.onPaymentMethodChange && props.onPaymentMethodChange(value)}
          style={{
            width: '250px'
          }}
          type={"dropdown"} />
        <XInputRangeDate 
          rightItem={<Image 
            mr={'12px'}
            w={'20px'}
            h={'20px'}
            objectFit={'contain'}
            src={'/icons/icon-calendar.svg'} />}
          type={'range-date'} 
          key={'y'}
          dates={props.rangeDate}
          onDateChange={props.onRangeDateChange}
          style={{
            paddingRight: '36px',
            width: '250px'
          }} />
        <AButton onClick={props.onSearch}>
          Search
        </AButton>
        <Input
          onChange={onFileChange}
          ref={file_ref}
          type={'file'}
          hidden />
      </Flex>
      <Flex>
        <AButton
          variant={'outline'}
          onClick={props.onDownloadSample}>
          Download Sample CSV
        </AButton>
      </Flex>
    </Flex>
  );
}
