// Create a new component file: TimeRangeSearchFilter.tsx

import { 
    Box, 
    Button, 
    Flex, 
    Popover, 
    PopoverArrow, 
    PopoverBody, 
    PopoverCloseButton, 
    PopoverContent, 
    PopoverTrigger, 
    Text,
    HStack,
    Select
  } from "@chakra-ui/react";
  import { FiClock } from "react-icons/fi";
  import { useState, useEffect } from "react";
  
  interface TimeObj {
    hour: string;
    minute: string;
  }
  
  interface TimeRangeSearchFilterProps {
    startTime: TimeObj;
    endTime: TimeObj;
    onStartTimeChange: (time: TimeObj) => void;
    onEndTimeChange: (time: TimeObj) => void;
    onReset: () => void;
    enabled: boolean;
  }
  
  const TimeRangeSearchFilter = ({
    startTime,
    endTime,
    onStartTimeChange,
    onEndTimeChange,
    onReset,
    enabled
  }: TimeRangeSearchFilterProps) => {
    const [localStartTime, setLocalStartTime] = useState<TimeObj>(startTime);
    const [localEndTime, setLocalEndTime] = useState<TimeObj>(endTime);
  
    // Generate hour options (00-23)
    const hours = Array.from({ length: 24 }, (_, i) => 
      i.toString().padStart(2, "0")
    );
    
    // Generate minute options (00-59)
    const minutes = Array.from({ length: 60 }, (_, i) => 
      i.toString().padStart(2, "0")
    );
  
    // Handle local changes
    const handleStartHourChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      setLocalStartTime(prev => ({ ...prev, hour: e.target.value }));
    };
  
    const handleStartMinuteChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      setLocalStartTime(prev => ({ ...prev, minute: e.target.value }));
    };
  
    const handleEndHourChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      setLocalEndTime(prev => ({ ...prev, hour: e.target.value }));
    };
  
    const handleEndMinuteChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      setLocalEndTime(prev => ({ ...prev, minute: e.target.value }));
    };
  
    // Apply changes
    const applyTimeRange = () => {
      onStartTimeChange(localStartTime);
      onEndTimeChange(localEndTime);
    };
  
    // Reset to init values when props change
    useEffect(() => {
      setLocalStartTime(startTime);
      setLocalEndTime(endTime);
    }, [startTime, endTime]);
  
    return (
      <Popover placement="bottom-start">
        <PopoverTrigger>
          <Button
            leftIcon={<FiClock />}
            bg={enabled ? "#2394E5" : "white"}
            color={enabled ? "white" : "black"}
            _hover={{
              bg: enabled ? "#1a75b5" : "gray.100",
            }}
            borderWidth="1px"
            borderColor={enabled ? "#2394E5" : "gray.200"}
          >
            {enabled 
              ? `${startTime.hour}:${startTime.minute} - ${endTime.hour}:${endTime.minute}`
              : "Time Range"}
          </Button>
        </PopoverTrigger>
        <PopoverContent width="280px">
          <PopoverArrow />
          <PopoverCloseButton />
          <PopoverBody padding="16px">
            <Flex direction="column" gap="12px">
              <Text fontWeight="bold">Start Time</Text>
              <HStack>
                <Select value={localStartTime.hour} onChange={handleStartHourChange}>
                  {hours.map(hour => (
                    <option key={`start-h-${hour}`} value={hour}>{hour}</option>
                  ))}
                </Select>
                <Text>:</Text>
                <Select value={localStartTime.minute} onChange={handleStartMinuteChange}>
                  {minutes.map(minute => (
                    <option key={`start-m-${minute}`} value={minute}>{minute}</option>
                  ))}
                </Select>
              </HStack>
              
              <Text fontWeight="bold" mt="8px">End Time</Text>
              <HStack>
                <Select value={localEndTime.hour} onChange={handleEndHourChange}>
                  {hours.map(hour => (
                    <option key={`end-h-${hour}`} value={hour}>{hour}</option>
                  ))}
                </Select>
                <Text>:</Text>
                <Select value={localEndTime.minute} onChange={handleEndMinuteChange}>
                  {minutes.map(minute => (
                    <option key={`end-m-${minute}`} value={minute}>{minute}</option>
                  ))}
                </Select>
              </HStack>
              
              <Flex mt="8px" gap="8px" justifyContent="flex-end">
                <Button variant="outline" onClick={onReset}>
                  Reset
                </Button>
                <Button 
                  colorScheme="blue" 
                  onClick={applyTimeRange}
                >
                  Apply
                </Button>
              </Flex>
            </Flex>
          </PopoverBody>
        </PopoverContent>
      </Popover>
    );
  };
  
  export default TimeRangeSearchFilter;