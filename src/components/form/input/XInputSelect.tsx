import { Select, SingleValue } from 'chakra-react-select';
import { OptionData, XFormItemDropdown } from '../interface';
import { Box } from '@chakra-ui/react';

interface XInputSelectProps extends XFormItemDropdown {
  onInputChange?: any;
  clearValue?: boolean;
  onMenuScrollToBottom?: () => void;
}

export function XInputSelect(props: XInputSelectProps) {
  const list_option = props.options ?? ([] as OptionData[]);
  const isError = props.error && props.displayError !== false;
  const selectedOption = props.clearValue
    ? null
    : list_option.find((o: OptionData) => o.value == props.value);

  return (
    <Box>
      <Select<OptionData>
        useBasicStyles
        colorScheme="purple"
        value={selectedOption}
        onChange={(option: SingleValue<OptionData>) =>
          props.onChange && props.onChange(option?.value)
        }
        onInputChange={(inputValue) => {
          props.onInputChange && props.onInputChange(inputValue);
        }}
        placeholder={props.placeholder}
        isDisabled={props.disabled}
        isOptionDisabled={(option) => option === selectedOption || option.is_disable === true}
        options={list_option}
        onMenuScrollToBottom={props.onMenuScrollToBottom}
        isClearable={props.isClearable ?? true}
        chakraStyles={{
          container(x) {
            return {
              ...x,
              bg: '#FFF',
              ...props.style,
            };
          },
          control(x, state) {
            return {
              ...x,
              border: state.isFocused
                  ? "1px solid transparent"
                  : props.style?.border ?? "1px solid #A0A3BD",

                _focus: {
                  boxShadow: "none",
                  outline: "none",
                  borderColor: props.style?.borderColor ?? x.borderColor
                },
            };
          },
        }}
      />
      {isError && (
        <Box color="red" fontSize="0.8em" mt="2px">
          {props.error}
        </Box>
      )}
    </Box>
  );
}
