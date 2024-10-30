import { Input } from "@chakra-ui/react";
import { RangeDatepicker } from "chakra-dayzed-datepicker";
import moment from "moment";
import { InputIconContainer } from "../InputIconContainer";
import { XFormItem, XFormItemDate, XFormItemRangeDate } from "../interface";
import { XFormLabel } from "../XFormLabel";

interface XInputRangeDateProps extends XFormItemRangeDate {}

export function XInputRangeDate(props: XInputRangeDateProps) {
  return (
    <InputIconContainer
      leftItem={props.leftItem}
      rightItem={props.rightItem}>
      <RangeDatepicker
        propsConfigs={{
          inputProps: {
            p: '14px',
            ...(props.style as any)
          }
        }}
        minDate={props.minDate && props.minDate}
        selectedDates={props.dates}
        onDateChange={props.onDateChange ?? (() => {})} />
    </InputIconContainer>
  );
}
