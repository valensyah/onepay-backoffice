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
import { defaultErrorToastProps, defaultSuccessToastProps } from '@/util';

interface SummaryProps {
  confirm?: (isOpen: boolean) => void;
  otp?: string;
  setOtp?: (otp: string) => void;
  setSelectedPgCode: (pgCode: { label: string | undefined; value: number }) => void;
  setSelectedChannel: (channel: { label: string | undefined; value: number }) => void;
  setAccNumber: (accNumber: number) => void;
  setAmount: (amount: number) => void;
}
export default function Summary(props: SummaryProps) {
  const { confirm, otp, setOtp, setSelectedPgCode, setSelectedChannel, setAccNumber, setAmount } = props;
  const [inquiry, setInquiry] = useState<any>({});
  const [isCancelling, setIsCancelling] = useState(false); // Loading state for cancellation
  const [loadingVerify, setLoadingVerify] = useState(false); // Loading state for OTP verification
  const [loading, setLoading] = useState(false); // Loading state for confirmation
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const router = useRouter();
  const toast = useToast();

  async function getInquiry() {
    try {
      setLoading(true);
      setInquiry((await axios.get(`/withdrawal-inquiry/${token}`)).data);
    } catch (error: any) {
      setLoading(false);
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
    } finally {
      setLoading(false);
    }
  }

  async function handleCancelWithdrawal() {
    if (!token) {
      toast({
        title: 'Error',
        description: 'No withdrawal token found.',
        ...defaultErrorToastProps,
      });
      router.push('/main/withdrawal');
      return;
    }

    try {
      setIsCancelling(true);

      // Call the API to cancel the withdrawal
      await axios.delete(`/withdrawal-inquiry/${token}`);

      // Show success message
      toast({
        title: 'Withdrawal Cancelled',
        description: 'Your withdrawal has been successfully cancelled.',
        ...defaultSuccessToastProps,
      });

      // Clean up session storage
      sessionStorage.removeItem('token');

      // Redirect after success
      setTimeout(() => {
        router.push('/main/withdrawal');
      }, 1000);
    } catch (error: any) {
      console.error('Cancel withdrawal error:', error);

      let errorMessage = 'Failed to cancel withdrawal';

      if (error.response?.data) {
        if (typeof error.response.data === 'string') {
          errorMessage = error.response.data;
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        } else if (error.response.data.error) {
          errorMessage = error.response.data.error;
        }
      }

      toast({
        title: 'Cancellation Failed',
        description: errorMessage,
        ...defaultErrorToastProps,
      });
    } finally {
      setIsCancelling(false);
    }
  }

  // Validate OTP before confirming
  function handleConfirmWithdraw() {
    setLoadingVerify(true);
    // Check if OTP is empty
    if (!otp || otp.trim() === '') {
      toast({
        title: 'OTP Required',
        description: 'Please enter the OTP sent to your email.',
        ...defaultErrorToastProps,
      });
      setLoadingVerify(false);
      return;
    }

    // Check OTP length
    if (otp.trim().length < 6) {
      toast({
        title: 'Invalid OTP',
        description: 'OTP must be at least 6 characters long.',
        ...defaultErrorToastProps,
      });
      setLoadingVerify(false);
      return;
    }

    // Check if OTP contains only numbers
    if (!/^\d+$/.test(otp.trim())) {
      toast({
        title: 'Invalid OTP Format',
        description: 'OTP should contain only numbers.',
        ...defaultErrorToastProps,
      });
      setLoadingVerify(false);
      return;
    }

    confirm?.(true);
    setLoadingVerify(false);
  }

  useEffect(() => {
    if (token) {
      getInquiry();
    } else {
      toast({
        title: 'Missing Token',
        description: 'No withdrawal token found. Please start a new withdrawal process.',
        ...defaultErrorToastProps,
      });
      router.push('/main/withdrawal');
    }
  }, [token]);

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
          <Text color={'#0085E4'} fontSize={'20px'} fontWeight={'semibold'}>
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
              onKeyDown: (e) => {
                if (e.key !== 'Backspace' && e.key !== 'Delete' && Number.isNaN(Number(e.key))) {
                  e.preventDefault();
                }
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
            handleCancelWithdrawal(); // Call the cancellation function
            setSelectedPgCode({ label: undefined, value: 0 });
            setSelectedChannel({ label: undefined, value: 0 });
            setAccNumber(0);
            setAmount(0);
            setOtp?.('');
          }}
          isLoading={isCancelling}
          loadingText="Cancelling..."
          disabled={isCancelling}
        >
          <Text fontWeight={700}>Cancel</Text>
        </AButton>
        <AButton
          rounded={'full'}
          bg={'#0085E4'}
          color={'white'}
          py={'10px'}
          px={'24px'}
          onClick={handleConfirmWithdraw}
          disabled={!otp || otp.trim() === '' || otp.trim().length < 6 || isCancelling}
          isLoading={loadingVerify}
        >
          <Text fontWeight={700}>Verify & Withdraw</Text>
        </AButton>
      </Flex>
    </Flex>
  );
}
