import { Input, Textarea } from "@chakra-ui/react";
import { XFormItem, XFormItemTextarea } from "../interface";
import { XFormLabel } from "../XFormLabel";

interface XInputTextareaProps extends XFormItemTextarea {}

export function XInputTextarea(props: XInputTextareaProps) {
  return (
    <Textarea 
      disabled={props.disabled}
      value={props.value}
      border={'solid 1px #A0A3BD !important'}
      fontSize={'.9em'}
      bg={'#FFF'}
      p={'12px'}
      m={'8px 0'}
      onKeyDown={props.onKeyDown}
      onChange={e => props.onChange && props.onChange(e.target.value)}
      placeholder={props.placeholder} />
  );
}
