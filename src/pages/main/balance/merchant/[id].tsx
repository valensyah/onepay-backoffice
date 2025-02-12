import {AButton} from '@/components/button/AButton';
import {XForm} from '@/components/form/XForm';
import {TemplateAuth} from '@/template-auth';
import {Box, Flex, Image, Link, Text, useToast, Alert, AlertDescription, AlertTitle, UnorderedList, ListItem} from '@chakra-ui/react';
import {chakra} from "@chakra-ui/system";
import {IPagination, defaultErrorToastProps, defaultSuccessToastProps} from '@/util';
import axios from 'axios';
import {AvailablePaymentMethod,ConnectionStatus} from 'data-design/src/entity/AvailablePaymentMethod.entity';
import {FeeType} from "data-design/src/entity/fee-type.enum";
import {useRouter} from 'next/router';
import {useEffect, useState} from 'react';
import { WithAdminPageProps, generateGetServerSideProps } from 'cookies.util';
import { PageStep } from '@/components/page-step/PageStep';
import { SendMoneyBank } from 'data-design/src/entity/SendMoneyBank.entity';
import merchant from '.';


export const getServerSideProps = generateGetServerSideProps('Detail Saldo Merchant');

export namespace PaymentMethodCreateDTO {
  export interface PaymentMethodCreateRequestData {
    account_name: any
    amount: any
    account_number: any
    bank_destination: any
    fee: any
    additional_fee: any
  }
}

