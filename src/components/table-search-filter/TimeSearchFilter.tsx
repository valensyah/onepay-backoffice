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
} from "@chakra-ui/react";
import { FiClock } from "react-icons/fi";

interface Time {
  hour: string;
  minute: string;
}
interface Props {
  onTimeChange(time: Time): void;
  currentTime: Time;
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

  return (
    <>
      <Popover placement="bottom-end">
        <PopoverTrigger>
        <Box
          borderWidth="1px"
          borderColor={"gray.300"}
          borderRadius="7.5px"
          px={4}
          py={2}
          display="inline-flex"
          alignItems="center"
          boxShadow="sm"
          cursor="pointer"
        >
          <Flex align="center" justify="space-between" width="100%">
            <Text fontSize="md" fontWeight="medium" mr={3}>
              {props.currentTime.hour}:{props.currentTime.minute}
            </Text>
            <Icon as={FiClock} boxSize={5} color="gray.500" />
          </Flex>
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
            </VStack>
          </PopoverBody>
        </PopoverContent>
      </Popover>
    </>
  );
};

export default TimeSearchFilter