import { Flex, Image } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { XInputRangeDate } from '../form/input/XInputRangeDate';
import { XInputText } from '../form/input/XInputText';
import { XInputSelect } from '../form/input/XInputSelect';

interface CalendarFilterProps {
    dates: Date[];
    onDatesChange(dates: Date[]): void;
    query: string;
    onQueryChange(query: string): void;
    placeholder?: string;
    options?: any[];
    value?: string;
    clearValue?: boolean;
    enableTooltip?: boolean;
    tooltipText?: string;
    pgName: string;
}

const TYPING_TIME_DELAY = 500;

export function CalendarFilter(props: CalendarFilterProps) {
    const [q, setQ] = useState<string>(props.query);

    // Hitung batas tanggal
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1); // Hari kemarin
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(today.getDate() - 8); // H-8

    useEffect(() => {
        const timeout_id = setTimeout(
            () => props.onQueryChange(q),
            TYPING_TIME_DELAY,
        );
        return () => clearTimeout(timeout_id);
    }, [q]);

    useEffect(() => {
        if (props.query === '') {
            setQ('')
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
                dates={props.dates}
                onDateChange={props.onDatesChange}
                // Kondisi jika pgName adalah 'PAYLABS', minDate dan maxDate akan diberikan
                minDate={props.pgName === 'PAYLABS' ? sevenDaysAgo : undefined}
                key={''}
                style={{
                    paddingRight: '36px',
                    width: '250px',
                }}
            />
        </Flex>
    );
}