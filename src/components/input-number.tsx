import { Box, Center, Flex, NumberDecrementStepper, NumberIncrementStepper, NumberInput, NumberInputField, NumberInputStepper, Text } from "@chakra-ui/react";
import { CSSProperties } from "react";

interface InputNumberProps {
  value?: number | string
  onChange?(_: number | string): void
  onKeyDown?(e: any): void
  currency?: boolean
  disabled?: boolean
  placeholder?: string
  max?: number
  min?: number
  w?: string | number
  h?: string | number
  flex?: number
  style?: CSSProperties
  formatter?: Intl.NumberFormat
  noStepper?: boolean
  addEndNotation?: string
  precision?: number
}

export const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0
});

export const numberFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 0
});

export function InputNumber(props: InputNumberProps) {
  const { formatter = numberFormatter, ...rest } = props; // Destructure formatter from props

  const formatValue = (value: number | string) => {
    if (props.currency && typeof value === 'number') {
      return formatter.format(value); // Use currency formatter for numbers if enabled
    }
    return value;
  };
  return (
    <NumberInput
      w={props.w}
      h={props.h}
      flex={props.flex}
      value={formatValue(props.value ?? '')}
      max={props.max}
      min={props.min}
      fontSize={'.9em'}
      precision={props.precision}
      onChange={(value) => props.onChange && props.onChange(value)}
      style={props.style}
    >
      <NumberInputField
        onKeyDown={props.onKeyDown}
        disabled={props.disabled}
        placeholder={props.placeholder} />
      { !props.disabled && !props.noStepper ?
      <NumberInputStepper>
        <NumberIncrementStepper />
        <NumberDecrementStepper />
      </NumberInputStepper> : props.addEndNotation &&
      <NumberInputStepper>
        <Center h='100px'>
          {props.addEndNotation}
        </Center>
      </NumberInputStepper>
      }
    </NumberInput>
  );
}

export function formatRupiah(amount: number) {
  const numberString = new Intl.NumberFormat('id-ID').format(amount).toLocaleString();
  return 'Rp. ' + numberString;
}
