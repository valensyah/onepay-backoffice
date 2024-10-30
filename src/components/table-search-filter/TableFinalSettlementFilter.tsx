import { Button, Flex, Image, Radio, RadioGroup, Stack, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { AButton } from "../button/AButton";
import { XInputRangeDate } from "../form/input/XInputRangeDate";
import { XInputSelect } from "../form/input/XInputSelect";
import { XInputText } from "../form/input/XInputText";

interface TableFinalSettlementFilterProps {
  selectedRangeDate: Date[]
  onSelectedRangeDate(dates: Date[]): void
  onSubmit?(): void
  loading?: boolean
  query: string
  onQueryChange(q: string): void
  placeholder?: string
}

const TYPING_TIME_DELAY = 500;
export function TableFinalSettlementFilter(props: TableFinalSettlementFilterProps) {
  const [q, setQ] = useState<string>(props.query);

  useEffect(() => {
    const timeout_id = setTimeout(() => props.onQueryChange(q), TYPING_TIME_DELAY);
    return () => clearTimeout(timeout_id);
  }, [q]);

  return (
    <Flex
      align={'center'}
      gap={'12px'}>
      <XInputText
        leftItem={<Image
          ml={'12px'}
          w={'20px'}
          h={'20px'}
          objectFit={'contain'}
          src={'/icons/icon-search.svg'} />}
        placeholder={props.placeholder ? props.placeholder : 'Search'}
        key={''}
        value={q}
        onChange={setQ}
        style={{
          paddingLeft: '36px',
          width: '250px'
        }} />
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
      <AButton
        onClick={props.onSubmit}
        isLoading={props.loading}>
        Search
      </AButton>
    </Flex>
  );
}
