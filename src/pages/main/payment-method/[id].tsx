import {AButton} from '@/components/button/AButton';
import {XForm} from '@/components/form/XForm';
import {TemplateAuth} from '@/template-auth';
import {Flex, Image, Link, Text, useToast} from '@chakra-ui/react';
import axios from 'axios';
import {AvailablePaymentMethod, ConnectionStatus} from 'data-design/src/entity/AvailablePaymentMethod.entity';
import {useRouter} from 'next/router';
import {useEffect, useState} from 'react';
import {generateGetServerSideProps, WithAdminPageProps} from '../../../../cookies.util';
import {FeeType} from "data-design/src/entity/fee-type.enum";
import {defaultErrorToastProps} from "@/util";

export const getServerSideProps = generateGetServerSideProps('Detail AvailablePaymentMethod');

export namespace AvailablePaymentMethodUpdateDTO {
  export interface AvailablePaymentMethodUpdateRequestData {
    name?: string,
    fee_type?: string,
    fee?: any,
    aditional_fee_type?: string,
    aditional_fee?: any,
    channel_fee?: any,
    channel_code?: string,
    logo?: string,
    group?: string,
    status?: ConnectionStatus,
  }
}


export enum Group {
  VIRTUAL_ACCOUNT = 'Virtual Account',
  QRIS = 'QRIS',
}

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const {id} = router.query;

  const [available_payment_method, setAvailablePaymentMethod] = useState<AvailablePaymentMethodUpdateDTO.AvailablePaymentMethodUpdateRequestData>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const toast = useToast();

  async function init() {
    setLoading(true);
    try {
      const available_payment_method: AvailablePaymentMethod = (await axios.get(`/available-payment-method/${id}`)).data;
      setAvailablePaymentMethod(available_payment_method);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function updateAvailablePaymentMethod() {
    setLoading(true);
    try {
      await axios.put(`/available-payment-method/${id}`, available_payment_method);
      window.location.href = '/main/payment-method';
    } catch (err: any) {
      setErrors({});
      if (!available_payment_method.name) {
        const current_errors: { [key: string]: string } = {};
        current_errors['name'] = 'Name can not be empty';
        setErrors(current_errors);
        return;
      }
      if (!available_payment_method.fee) {
        const current_errors: { [key: string]: string } = {};
        current_errors['fee'] = 'Fee can not be empty';
        setErrors(current_errors);
        return;
      }
      if (!available_payment_method.aditional_fee) {
        const current_errors: { [key: string]: string } = {};
        current_errors['aditional_fee'] = 'Aditional Fee can not be empty';
        setErrors(current_errors);
        return;
      }
      if (!available_payment_method.channel_fee) {
        const current_errors: { [key: string]: string } = {};
        current_errors['channel_fee'] = 'Channel Fee can not be empty';
        setErrors(current_errors);
        return;
      }
      if (!available_payment_method.logo) {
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

  function ParseFloat(str: string, val: number) {
    str = str.toString();
    str = str.slice(0, (str.indexOf(".")) + val + 1);
    return str;
  }

  // @ts-ignore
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
            Update Fee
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
            },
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
              type: 'number',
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
              label: 'Additional Fee Type',
              key: 'additional_fee_type',
              placeholder: 'Additional Fee Type',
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
              label: 'Additional Fee (%)',
              key: 'additional_fee',
              placeholder: 'Additional_Fee',
              type: 'number',
              error: errors['aditional_fee'],
              value: ParseFloat(String(available_payment_method.aditional_fee), 2),
              onChange(aditional_fee: string) {
                if (Number(aditional_fee) > 100) {
                  alert("Maximal is 100%");
                  setAvailablePaymentMethod({
                    ...available_payment_method,
                    aditional_fee: available_payment_method.aditional_fee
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
              type: 'number',
              error: errors['channel_fee'],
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
              labelSwith: 'Channel',
              value: available_payment_method.status,
              onChange: (status: ConnectionStatus) => {
                console.log('Status:', status);
                console.log('Available Payment Method:', available_payment_method);
                setAvailablePaymentMethod({
                  ...available_payment_method,
                  status
                });
              },
            }]}/>
          <Flex mt={'8px'}>
            <AButton
              isLoading={loading}
              onClick={updateAvailablePaymentMethod}>
              Simpan
            </AButton>
          </Flex>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}