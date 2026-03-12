import { Badge, Flex, Text } from "@chakra-ui/react";
import { XInputDate } from "./input/XInputDate";
import { XInputFile } from "./input/XInputFile";
import { XInputCustomFile } from "./XFormInputCustomFile";
import { XInputMultipleCheck } from "./input/XInputMultipleCheck";
import { XInputMultiValue } from "./input/XInputMultiValue";
import { XInputNumber } from "./input/XInputNumber";
import { XInputPassword } from "./input/XInputPassword";
import { XInputRadioTick } from "./input/XInputRadioTick";
import { XInputSelect } from "./input/XInputSelect";
import { XInputSwitch } from "./input/XInputSwitch";
import { XInputText } from "./input/XInputText";
import { XInputTextarea } from "./input/XInputTextarea";
import { XFormItem } from "./interface";
import { XFormLabel } from "./XFormLabel";
import Link from "next/link";
import { AButton } from "../button/AButton";

interface XFormProps {
  forms: XFormItem[];
  w?: string;
  gap?: string | number;
  type?: "normal" | "spec1";
  color?: string;
  bg?: string;
}

const renderFormItem = (form: XFormItem) => {
  switch (form.type) {
    case "text":
      return <XInputText {...form} />;
    case "number":
      return <XInputNumber {...form} />;
    case "password":
      return <XInputPassword {...form} />;
    case "dropdown":
      return <XInputSelect {...form} />;
    case "switch":
      return <XInputSwitch {...form} />;
    case "multiple-check":
      return <XInputMultipleCheck {...form} />;
    case "textarea":
      return <XInputTextarea {...form} />;
    case "multivalue":
      return <XInputMultiValue {...form} />;
    case "date":
      return <XInputDate {...form} />;
    case "radio-tick":
      return <XInputRadioTick {...form} />;
    case "file":
      return <XInputFile {...form} />;
    case "constant":
      return <Text>{form.value}</Text>;
    case "custom-file": 
      return <XInputCustomFile {...form} />;
    case "badge":
      return (
        <Flex>
          <Badge colorScheme={form.color}>{form.value}</Badge>
        </Flex>
      );
    case "link":
      return (
        <Link
          color={"#E70000"}
          href={String(form.value)}
          target="_blank"
        >
          {form.value}
        </Link>
      );
    case "button":
      return (
        <Flex
          alignItems="center"
          justifyContent="flex-start"
        >
          <AButton
            size={"sm"}
            width={"auto"}
            flexDirection={"column"}
            onClick={form.onClick}
          >
            {form.value}
          </AButton>
        </Flex>
      );
    default:
      return <Text color={"#262338"}>"Type not found"</Text>;
  }
};

function FormNormal(props: XFormProps) {
  return (
    <Flex
      w={props.w ?? "100%"}
      direction={"column"}
      gap={props.gap ?? "24px"}
    >
      {props.forms
        .filter((form: XFormItem) => !form.hide)
        .map((form: XFormItem, i: number) => (
          <Flex
            w={"100%"}
            bg={props.bg ?? ""}
            _odd={{ bg: props.type === "spec1" ? "#F7F7FC" : "" }}
            key={i}
          >
            <Flex w={"100%"}>
              <XFormLabel
                index={i}
                color={"#262338"}
                prefix={form.prefix}
                label={form.label}
                tooltip={form.tooltip}
                bottom_text={form.bottom_text}
                withBorder={props.type === "spec1"}
                rowMode={props.type === "spec1"}
                isRequired={form.isRequired}
              >
                {renderFormItem(form)}
              </XFormLabel>
            </Flex>
          </Flex>
        ))}
    </Flex>
  );
}

function FormSpec1(props: XFormProps) {
  return (
    <Flex
      w={props.w ?? "100%"}
      direction={"column"}
      gap={props.gap ?? "24px"}
      bg="white"
      pb={6}
      borderRadius="md"
      boxShadow="sm"
    >
      {props.forms
        .filter((form: XFormItem) => !form.hide)
        .map((form: XFormItem, i: number) => (
          <Flex
            w={"100%"}
            bg={props.bg ?? ""}

            _odd={{ bg: props.type === "spec1" ? "#F7F7FC" : "" }}
            key={i}
            py={2}
          >
            <Flex
              w={"100%"}
              align="center"
            >
              <Flex
                w="200px"
                minW="200px"
              >
                <Text
                  color={"#262338"}
                  fontWeight="medium"
                >
                  {form.label}
                  {form.isRequired && (
                    <Text
                      as="span"
                      color="red.500"
                      ml={1}
                    >
                      *
                    </Text>
                  )}
                </Text>
              </Flex>
              <Flex
                w="20px"
                justify="center"
              >
                <Text color={"#262338"}></Text>
              </Flex>
              <Flex flex={1}>{renderFormItem(form)}</Flex>
            </Flex>
          </Flex>
        ))}
    </Flex>
  );
}

export function XForm(props: XFormProps) {
  return props.type === "spec1" ? <FormSpec1 {...props} /> : <FormNormal {...props} />;
}

XForm.defaultProps = {
  type: "normal",
};
