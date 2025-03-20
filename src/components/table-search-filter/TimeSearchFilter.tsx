import React, { useState } from "react";
import {
  Button,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverArrow,
  PopoverCloseButton,
  PopoverHeader,
  PopoverBody,
  VStack,
  Select,
  Text,
  Flex,
  Icon,
  Box,
  HStack,
} from "@chakra-ui/react";
import { FiClock, FiX } from "react-icons/fi";

interface Time {
  hour: string;
  minute: string;
}
interface Props {
  onTimeChange(time: Time): void;
  currentTime: Time;
  onReset?: () => void;
};

const TimeSearchFilter = (props: Props) => {
  const hours: string[] = Array.from({ length: 24 }, (_, i) =>
    i.toString().padStart(2, "0")
  );

  const minutes: string[] = Array.from({ length: 60 }, (_, i) =>
    i.toString().padStart(2, "0")
  );

  const hanndleTimeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    props.onTimeChange({ ...props.currentTime, [event.target.name]: event.target.value });
  };

  const isDefaultTime = props.currentTime.hour === "00" && props.currentTime.minute === "00";

  return (
    <>
      <Popover placement="bottom-end">
        <PopoverTrigger>
        <Box
          borderWidth="1px"
          borderColor={isDefaultTime ? "gray.300" : "blue.500"}
          borderRadius="7.5px"
          px={4}
          py={2}
          display="inline-flex"
          alignItems="center"
          boxShadow="sm"
          cursor="pointer"
          position="relative"
        >
          <Flex align="center" justify="space-between" width="100%">
            <Text 
              fontSize="md" 
              fontWeight="medium" 
              mr={3}
              color={isDefaultTime ? "gray.500" : "blue.500"}
            >
              {isDefaultTime ? "Time" : `${props.currentTime.hour}:${props.currentTime.minute}`}
            </Text>
            <Icon as={FiClock} boxSize={5} color={isDefaultTime ? "gray.500" : "blue.500"} />
          </Flex>
          
          {!isDefaultTime && props.onReset && (
            <Box 
              position="absolute" 
              top="-8px" 
              right="-8px"
              bg="red.500"
              color="white"
              borderRadius="full"
              w="20px"
              h="20px"
              display="flex"
              alignItems="center"
              justifyContent="center"
              cursor="pointer"
              onClick={(e) => {
                e.stopPropagation();
                props.onReset && props.onReset();
              }}
            >
              <Icon as={FiX} boxSize={3} />
            </Box>
          )}
        </Box>
        </PopoverTrigger>
        <PopoverContent width={'75%'} placeSelf={'end'}>
          <PopoverArrow />
          <PopoverCloseButton />
          <PopoverHeader>Select Time</PopoverHeader>
          <PopoverBody>
            <VStack spacing={4}>    
              <Flex justifyContent={'center'} alignItems={'center'}>
                <Text w={'100px'}>Hour: </Text>
                <Select
                  placeholder="Select hour"
                  value={props.currentTime.hour}
                  onChange={hanndleTimeChange}
                  overflowX={'auto'}
                  name="hour"
                >
                  {hours.map((hour) => (
                    <option key={hour} value={hour}>
                      {hour}
                    </option>
                  ))}
                </Select>
              </Flex>          

              <Flex justifyContent={'center'} alignItems={'center'}>
                <Text w={'100px'}>Minute: </Text>
                <Select
                  placeholder="Select minute"
                  value={props.currentTime.minute}
                  onChange={hanndleTimeChange}
                  name="minute"
                >
                  {minutes.map((minute) => (
                    <option key={minute} value={minute}>
                      {minute}
                    </option>
                  ))}
                </Select>
              </Flex>
              
              <HStack spacing={2} width="100%" justifyContent="flex-end">
                {props.onReset && (
                  <Button 
                    size="sm" 
                    onClick={props.onReset}
                    colorScheme="red"
                    variant="outline"
                  >
                    Reset
                  </Button>
                )}
                <Button 
                  size="sm" 
                  colorScheme="blue"
                  onClick={() => {
                    props.onTimeChange(props.currentTime);
                  }}
                >
                  Apply
                </Button>
              </HStack>
            </VStack>
          </PopoverBody>
        </PopoverContent>
      </Popover>
    </>
  );
};

export default TimeSearchFilter;