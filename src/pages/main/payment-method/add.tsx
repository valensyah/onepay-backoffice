import {AButton} from '@/components/button/AButton';
import {XForm} from '@/components/form/XForm';
import {TemplateAuth} from '@/template-auth';
import {Box, Flex, Image, Link, Text, useToast, Alert, AlertDescription, AlertTitle} from '@chakra-ui/react';
import {chakra} from "@chakra-ui/system";
import {defaultErrorToastProps} from '@/util';
import axios from 'axios';
import {AvailablePaymentMethod,ConnectionStatus} from 'data-design/src/entity/AvailablePaymentMethod.entity';
import {FeeType} from "data-design/src/entity/fee-type.enum";
import {useRouter} from 'next/router';
import {useEffect, useState} from 'react';
import {
  generateGetServerSideProps,
  initAuthorizationToken,
  useTokenCookie,
  WithAdminPageProps
} from '../../../../cookies.util';

export const getServerSideProps = generateGetServerSideProps('Tambah Payment Method');

export namespace PaymentMethodCreateDTO {
  export interface PaymentMethodCreateRequestData {
    name: string;
    fee_type: string;
    fee: any;
    aditional_fee_type: string;
    aditional_fee: any;
    channel_fee: any;
    channel_code: string;
    logo: string;
    group: string;
    status: ConnectionStatus;
  }
}

export enum Group {
  VIRTUAL_ACCOUNT = 'Virtual Account',
  QRIS = 'QRIS',
}

