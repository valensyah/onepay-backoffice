import { Input, Spinner, Box, Button, Text, Flex, Icon, IconButton, Image, CheckboxIcon } from "@chakra-ui/react";
import { useState, useRef } from "react";
import { CheckCircleIcon, CheckIcon, CloseIcon } from "@chakra-ui/icons";
import { XFormItem, XFormItemFile, XFormItemText } from "../interface";
import { XFormLabel } from "../XFormLabel";

interface XInputFileProps extends XFormItemFile {
  accept?: string;
}

export function XInputFile(props: XInputFileProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleButtonClick = () => {
    if (props.disabled || props.loading) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) {
      setSelectedFile(null);
      props.onChange?.(null);
      return;
    }

    const file = files[0];
    setSelectedFile(file);
    props.onChange?.(file);
  };

  const handleRemoveFile = () => {
    if (props.disabled || props.loading) return;
    
    setSelectedFile(null);
    props.onChange?.(null);
    
    // Clear the input value
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getDisplayText = () => {
    if (selectedFile) {
      return selectedFile.name;
    }
    if (props.value) {
      return typeof props.value === 'string' ? props.label : 'File selected';
    }
    return 'no file selected';
  };

  const hasFile = selectedFile || props.value;

  return (
    <Box position="relative" style={props.style}>
      <Flex
        border="1px solid #C7C9D9"
        borderRadius="8px"
        h="54px"
        alignItems="center"
        bg="white"
        opacity={props.disabled ? 0.6 : 1}
        cursor={props.disabled ? 'not-allowed' : 'default'}
      >
        {hasFile ? (
          // Selected state: checkmark icon + filename + close button
          <>
            <Image
              w={'24px'}
              h={'24px'}
              objectFit={'contain'}
              src={'/icons/icon-check-box-green.svg'}
              marginLeft={'16px'}
              marginRight={'8px'}
            />
            
            <Text
              flex="1"
              fontSize="14px"
              color="#333"
              isTruncated
            >
              {getDisplayText()}
            </Text>

            {props.loading ? (
              <Spinner 
                size="sm"
                mr="12px"
                color="#2394E5"
              />
            ) : (
              <IconButton
                aria-label="Remove file"
                icon={<CloseIcon />}
                size="sm"
                variant="ghost"
                w="20px"
                h="20px"
                minW="20px"
                mr="12px"
                color="#666"
                _hover={{
                  bg: !props.disabled ? "#F3F4F6" : "transparent",
                  color: !props.disabled ? "#374151" : "#666"
                }}
                disabled={props.disabled}
                onClick={handleRemoveFile}
              />
            )}
          </>
        ) : (
          // Default state: Choose File button + "no file selected"
          <>
            <Button
              size="sm"
              variant="outline"
              colorScheme="gray"
              borderRadius="6px"
              m="8px"
              ml="12px"
              fontSize="14px"
              fontWeight="400"
              color="#666"
              border="1px solid #D0D5DD"
              bg="white"
              _hover={{
                bg: !props.disabled ? "#F9FAFB" : "white",
                borderColor: !props.disabled ? "#D0D5DD" : "#D0D5DD"
              }}
              _active={{
                bg: !props.disabled ? "#F2F4F7" : "white"
              }}
              disabled={props.disabled || props.loading}
              onClick={handleButtonClick}
            >
              Choose File
            </Button>
            
            <Text
              flex="1"
              fontSize="14px"
              color="#8F90A6"
              px="12px"
            >
              {getDisplayText()}
            </Text>

            {props.loading && (
              <Spinner 
                size="sm"
                mr="12px"
                color="#2394E5"
              />
            )}
          </>
        )}
      </Flex>

      <Input
        ref={fileInputRef}
        type="file"
        accept={props.accept}
        onChange={handleFileChange}
        display="none"
      />
    </Box>
  );
}
