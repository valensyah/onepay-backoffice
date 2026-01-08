import { Input } from '@chakra-ui/react';
import { RangeDatepicker } from 'chakra-dayzed-datepicker';
import moment from 'moment';
import { InputIconContainer } from '../InputIconContainer';
import { XFormItem, XFormItemDate, XFormItemRangeDate } from '../interface';
import { XFormLabel } from '../XFormLabel';

interface XInputRangeDateProps extends XFormItemRangeDate {
  allowEmpty?: boolean; // New optional prop to allow empty dates
}

export function XInputRangeDate(props: XInputRangeDateProps) {
  // When allowEmpty is true, override the dates prop to be empty if not explicitly set
  const effectiveDates = props.allowEmpty ? [] : props.dates || [];

  return (
    <InputIconContainer leftItem={props.leftItem} rightItem={props.rightItem}>
      <RangeDatepicker
        propsConfigs={{
          inputProps: {
            p: '14px',
            placeholder: props.allowEmpty ? 'Select date range' : undefined,
            border: 'none',
            _focus: {
              border: 'none',
              boxShadow: 'none',
              outline: 'none',
            },
            _active: {
              border: 'none',
              boxShadow: 'none',
              outline: 'none',
            },
            ...(props.style as any),
          },
        }}
        minDate={props.minDate && props.minDate}
        selectedDates={effectiveDates}
        onDateChange={props.onDateChange ?? (() => {})}
      />
    </InputIconContainer>
  );
}
