import {
  Box,
  Center,
  Flex,
  Text,
  NumberDecrementStepper,
  NumberIncrementStepper,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  InputGroup,
  InputLeftElement,
  Tooltip,
} from '@chakra-ui/react';
import { CSSProperties, useMemo } from 'react';

interface InputNumberProps {
  value?: number | string;
  onChange?(_: number | string): void;
  onKeyDown?(e: any): void;
  currency?: boolean;
  disabled?: boolean;
  placeholder?: string;
  max?: number;
  min?: number;
  w?: string | number;
  h?: string | number;
  flex?: number;
  style?: CSSProperties;
  formatter?: Intl.NumberFormat;
  noStepper?: boolean;
  addEndNotation?: string;
  precision?: number;

  /** NEW: prefix di dalam input, mis. "IDR" atau "%" */
  prefixLabel?: string;
  /** NEW: tampilkan garis pemisah setelah prefix (default: true) */
  showDivider?: boolean;
  /** NEW: lebar area prefix (default: 50px) */
  prefixWidth?: number;
  prefixTooltip?: string;
}

export const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
});

export const numberFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 0,
});

export function InputNumber(props: InputNumberProps) {
  const { formatter = numberFormatter } = props;

  const formatValue = (value: number | string) => {
    if (props.currency && typeof value === 'number') {
      return formatter.format(value);
    }
    return value ?? '';
  };

  // Calculate padding-left untuk field agar tidak nabrak prefix
  const paddingLeft = useMemo(() => {
    if (!props.prefixLabel) return undefined;
    const width = props.prefixWidth ?? 50;
    return `${width + 8}px`; // tambah buffer 8px
  }, [props.prefixLabel, props.prefixWidth]);

  // Jika ada prefix, gunakan InputGroup wrapper
  if (props.prefixLabel) {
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
        <InputGroup>
          <InputLeftElement
            pointerEvents="none"
            width={`${props.prefixWidth ?? 50}px`}
            children={
              <Flex align="center" gap="8px">
                {props.prefixTooltip ? (
                  <Tooltip label={props.prefixTooltip} placement="top">
                    <Text
                      fontWeight="600"
                      color="gray.600"
                      fontSize="sm"
                      pointerEvents="auto" // ENABLE pointer events untuk tooltip
                      cursor="help" // Ubah cursor untuk indikasi tooltip
                    >
                      {props.prefixLabel}
                    </Text>
                  </Tooltip>
                ) : (
                  <Text fontWeight="600" color="gray.600" fontSize="sm">
                    {props.prefixLabel}
                  </Text>
                )}
                {props.showDivider !== false && <Box h="16px" w="1px" bg="gray.200" />}
              </Flex>
            }
          />
          <NumberInputField
            onKeyDown={props.onKeyDown}
            disabled={props.disabled}
            placeholder={props.placeholder}
            pl={paddingLeft}
          />
        </InputGroup>

        {!props.disabled && !props.noStepper ? (
          <NumberInputStepper>
            <NumberIncrementStepper />
            <NumberDecrementStepper />
          </NumberInputStepper>
        ) : props.addEndNotation ? (
          <NumberInputStepper>
            <Center h="100px">{props.addEndNotation}</Center>
          </NumberInputStepper>
        ) : null}
      </NumberInput>
    );
  }

  // Jika tidak ada prefix, gunakan versi original yang sudah bekerja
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
        placeholder={props.placeholder}
      />
      {!props.disabled && !props.noStepper ? (
        <NumberInputStepper>
          <NumberIncrementStepper />
          <NumberDecrementStepper />
        </NumberInputStepper>
      ) : props.addEndNotation ? (
        <NumberInputStepper>
          <Center h="100px">{props.addEndNotation}</Center>
        </NumberInputStepper>
      ) : null}
    </NumberInput>
  );
}

export function formatRupiah(amount: number) {
  const numberString = new Intl.NumberFormat('id-ID').format(amount).toLocaleString();
  return 'Rp. ' + numberString;
}
