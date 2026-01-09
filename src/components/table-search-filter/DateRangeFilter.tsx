import {
  Flex,
  Image,
  Box,
  Text,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Button,
} from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { XInputRangeDate } from '../form/input/XInputRangeDate';
import { XInputText } from '../form/input/XInputText';
import { XInputSelect } from '../form/input/XInputSelect';
import { ChevronDownIcon } from '@chakra-ui/icons';

interface OptionItem {
  label: string;
  value: string;
}

interface DateTypeOption {
  label: string;
  value: string;
}

interface DateRangeFilterProps {
  dates?: Date[];
  onDatesChange?: (dates: Date[]) => void;
  query?: string;
  onQueryChange?: (query: string) => void;
  disabledDateFilter?: boolean;
  enabledDropdownFilter?: boolean;
  placeholder?: string;
  options?: OptionItem[];
  value?: string;
  clearValue?: boolean;
  enableTooltip?: boolean;
  tooltipText?: string;
  allowEmptyDates?: boolean; // New prop to allow empty date picker on first load
  fullWidth?: boolean; // If true, width will be 100%, otherwise 250px
  // New props for date type dropdown
  enableDateTypeDropdown?: boolean; // Default false - controls visibility of date type dropdown
  dateTypeOptions?: DateTypeOption[]; // Options for date type dropdown
  selectedDateType?: string; // Currently selected date type value
  onDateTypeChange?: (dateType: string) => void; // Callback when date type changes
}

const TYPING_TIME_DELAY = 500;
export function DateRangeFilter(props: DateRangeFilterProps) {
  const [q, setQ] = useState<string>(props.query || '');
  const [selectedDateTypeLabel, setSelectedDateTypeLabel] = useState<string>('');

  useEffect(() => {
    const timeout_id = setTimeout(() => props.onQueryChange?.(q), TYPING_TIME_DELAY);
    return () => clearTimeout(timeout_id);
  }, [q, props.onQueryChange]);

  useEffect(() => {
    if (props.query === '') {
      setQ('');
    }
  }, [props.query]);

  // Update selected label when selectedDateType or options change
  useEffect(() => {
    if (props.dateTypeOptions && props.selectedDateType) {
      const found = props.dateTypeOptions.find((opt) => opt.value === props.selectedDateType);
      setSelectedDateTypeLabel(found?.label || '');
    } else if (props.dateTypeOptions && props.dateTypeOptions.length > 0) {
      setSelectedDateTypeLabel(props.dateTypeOptions[0].label);
    }
  }, [props.selectedDateType, props.dateTypeOptions]);

  const handleDateTypeSelect = (option: DateTypeOption) => {
    setSelectedDateTypeLabel(option.label);
    props.onDateTypeChange?.(option.value);
  };

  return (
    <Flex align={'center'} gap={'0px'}>
      <Box
        display={'flex'}
        alignItems={'center'}
        border={'1px solid'}
        borderColor={'gray.200'}
        borderRadius={'8px'}
        bg={'white'}
        width={props.fullWidth ? '100%' : 'auto'}
        transition="all 0.2s"
        _focusWithin={{
          borderColor: 'blue.500',
          boxShadow: '0 0 0 1px #3182ce',
        }}
      >
        <Box flex={1} position="relative">
          <XInputRangeDate
            leftItem={
              <Image
                ml={'12px'}
                w={'20px'}
                h={'20px'}
                objectFit={'contain'}
                src={'/icons/icon-calendar.svg'}
              />
            }
            type={'range-date'}
            dates={props.dates ?? []}
            onDateChange={props.onDatesChange}
            key={''}
            style={{
              paddingLeft: '44px',
              border: 'none',
              boxShadow: 'none',
              width: '100%',
              background: 'transparent',
              height: '46px',
              borderRadius: props.enableDateTypeDropdown ? '8px 0 0 8px' : '8px',
              fontSize: '16px', // Smaller font size
            }}
            allowEmpty={props.allowEmptyDates}
          />
        </Box>

        {props.enableDateTypeDropdown && props.dateTypeOptions && (
          <>
            <Box w={'1px'} h={'24px'} bg={'gray.200'} mx={'2px'} />
            <Menu>
              <MenuButton
                as={Button}
                rightIcon={<ChevronDownIcon color="gray.500" w={3} h={3} />}
                variant={'ghost'}
                fontWeight={'normal'}
                fontSize={'13.5px'}
                color={'gray.600'}
                h={'46px'}
                px={'12px'}
                minW={'160px'}
                w={'160px'}
                textAlign={'center'}
                display={'flex'}
                justifyContent={'space-between'}
                borderRadius={0}
                _hover={{ bg: 'transparent' }}
                _active={{ bg: 'transparent' }}
                _focus={{ boxShadow: 'none' }}
              >
                <Text isTruncated maxW={'110px'}>
                  {selectedDateTypeLabel || 'Select Type'}
                </Text>
              </MenuButton>
              <MenuList>
                {props.dateTypeOptions.map((option) => (
                  <MenuItem
                    key={option.value}
                    onClick={() => handleDateTypeSelect(option)}
                    fontSize={'16px'} // Smaller font size
                  >
                    {option.label}
                  </MenuItem>
                ))}
              </MenuList>
            </Menu>
          </>
        )}
      </Box>
    </Flex>
  );
}