export enum Group {
  VIRTUAL_ACCOUNT = 'Virtual Account',
  QRIS = 'QRIS',
}

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const {id} = router.query;
  console.log(id)

  const [transfer_request, setTransferRequest] = useState<PaymentMethodCreateDTO.PaymentMethodCreateRequestData>({
    account_name: ''.toUpperCase(),
    amount: '',
    account_number: '',
    bank_destination: '',
    fee: 0,
    additional_fee: 0,
  });
  const [sendMoneyBank, setSendMoneyBank] = useState<
  IPagination<SendMoneyBank>
  >({
    total: 0,
    data: [],
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [optionsSendMoneyBank, setOptionsSendMoneyBank] = useState<{ label: string; value: string }[]>([]);

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const toast = useToast();

  async function init() {
    setLoading(true);

    try {
      const response = await axios.get('/send-money-bank-list');
      setSendMoneyBank(response.data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function insertTransfer() {
    setLoading(true);
    try {
      setErrors({});
      if(!transfer_request.account_name){
        const current_errors: { [key: string]: string } = {};
        current_errors['account_name'] = 'Name can not be empty';
        setErrors(current_errors);
        return;
      }

      if(!transfer_request.amount){
        const current_errors: { [key: string]: string } = {};
        current_errors['amount'] = 'Amount can not be empty';
        setErrors(current_errors);
        return;
      }

      if(!transfer_request.account_number){
        const current_errors: { [key: string]: string } = {};
        current_errors['account_number'] = 'Account Number can not be empty';
        setErrors(current_errors);
        return;
      }  

      if(!transfer_request.bank_destination){
        const current_errors: { [key: string]: string } = {};
        current_errors['bank_destination'] = 'Bank Destination can not be empty';
        setErrors(current_errors);
        return;
      } 

      // if(!transfer_request.fee){
      //   const current_errors: { [key: string]: string } = {};
      //   current_errors['fee'] = 'Fee can not be empty';
      //   setErrors(current_errors);
      //   return;
      // }

      // if(!transfer_request.additional_fee){
      //   const current_errors: { [key: string]: string } = {};
      //   current_errors['additional_fee'] = 'Additional Fee can not be empty';
      //   setErrors(current_errors);
      //   return;
      // }

      await axios.post(`/insert-transfer`, {...transfer_request, merchant_id: id});

      toast({
        description: "Successfully Transfer",
        ...defaultSuccessToastProps
      });
      window.location.href = '/main/balance/merchant';
    } catch (err: any) {
      if (Array.isArray(err.response.data)) {
        toast({
          render: () => (
            <Flex>
              <Box color="white" p={3} bg="red.500" borderRadius="md">
                <Flex fontWeight="bold">Form Validation Error</Flex>
                <UnorderedList p={1}>
                  {err.response.data.map((item: any, i: number) => (
                    <ListItem>{item.message}</ListItem>
                  ))}
                </UnorderedList>
              </Box>
            </Flex>
          ),
          ...defaultErrorToastProps,
        });
      } else {
        toast({
          description: err.response.data.toString(),
          ...defaultErrorToastProps,
        });
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    init();
  }, []);

  useEffect(() => {
     // Save the options data in the state
     const sendMoneyOption: any = [];
     sendMoneyBank.data.map((data: SendMoneyBank) => {
       sendMoneyOption.push({
         label: data.name,
         value: data.kode
       });
     })
 
     setOptionsSendMoneyBank(sendMoneyOption);
  }, [sendMoneyBank])

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex
        direction={'column'}
        gap={'12px'}>
        <PageStep
          items={[
            {
              label: 'Balance',
              href: '/main/balance',
            },
            {
              label: 'Merchants',
              href: '/main/balance/merchant',
            },
            {
              label: 'Transfer',
              href: `/main/balance/merchant/${id}`,
            }
          ]}
        />
        <Flex
          align={'center'}
          gap={'12px'}>
          <Link onClick={() => window.history.back()}>
            <Image
              src={'/icons/icon-arrow-down-2.svg'}
              w={'40px'}
              h={'40px'}
              p={'8px'}
              transform={'rotate(90deg)'}/>
          </Link>
          <Text
            fontSize={'1.9em'}
            fontWeight={900}>
            Transfer
          </Text>
        </Flex>
        <Flex
          direction={'column'}
          bg={'#FFF'}
          p={'24px 24px'}
          gap={'24px'}
          borderRadius={12}>
          <Flex
            direction={'column'}
            bg={'#FFF'}
            borderRadius={12}>
            <XForm gap={'24px'} forms={[{
              label: 'Atas Nama',
              key: 'account_name',
              placeholder: 'Type A/N Destination',
              type: 'text',
              error: errors['account_name'],
              value: transfer_request.account_name,
              onChange(account_name: string) {
                setTransferRequest({
                  ...transfer_request,
                  account_name
                });
              }
            },
              {
                label: 'Amount (IDR)',
                key: 'amount',
                placeholder: 'Type Amount Transfer',
                type: 'text',
                error: errors['amount'],
                value: typeof transfer_request?.amount === 'string'
                ? Number(transfer_request.amount.replace(/,/g, '')).toLocaleString()
                : transfer_request?.amount?.toLocaleString(),
                onChange(amount: string) {
                  const new_amount = parseFloat(amount.replace(/,/g, ''));
                  setTransferRequest({
                    ...transfer_request,
                    amount: isNaN(new_amount) ? "" : new_amount,
                  });
                },
              }
            ]}/>
          </Flex>
          <Flex
            direction={'row'}
            bg={'#FFF'}
            gap={'12px'}
            borderRadius={12}>
            <XForm gap={'8px'} forms={[
              {
                label: 'Account Number',
                key: 'account_number',
                placeholder: 'Type Account Number',
                type: 'text',
                error: errors['account_number'],
                value: transfer_request.account_number,
                onChange(account_number: string) {
                  setTransferRequest({
                    ...transfer_request,
                    account_number: isNaN(Number(account_number)) ? transfer_request.account_number : account_number,
                  });
                },
              },
            ]}/>
            <XForm gap={'8px'} forms={[
              {
                label: 'Bank Destination',
                key: 'bank_destination',
                placeholder: 'Select Bank',
                type: 'dropdown',
                error: errors['bank_destination'],
                disabled: false,
                options: optionsSendMoneyBank,
                value: transfer_request.bank_destination,
                onChange(bank_destination: any) {
                  setTransferRequest({
                    ...transfer_request,
                    bank_destination
                  });
                }
              },
            ]}/>
          </Flex>
          <Text color={'#7A7575'}>Fee Service</Text>
          <Flex
            direction={'row'}
            bg={'#FFF'}
            gap={'12px'}
            borderRadius={12}>
            <XForm gap={'8px'} forms={[
              {
                label: 'Fee (IDR)',
                key: 'fee',
                placeholder: 'Fee',
                type: 'text',
                error: errors['fee'],
                value: typeof transfer_request?.fee === 'string'
                  ? Number(transfer_request.fee.replace(/,/g, '')).toLocaleString()
                  : transfer_request?.fee?.toLocaleString(),
                onChange(fee: string) {
                  const parsedFee = parseFloat(fee.replace(/,/g, ''));
                  setTransferRequest({
                    ...transfer_request,
                    fee: isNaN(parsedFee) ? 0 : Number(parsedFee)
                  });
                },
              },
            ]}/>
            <XForm gap={'8px'} forms={[
             {
              label: 'Additional Fee (%)',
              key: 'additional_fee',
              placeholder: 'Additional Fee',
              type: 'text',
              error: errors['additional_fee'],
              value: transfer_request.additional_fee,
              onChange(additional_fee: string) {
                if (additional_fee === '') {
                  setTransferRequest({
                    ...transfer_request,
                    additional_fee: 0
                  });
                  return;
                }

                if (Number(additional_fee) > 100) {
                  alert("Maximal is 100%");
                  setTransferRequest({
                    ...transfer_request,
                    additional_fee: 0
                  });
                  return;
                }
                
                setTransferRequest({
                  ...transfer_request,
                  additional_fee: isNaN(Number(additional_fee)) ? 0 : additional_fee
                });
              },
            },
            ]}/>
          </Flex>
          <Flex mt={'8px'}>
            <AButton
              isLoading={loading}
              onClick={insertTransfer}>
              Transfer
            </AButton>
          </Flex>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}