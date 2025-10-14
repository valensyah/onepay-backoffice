import { Flex, Image } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { XInputRangeDate } from '../form/input/XInputRangeDate';
import { XInputText } from '../form/input/XInputText';
import { XInputSelect } from '../form/input/XInputSelect';

interface OptionItem {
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
}

const TYPING_TIME_DELAY = 500;
export function DateRangeFilter(props: DateRangeFilterProps) {
    const [q, setQ] = useState<string>(props.query || '');

    useEffect(() => {
        const timeout_id = setTimeout(() => props.onQueryChange?.(q), TYPING_TIME_DELAY);
        return () => clearTimeout(timeout_id);
    }, [q, props.onQueryChange]);

    useEffect(() => {
        if (props.query === '') {
            setQ('');
        }
    }, [props.query]);

    return (
        <Flex align={'center'} gap={'12px'}>
            <XInputRangeDate
                rightItem={
                    <Image
                        mr={'12px'}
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
                    paddingLeft: props.fullWidth ? '10px' : '36px',
                    width: props.fullWidth ? '400px' : '250px',
                }}
                allowEmpty={props.allowEmptyDates}
            />
        </Flex>
    );
}
