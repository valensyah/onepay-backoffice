import { Flex, Text, useToast } from '@chakra-ui/react';
import Image from 'next/image';
import { XForm } from '../form/XForm';
import { useEffect, useState } from 'react';
import { AButton } from '../button/AButton';
import Link from 'next/link';
import axios from 'axios';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { formatRupiah } from '../input-number';
import { defaultErrorToastProps } from '@/util';

interface SummaryProps {
  confirm?: (isOpen: boolean) => void;
  otp?: string;
  setOtp?: (otp: string) => void;
}
export default function Summary(props: SummaryProps) {
  const { confirm, otp, setOtp } = props;
  const [inquiry, setInquiry] = useState<any>({});
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const router = useRouter();
  const toast = useToast();

  async function getInquiry() {
    try {
      setInquiry((await axios.get(`/withdrawal-inquiry/${token}`)).data);
    } catch (error: any) {
      console.log('Error details:', error.response); // Debug log

      let errorMessage = 'Failed to fetch inquiry data';

      // Handle different error response formats
      if (error.response?.data) {
        if (typeof error.response.data === 'string') {
          errorMessage = error.response.data;
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        } else if (error.response.data.error) {
          errorMessage = error.response.data.error;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }

      // Show toast for different error scenarios
      if (
        errorMessage.toLowerCase().includes('Token expired') ||
        errorMessage.toLowerCase().includes('token not found') ||
        error.response?.status === 400
      ) {
        toast({
          title: 'Invalid Token',
          description:
            'The withdrawal token is invalid or has expired. Please start a new withdrawal process.',
          ...defaultErrorToastProps,
        });
      } else {
        toast({
          title: 'Error',
          description: errorMessage,
          ...defaultErrorToastProps,
        });
      }

      // Redirect to withdrawal page after showing error
      setTimeout(() => {
        router.push('/main/withdrawal');
      }, 2000);
    }
  }

  useEffect(() => {
    getInquiry();
  }, []);
  return (
    <Flex direction={'column'} w={'100%'} gap={'20px'}>
      <Flex
        bgGradient={'linear(to-r, #EDF6FF 77.69%, #E1D6FE 105.28%)'}
        w={'100%'}
        direction={'column'}
        gap={'20px'}
        py={'16px'}
        px={'20px'}
        rounded={'lg'}
      >
        <Flex direction={'column'} gap={'0px'}>
          <Text color={'#0085E4'} fontSize={'18px'} fontWeight={'semibold'}>
            {inquiry?.account_name || '-'}
          </Text>
          <Text color={'#7E8587'} fontSize={'17px'} fontWeight={400}>
            {inquiry?.account_number || '-'}
          </Text>
        </Flex>
        <Text color={'#555770'} fontSize={'18px'} fontWeight={'semibold'}>
          {inquiry?.channel_name || '-'}
        </Text>
      </Flex>
      <Flex direction={'column'} gap={'16px'}>
        <Flex direction={'column'} gap={'2px'}>
          <Text color={'#7E8587'} fontSize={'17px'} fontWeight={400}>
            Amount
          </Text>
          <Text color={'#555770'} fontSize={'18px'} fontWeight={'semibold'}>
            {formatRupiah(Number(inquiry?.amount) || 0)}
          </Text>
        </Flex>
        <Flex direction={'column'} gap={'2px'}>
          <Text color={'#7E8587'} fontSize={'17px'} fontWeight={400}>
            Fee
          </Text>
          <Text color={'#555770'} fontSize={'18px'} fontWeight={'semibold'}>
            {formatRupiah(
              Number(inquiry?.pg_fee_final) + Number(inquiry?.pg_additional_fee_final) || 0
            )}
          </Text>
        </Flex>
      </Flex>
      <Flex direction={'column'}>
        <Flex gap={'8px'}>
          <Text fontSize={'14px'} fontWeight={'bold'} color={'#7A7575'}>
            OTP
          </Text>
          <Text fontSize={'14px'} fontWeight={'bold'} color={'#FF3B3B'}>
            *
          </Text>
        </Flex>
        <XForm
          color={'#7A7575'}
          w={'100%'}
          forms={[
            {
              key: 'otp',
              placeholder: 'Type OTP',
              type: 'text',
              value: otp,
              onChange: (e) => {
                setOtp?.(e);
              },
              required: true,
            },
          ]}
        />
        <Flex direction={'row'} gap={'8px'} alignItems={'center'} mt={'8px'}>
          <Image src={'/icons/icon-info-blue.svg'} width={18} height={18} alt={'icon info blue'} />
          <Text color={'#555770'} fontWeight={'semibold'} fontSize={'12px'}>
            An OTP has been sent to your email. Enter it to proceed with the withdrawal.
          </Text>
        </Flex>
      </Flex>
      <Flex justify={'start'} gap={'16px'} mt={'20px'}>
        <AButton
          rounded={'full'}
          bg={'transparent'}
          color={'#7E8587'}
          border={'1px'}
          borderColor={'#7E8587'}
          py={'10px'}
          px={'24px'}
          onClick={() => {
            sessionStorage.removeItem('token'); // Remove the token
            router.push('/main/withdrawal'); // Redirect to withdrawal page
          }}
        >
          <Text fontWeight={700}>Cancel</Text>
        </AButton>
        <AButton
          rounded={'full'}
          bg={'#0085E4'}
          color={'white'}
          py={'10px'}
          px={'24px'}
          onClick={() => {
            confirm?.(true);
          }}
        >
          <Text fontWeight={700}>Verify & Withdraw</Text>
        </AButton>
      </Flex>
    </Flex>
  );
}
