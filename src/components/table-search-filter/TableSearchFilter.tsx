import { Flex, Image } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { XInputRangeDate } from '../form/input/XInputRangeDate';
import { XInputText } from '../form/input/XInputText';
import { XInputSelect } from '../form/input/XInputSelect';

interface OptionItem {
  label: string;
  value: string;
}

interface TableSearchFilterProps {
  dates?: Date[];
  onDatesChange?: (dates: Date[]) => void;
  query?: string;
  onQueryChange?: (query: string) => void;
  disabledDateFilter?: boolean;
  enabledDropdownFilter?: boolean;
  placeholder?: string;
  options?: OptionItem[];
  value?: string;
  clearValue?: boolean;
  enableTooltip?: boolean;
  tooltipText?: string;
  allowEmptyDates?: boolean; // New prop to allow empty date picker on first load
  fullWidth?: boolean; // If true, width will be 100%, otherwise 250px
  smallWidth?: boolean;
}

const TYPING_TIME_DELAY = 500;
export function TableSearchFilter(props: TableSearchFilterProps) {
  const [q, setQ] = useState<string>(props.query || '');

  useEffect(() => {
    const timeout_id = setTimeout(() => props.onQueryChange?.(q), TYPING_TIME_DELAY);
    return () => clearTimeout(timeout_id);
  }, [q, props.onQueryChange]);

  useEffect(() => {
    if (props.query === '') {
      setQ('');
    }
  }, [props.query]);

  return (
    <Flex align={'center'} gap={'12px'} width={props.fullWidth ? '400px' : 'auto'}>
      {props.enabledDropdownFilter ? (
        <XInputSelect
          type={'dropdown'}
          key={''}
          value={props.value ?? ''}
          onChange={props.onQueryChange}
          placeholder={props.placeholder ?? 'Select merchant'}
          style={{ width: props.fullWidth ? '400px' : props.smallWidth ? '104px' : '250px' }}
          options={props.options}
          clearValue={props.clearValue}
        />
      ) : (
        <XInputText
          leftItem={
            <Image
              ml={'12px'}
              w={'20px'}
              h={'20px'}
              objectFit={'contain'}
              src={'/icons/icon-search.svg'}
            />
          }
          placeholder={props.placeholder ?? 'Search'}
          key={''}
          value={q}
          onChange={setQ}
          style={{
            paddingLeft: '36px',
            width: props.fullWidth ? '400px' : '250px',
          }}
          {...props}
          enableTooltip={props.enableTooltip}
          tooltipText={props.tooltipText}
        />
      )}
      {!props.disabledDateFilter && (
        <XInputRangeDate
          rightItem={
            <Image
              mr={'12px'}
              w={'20px'}
              h={'20px'}
              objectFit={'contain'}
              src={'/icons/icon-calendar.svg'}
            />
          }
          type={'range-date'}
          dates={props.dates ?? []}
          onDateChange={props.onDatesChange}
          key={''}
          style={{
            paddingRight: '36px',
            width: '250px',
          }}
          allowEmpty={props.allowEmptyDates}
        />
      )}
    </Flex>
  );
}
