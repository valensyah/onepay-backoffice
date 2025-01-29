import { Flex, Image } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { SingleDatepicker } from 'chakra-dayzed-datepicker';
import { InputIconContainer } from '../form/InputIconContainer';
import moment from 'moment';

interface DateFilterProps {
  date: Date;
  onDateChange(date: Date): void;
  placeholder?: string;
  pgName: string;
}

export function DateFilter(props: DateFilterProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(props.date);

  // Hitung batas tanggal
  const today = moment().toDate();
  const sevenDaysAgo = moment().subtract(7, 'days').toDate();

  useEffect(() => {
    setSelectedDate(props.date);
  }, [props.date]);

  const handleDateChange = (date: Date) => {
    if (props.pgName == 'PAYLABS') {
      if (date >= sevenDaysAgo && date <= today) {
        setSelectedDate(date);
        props.onDateChange(date);
      }
    }else{
      setSelectedDate(date);
      props.onDateChange(date);
    }
  };

  return (
    <InputIconContainer
      rightItem={
        <Image
          mr={'12px'}
          w={'20px'}
          h={'20px'}
          objectFit={'contain'}
          src={'/icons/icon-calendar.svg'}
        />
      }
      style={{ width: '150px' }}
    >
      <SingleDatepicker
        propsConfigs={{
          inputProps: {
            style: {
              border: 'solid 1px #A0A3BD !important',
              padding: '14px !important',
            }
          }
        }}
        onDateChange={handleDateChange}
        minDate={props.pgName === 'PAYLABS' ? sevenDaysAgo : undefined}
        maxDate={moment().toDate()}
        date={selectedDate}
      />
    </InputIconContainer>

  );
}