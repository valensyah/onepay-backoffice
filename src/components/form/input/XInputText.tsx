import { Tooltip ,Image, Input, InputLeftElement, Box, Text } from "@chakra-ui/react";
import { InputIconContainer } from "../InputIconContainer";
import { XFormItem, XFormItemText } from "../interface";
import { XFormLabel } from "../XFormLabel";

interface XInputTextProps extends XFormItemText {
  enableTooltip?: boolean
  tooltipText?: string
}

export function XInputText(props: XInputTextProps) {
  const isError = props.error && (props.displayError !== false);

   const inputElement = (
     <Input
       disabled={props.disabled}
       borderColor={isError ? 'red' : '#C7C9D9'}
       type="text"
       bg="#FFF"
       value={props.value}
       fontSize=".9em"
       p="12px"
       onKeyDown={props.onKeyDown}
       onChange={(e) => props.onChange && props.onChange(e.target.value)}
       placeholder={props.placeholder}
       style={props.style}
     />
   );

  return (
    <Box>
      <InputIconContainer
        leftItem={props.leftItem}
        style={props.containerStyle}
      >
        {props.enableTooltip ? (
          <Tooltip label={props.tooltipText} placement="top" >
            {inputElement}
          </Tooltip>
        ) : (
          inputElement
        )}
      </InputIconContainer>
      {isError && (
        <Box color="red" fontSize="0.8em" mt="2px">
          {props.error}
        </Box>
      )}
      {
        props.warning && (
          <>

            <Text textColor="#ff0000" fontSize="0.6em">
              Warning!. <span style={{ color: "#8F90A6" }}>{props.warning}</span>   
            </Text>
          </>
        )
      }
    </Box>
  );
}