export default function (props: WithAdminPageProps) {
  const [available_payment_method, setAvailablePaymentMethod] = useState<PaymentMethodCreateDTO.PaymentMethodCreateRequestData>({
    name: ''.toUpperCase(),
    fee_type: 'AMOUNT',
    fee: '',
    aditional_fee_type: 'PERCENT',
    aditional_fee: '',
    channel_fee: '',
    channel_code: '',
    logo: '',
    group: 'QRIS',
    status: ConnectionStatus.INACTIVE
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const toast = useToast();

  async function init() {
    //
  }

  async function createPaymentMethod() {
    setLoading(true);
    try {
      await axios.post(`/available-payment-method`, available_payment_method);
      window.location.href = '/main/payment-method';
    } catch (err: any) {
      setErrors({});
      if(!available_payment_method.name){
        const current_errors: { [key: string]: string } = {};
        current_errors['name'] = 'Name can not be empty';
        setErrors(current_errors);
        return;
      } if(!available_payment_method.fee){
        const current_errors: { [key: string]: string } = {};
        current_errors['fee'] = 'Fee can not be empty';
        setErrors(current_errors);
        return;
      }
      if(!available_payment_method.aditional_fee){
        const current_errors: { [key: string]: string } = {};
        current_errors['aditional_fee'] = 'Aditional Fee can not be empty';
        setErrors(current_errors);
        return;
      }
      if(!available_payment_method.channel_fee){
        const current_errors: { [key: string]: string } = {};
        current_errors['channel_fee'] = 'Channel Fee can not be empty';
        setErrors(current_errors);
        return;
      }
      if(!available_payment_method.logo){
        const current_errors: { [key: string]: string } = {};
        current_errors['logo'] = 'Photo File Name can not be empty';
        setErrors(current_errors);
        return;
      }
      if (Object.keys(errors).length === 0) {
        // No empty fields, handle other errors (if any) here
        toast({
          description: err.response.data.toString(),
          ...defaultErrorToastProps
        });
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    init();
  }, []);

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex
        direction={'column'}
        gap={'12px'}>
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
            Add Payment Method
          </Text>
        </Flex>
        <Flex
          direction={'column'}
          bg={'#FFF'}
          p={'24px 24px'}
          gap={'8px'}
          borderRadius={12}>
          <XForm gap={'8px'} forms={[{
            label: 'Name',
            key: 'name',
            placeholder: 'Name',
            type: 'text',
            error: errors['name'],
            value: available_payment_method.name,
            onChange(name: string) {
              setAvailablePaymentMethod({
                ...available_payment_method,
                name
              });
            }
          },
            {
              label: 'Group',
              key: 'group',
              placeholder: 'Group',
              type: 'dropdown',
              options: [
                ...Object.values(Group).map((value: string) => ({
                  label: value,
                  value
                }))
              ],
              value: available_payment_method.group,
              onChange(group: string) {
                setAvailablePaymentMethod({
                  ...available_payment_method,
                  group
                });
              }
            },
            {
              label: 'Fee Type',
              key: 'fee_type',
              placeholder: 'Fee Type',
              type: 'dropdown',
              disabled: true,
              options: [
                ...Object.keys(FeeType).map((value: string) => ({
                  label: value,
                  value
                }))
              ],
              value: "AMOUNT",
              onChange(fee_type: FeeType) {
                setAvailablePaymentMethod({
                  ...available_payment_method,
                  fee_type
                });
              }
            }, {
              label: 'Fee (AMOUNT)',
              key: 'fee',
              placeholder: 'Fee',
              type: 'text',
              error: errors['fee'],
              value: typeof available_payment_method?.fee === 'string'
                ? Number(available_payment_method.fee.replace(/,/g, '')).toLocaleString()
                : available_payment_method?.fee?.toLocaleString(),
              onChange(fee: string) {
                const parsedFee = parseFloat(fee.replace(/,/g, ''));
                setAvailablePaymentMethod({
                  ...available_payment_method,
                  fee: isNaN(parsedFee) ? "" : parsedFee
                });
              },
            }, {
              label: 'Aditional Fee Type',
              key: 'aditional_fee_type',
              placeholder: 'Aditional Fee Type',
              type: 'dropdown',
              disabled: true,
              options: [
                ...Object.keys(FeeType).map((value: string) => ({
                  label: value,
                  value
                }))
              ],
              value: "PERCENT",
              onChange(aditional_fee_type: FeeType) {
                setAvailablePaymentMethod({
                  ...available_payment_method,
                  aditional_fee_type
                });
              }
            }, {
              label: 'Aditional Fee (%)',
              key: 'aditional_fee',
              placeholder: 'Aditional Fee',
              type: 'text',
              error: errors['aditional_fee'],
              value: available_payment_method.aditional_fee,
              onChange(aditional_fee: string) {
                if (Number(aditional_fee) > 100) {
                  alert("Maximal is 100%");
                  setAvailablePaymentMethod({
                    ...available_payment_method,
                    aditional_fee: ''
                  });
                  return;
                }
                setAvailablePaymentMethod({
                  ...available_payment_method,
                  aditional_fee
                });
              },
            }, {
              label: 'Channel Fee',
              key: 'channel_fee',
              placeholder: 'Channel Fee',
              error: errors['channel_fee'],
              type: 'text',
              value: typeof available_payment_method?.channel_fee === 'string'
                ? Number(available_payment_method.channel_fee.replace(/,/g, '')).toLocaleString()
                : available_payment_method?.channel_fee?.toLocaleString(),
              onChange(channel_fee: string) {
                const parsedFee = parseFloat(channel_fee.replace(/,/g, ''));
                setAvailablePaymentMethod({
                  ...available_payment_method,
                  channel_fee: isNaN(parsedFee) ? "" : parsedFee
                });
              },
            },
            {
              label: 'Photo File Name',
              key: 'photo_file_name',
              placeholder: 'Photo File Name',
              type: 'text',
              error: errors['logo'],
              value: available_payment_method.logo,
              onChange(logo: string) {
                setAvailablePaymentMethod({
                  ...available_payment_method,
                  logo
                });
              },
            },
            {
              label: 'Channel Status',
              key: 'status',
              placeholder: 'Channel Status',
              type: 'switch',
              id: 'status',
              labelSwith: 'Channel',
              value: available_payment_method.status,
              onChange(status: ConnectionStatus) {
                setAvailablePaymentMethod({
                  ...available_payment_method,
                  status
                });
              },
            },
          ]}/>
          <Flex mt={'8px'}>
            <AButton
              isLoading={loading}
              onClick={createPaymentMethod}>
              Save
            </AButton>
          </Flex>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}