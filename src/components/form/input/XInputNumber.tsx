import { InputNumber } from "../../input-number";
import { XFormItem, XFormItemNumber } from "../interface";

interface XInputNumberProps extends XFormItemNumber {}

export function XInputNumber(props: XInputNumberProps) {
  return (
    <InputNumber 
      disabled={props.disabled}
      value={props.value}
      currency={props.currency}
      formatter={props.formatter}
      min={props.min}
      onChange={(value: any) => props.onChange && props.onChange(value)}
      placeholder={props.placeholder}
      noStepper={props.noStepper}
      addEndNotation={props.addEndNotation}
      precision={props.precision}
      onKeyDown={props.onKeyDown} 
      prefixLabel={props.prefixLabel}
      showDivider={props.showDivider}
      prefixWidth={props.prefixWidth}
      prefixTooltip={props.prefixTooltip}
      style={props.style}
      />
  );
}
