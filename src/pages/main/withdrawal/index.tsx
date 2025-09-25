import { AButton } from '@/components/button/AButton';
import { PageStep } from '@/components/page-step/PageStep';
import { TemplateAuth } from '@/template-auth';
import {
  Divider,
  Flex,
  Text,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Spinner,
} from '@chakra-ui/react';
import Image from 'next/image';
import { generateGetServerSideProps, WithAdminPageProps } from 'cookies.util';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import SelectPg from '@/components/withdrawal/select-pg';
import AmountAndDestination from '@/components/withdrawal/amount-and-destination';
import Summary from '@/components/withdrawal/summary';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { formatRupiah } from '@/components/input-number';
import { useToast } from '@chakra-ui/react';
import { defaultErrorToastProps } from '@/util';
import { set } from 'lodash';

export const getServerSideProps = generateGetServerSideProps('withdrawal');

export default function Withdrawal(props: WithAdminPageProps) {
  const params = useSearchParams();
  const router = useRouter();
  const [selectedPgCode, setSelectedPgCode] = useState<{
    label: string | undefined;
    value: number;
  }>({ label: '-', value: 0 });
  const [selectedChannel, setSelectedChannel] = useState<{
    label: string | undefined;
    value: number;
  }>({ label: '-', value: 0 });
  const [isLoadingWithdraw, setIsLoadingWithdraw] = useState<boolean>(false);
  const [acc_number, setAccNumber] = useState<string>('0');
  const [amount, setAmount] = useState<number>(0);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isVerified, setIsVerified] = useState<boolean>(false);
  const [withdrawal, setWithdrawal] = useState<any>();
  const [copied, setCopied] = useState<boolean>(false);
  const [otp, setOtp] = useState('');
  const [channel_id, setChannelId] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const toast = useToast();

  async function handleConfirmTransfer() {
    setIsModalOpen(false);
    try {
      setLoading(true);
      setIsLoadingWithdraw(true);
      const res = (
        await axios.post(`/withdraw-process`, {
          channel_id: Number(params.get('channel_id')),
          account_number: String(acc_number),
          amount: Number(amount),
          token: String(params.get('token')),
          otp: String(otp),
        })
      ).data;
      toast({
        title: res?.message,
        status: 'success',
        position: 'top',
      });
      router.replace(`/main/withdrawal?partner_reff=${res?.partner_reff}`);
    } catch (error: any) {
      setLoading(false);
      setIsLoadingWithdraw(false);
      toast({
        description: error.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoading(false);
      setIsLoadingWithdraw(false);
    }
  }

  async function findWithdraw() {
    try {
      setLoading(true);
      const res = (await axios.get(`/withdrawal/${params.get('partner_reff')}`)).data;
      setWithdrawal(res);
      setLoading(false);
    } catch (error: any) {
      toast({
        description: error.response.data.tosString(),
        ...defaultErrorToastProps,
      });
      setLoading(false);
    }
  }

  function formatWithdrawalStatus(status: string) {
    return (
      String(status).split('_')[0].toLowerCase().charAt(0).toUpperCase() +
      String(status).split('_')[0].slice(1).toLowerCase() +
      ' ' +
      String(status).split('_')[1].toLowerCase().charAt(0).toUpperCase() +
      String(status).split('_')[1].slice(1).toLowerCase()
    );
  }

  async function handleCopy(textToCopy: string) {
    try {
      await navigator.clipboard.writeText(textToCopy);
      toast({
        title: 'Copied to clipboard',
        status: 'success',
        position: 'top',
      });
      //   setCopied(true);
      //   setTimeout(() => setCopied(false), 2000); // reset after 2s
    } catch (err) {
      toast({
        description: 'Failed to copy: ' + err,
        ...defaultErrorToastProps,
      });
    }
  }

  async function handleInquiry() {
    try {
      const res = (
        await axios.post(`/withdraw-inquiry`, {
          channel_id: Number(selectedChannel.value),
          account_number: String(acc_number),
          amount: Number(amount),
          pg_id: Number(selectedPgCode.value),
        })
      ).data;
      toast({
        title: res?.message,
        status: 'success',
        position: 'top',
      });
      router.replace(`/main/withdrawal?channel_id=${selectedChannel.value}&token=${res?.token}`);
    } catch (error: any) {
      setLoading(false);
      toast({
        description: error.response.data.toString(),
        ...defaultErrorToastProps,
      });
    }
  }

  function trackWithdrawal() {
    window.location.href = '/main/withdrawal/find-withdrawal';
  }

  useEffect(() => {
    const partner_reff = params && params.get('partner_reff');
    if (partner_reff) {
      findWithdraw();
    }
  }, [params]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'15px'}>
        <PageStep
          items={[
            {
              label: 'Withdrawal',
            },
          ]}
        />
        <Flex justify={'space-between'}>
          <Text fontSize={'1.9em'} fontWeight={900}>
            Withdrawal
          </Text>
          <AButton
            bg={'#0085E4'}
            py={'8px'}
            px={'16px'}
            rounded={'full'}
            color={'white'}
            onClick={trackWithdrawal}
            isDisabled={
              params.get('token') || params.get('pg_id') || params.get('partner_reff')
                ? true
                : false
            }
          >
            <Flex gap={'8px'}>
              <Image
                src={'/icons/find-transaction.svg'}
                alt={'find transaction'}
                width={18}
                height={18}
                objectFit="contain"
              />
              <Text fontWeight={400}>Track Withdrawal</Text>
            </Flex>
          </AButton>
        </Flex>
        <Flex
          direction={'column'}
          gap={'16px'}
          pt={'16px'}
          pb={'40px'}
          px={'20px'}
          rounded={'lg'}
          bg={'white'}
        >
          {!params.get('partner_reff') && (
            <Flex w={'100%'} justify={'center'} gap={'8px'} py={'16px'} alignItems={'center'}>
              <Text color={'#0085E4'}>Select PG</Text>
              <Divider
                w={'15px'}
                h={'1.5px'}
                bg={params && (params.get('pg_id') || params.get('token')) ? '#0085E4' : '#555770'}
              />
              <Text
                color={
                  params && (params.get('pg_id') || params.get('token')) ? '#0085E4' : '#555770'
                }
              >
                Amount & Destination
              </Text>
              <Divider
                w={'15px'}
                h={'1.5px'}
                bg={params && params.get('token') ? '#0085E4' : '#555770'}
              />
              <Text color={params && params.get('token') ? '#0085E4' : '#555770'}>Summary</Text>
            </Flex>
          )}
          {!params.get('pg_id') && !params.get('token') && !params.get('partner_reff') && (
            <SelectPg selectedPgCode={selectedPgCode} setSelectedPgCode={setSelectedPgCode} />
          )}
          {params.get('pg_id') && (
            <AmountAndDestination
              selectedChannel={selectedChannel}
              setSelectedChannel={setSelectedChannel}
              acc_number={acc_number}
              setAccNumber={setAccNumber}
              amount={amount}
              setAmount={setAmount}
              handleInquiry={handleInquiry}
              pg={{
                name: selectedPgCode?.label || '',
                id: selectedPgCode?.value || Number(params.get('pg_id')),
              }}
              setSelectedPgCode={setSelectedPgCode}
            />
          )}
          {params.get('token') && (
            <Summary
              otp={otp}
              setOtp={setOtp}
              confirm={setIsModalOpen}
              setSelectedPgCode={setSelectedPgCode}
              setSelectedChannel={setSelectedChannel}
              setAccNumber={setAccNumber}
              setAmount={setAmount}
              isLoadingWithdraw={isLoadingWithdraw}
            />
          )}
          {params.get('partner_reff') && (
            <>
              {loading ? (
                <Flex
                  w={'100%'}
                  direction={'column'}
                  align={'center'}
                  justify={'center'}
                  py={'16px'}
                  gap={'8px'}
                >
                  <Spinner size={'lg'} />
                  <Text color={'#252525'} fontSize={'14px'} fontWeight={400}>
                    Please wait ...
                  </Text>
                </Flex>
              ) : (
                <>
                  <Flex
                    direction={'column'}
                    w={'100%'}
                    justify={'center'}
                    gap={'8px'}
                    alignItems={'center'}
                    pt={'14px'}
                  >
                    <Image
                      src={'/icons/transaction-process.svg'}
                      objectFit="containe"
                      width={94}
                      height={82}
                      alt={''}
                    />
                    <Text color={'#252525'} fontSize={'22px'} fontWeight={'semibold'}>
                      Your Withdrawal is Being Processed
                    </Text>
                  </Flex>
                  <Flex
                    direction={'column'}
                    gap={'10px'}
                    py={'16px'}
                    px={'20px'}
                    rounded={'lg'}
                    borderWidth={'0.5px'}
                    borderColor={'#7E8587'}
                    bg={'#F5F4F5'}
                  >
                    <Flex direction={'column'} gap={'4px'}>
                      <Flex gap={'10px'} alignItems={'center'}>
                        <Text color={'#252525'} fontSize={'22px'} fontWeight={'semibold'}>
                          {withdrawal?.partner_reff || '-'}
                        </Text>
                        <AButton
                          onClick={() => handleCopy(withdrawal?.partner_reff || '-')}
                          border={'1px'}
                          borderColor={'#0085E4'}
                          rounded={'full'}
                          bg={'#EDF6FF'}
                          color={'#0085E4'}
                          px={'17px'}
                          py={'4px'}
                        >
                          Copy
                        </AButton>
                      </Flex>
                      <Flex direction={'row'} gap={'8px'} alignItems={'center'}>
                        <Image
                          src={'/icons/icon-info-blue.svg'}
                          width={18}
                          height={18}
                          alt={'icon info blue'}
                        />
                        <Text color={'#555770'} fontWeight={'semibold'} fontSize={'12px'}>
                          Important: Save this Withdrawal ID to track the status of your withdrawal.
                        </Text>
                      </Flex>
                    </Flex>
                    <Flex direction={'column'} gap={'16px'} w={'100%'}>
                      <Flex
                        direction={'row'}
                        alignItems={'center'}
                        justify={'space-between'}
                        w={'100%'}
                      >
                        <Text color={'#7E8587'} fontSize={'15px'} fontWeight={400}>
                          Amount
                        </Text>
                        <Text color={'#555770'} fontSize={'18px'} fontWeight={600}>
                          {formatRupiah(Number(withdrawal?.amount) || 0)}
                        </Text>
                      </Flex>
                      <Flex
                        direction={'row'}
                        alignItems={'center'}
                        justify={'space-between'}
                        w={'100%'}
                      >
                        <Text color={'#7E8587'} fontSize={'15px'} fontWeight={400}>
                          Fee
                        </Text>
                        <Text color={'#555770'} fontSize={'18px'} fontWeight={600}>
                          {formatRupiah(
                            Number(withdrawal?.pg_fee_final) +
                              Number(withdrawal?.pg_additional_fee_final) || 0
                          )}
                        </Text>
                      </Flex>
                      <Flex
                        direction={'row'}
                        alignItems={'center'}
                        justify={'space-between'}
                        w={'100%'}
                      >
                        <Text color={'#7E8587'} fontSize={'15px'} fontWeight={400}>
                          Status
                        </Text>
                        <AButton
                          bg={'#FE6A321A'}
                          rounded={'lg'}
                          color={'#FE6A32'}
                          py={'8px'}
                          px={'10.5px'}
                          fontSize={'14px'}
                        >
                          {formatWithdrawalStatus(withdrawal?.status || 'ON_PROCESS')}
                        </AButton>
                      </Flex>
                    </Flex>
                  </Flex>
                  <Flex
                    direction={'column'}
                    gap={'10px'}
                    py={'16px'}
                    px={'20px'}
                    rounded={'lg'}
                    borderWidth={'0.5px'}
                    borderColor={'#7E8587'}
                    bg={'#F5F4F5'}
                  >
                    <Flex direction={'column'} gap={'16px'} w={'100%'}>
                      <Flex
                        direction={'row'}
                        alignItems={'center'}
                        justify={'space-between'}
                        w={'100%'}
                      >
                        <Text color={'#7E8587'} fontSize={'15px'} fontWeight={400}>
                          Payment Gateway
                        </Text>
                        <Text color={'#555770'} fontSize={'18px'} fontWeight={600}>
                          {withdrawal?.pg_name || '-'}
                        </Text>
                      </Flex>
                      <Flex
                        direction={'row'}
                        alignItems={'center'}
                        justify={'space-between'}
                        w={'100%'}
                      >
                        <Text color={'#7E8587'} fontSize={'15px'} fontWeight={400}>
                          Channel Bank
                        </Text>
                        <Text color={'#555770'} fontSize={'18px'} fontWeight={600}>
                          {withdrawal?.channel_name || '-'}
                        </Text>
                      </Flex>
                      <Flex
                        direction={'row'}
                        alignItems={'center'}
                        justify={'space-between'}
                        w={'100%'}
                      >
                        <Text color={'#7E8587'} fontSize={'15px'} fontWeight={400}>
                          Account Number
                        </Text>
                        <Text color={'#555770'} fontSize={'18px'} fontWeight={600}>
                          {withdrawal?.account_number || '-'}
                        </Text>
                      </Flex>
                      <Flex
                        direction={'row'}
                        alignItems={'center'}
                        justify={'space-between'}
                        w={'100%'}
                      >
                        <Text color={'#7E8587'} fontSize={'15px'} fontWeight={400}>
                          Account Name
                        </Text>
                        <Text color={'#555770'} fontSize={'18px'} fontWeight={600}>
                          {withdrawal?.account_name || '-'}
                        </Text>
                      </Flex>
                    </Flex>
                  </Flex>
                  <Flex w={'100%'} justify={'center'} pt={'24px'}>
                    <AButton
                      border={'1px'}
                      borderColor={'#7E8587'}
                      bg={'transparent'}
                      rounded={'full'}
                      color={'#7E8587'}
                      py={'13px'}
                      px={'59px'}
                      onClick={() => {
                        setIsVerified(false);
                        setSelectedPgCode({ label: undefined, value: 0 });
                        setSelectedChannel({ label: undefined, value: 0 });
                        setAccNumber('0');
                        setAmount(0);
                        setOtp?.('');
                      }}
                    >
                      <Link href={'/main/withdrawal'} passHref>
                        <Text w={'100%'} h={'100%'}>
                          Close
                        </Text>
                      </Link>
                    </AButton>
                  </Flex>
                </>
              )}
            </>
          )}
        </Flex>
      </Flex>
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
        }}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader
            p={'24px'}
            borderBottom={'1px'}
            borderColor={'#D9DBE9'}
            color={'#6E7191'}
            fontSize={'16px'}
          >
            Confirm Transfer
          </ModalHeader>
          <ModalBody py={'20px'}>
            <Text pb={'20px'}>
              Are you sure want to proceed with this Transfer? you can review the details before
              Transfer
            </Text>
          </ModalBody>
          <ModalFooter w={'100%'} pb={'40px'}>
            <AButton
              w={'50%'}
              py={'13px'}
              color={'#0085E4'}
              bg={'#FFFFFF'}
              border={'1px'}
              borderColor={'#0085E4'}
              rounded={'full'}
              onClick={() => {
                setIsModalOpen(false);
              }}
            >
              Review Detail
            </AButton>
            <AButton
              w={'50%'}
              py={'13px'}
              ml={'24px'}
              color={'#FFFFFF'}
              bg={'#0085E4'}
              rounded={'full'}
              onClick={() => handleConfirmTransfer()}
              isLoading={isLoadingWithdraw}
            >
              Confirm Transfer
            </AButton>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </TemplateAuth>
  );
}
