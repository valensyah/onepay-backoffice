import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { TemplateAuth } from '@/template-auth';
import {
  Box,
  Flex,
  Image,
  Link,
  ListItem,
  Text,
  UnorderedList,
  useToast,
} from '@chakra-ui/react';
import {
  defaultErrorToastProps,
  defaultSuccessToastProps,
  IPagination,
} from '@/util';
import axios from 'axios';
import { ConnectionStatus } from 'data-design/src/entity/AvailablePaymentMethod.entity';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from 'cookies.util';
import { PageStep } from '@/components/page-step/PageStep';
import { SendMoneyBank } from 'data-design/src/entity/SendMoneyBank.entity';
import { Merchant } from 'data-design/src/entity/Merchant.entity';

export const getServerSideProps = generateGetServerSideProps('Detail Account Binding');

export namespace PaymentMethodCreateDTO {
  export interface PaymentMethodCreateRequestData {
    account_name: any;
    account_number: any;
    bank_destination: any;
    fee: any;
    additional_fee: any;
    merchant: any;
    status: any;
  }
}

export enum Group {
  VIRTUAL_ACCOUNT = 'Virtual Account',
  QRIS = 'QRIS',
}

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const [binding_request, setBindingRequest] =
    useState<PaymentMethodCreateDTO.PaymentMethodCreateRequestData>({
      account_name: ''.toUpperCase(),
      account_number: '',
      bank_destination: '',
      merchant: '',
      fee: 0,
      additional_fee: 0,
      status: 'ACTIVE',
    });
  const [sendMoneyBank, setSendMoneyBank] = useState<
    IPagination<SendMoneyBank>
  >({
    total: 0,
    data: [],
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [optionsSendMoneyBank, setOptionsSendMoneyBank] = useState<
    { label: string; value: string }[]
  >([]);

  const [optionsMerchant, setOptionsMerchant] = useState<
    { label: string; value: string }[]
  >([]);

  const [merchant, setMerchant] = useState<IPagination<Merchant>>({
    total: 0,
    data: [],
  });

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

  async function getAccountBindingById() {
    setLoading(true);

    try {
      const response = await axios.get(`/account-binding/${Number(id)}`);
      setBindingRequest({
        account_name: response.data.account_name,
        account_number: response.data.account_number,
        bank_destination: response.data.master_channel?.id || 0,
        merchant: response.data.merchant.id,
        fee: response.data.fee,
        additional_fee: response.data.aditional_fee,
        status: response.data.active === true ? 'ACTIVE' : 'INACTIVE',
      });
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoading(false);
    }
  }

  async function getMerchantList() {
    setLoading(true);

    try {
      const response = await axios.get('/merchant-prod-list');
      setMerchant(response.data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function saveAccountBinding() {
    setLoading(true);
    try {
      setErrors({});
      if (!binding_request.account_name) {
        const current_errors: { [key: string]: string } = {};
        current_errors['account_name'] = 'Name can not be empty';
        setErrors(current_errors);
        return;
      }

      if (!binding_request.account_number) {
        const current_errors: { [key: string]: string } = {};
        current_errors['account_number'] = 'Account Number can not be empty';
        setErrors(current_errors);
        return;
      }

      if (!binding_request.bank_destination) {
        const current_errors: { [key: string]: string } = {};
        current_errors['bank_destination'] =
          'Bank Destination can not be empty';
        setErrors(current_errors);
        return;
      }

      if (!binding_request.merchant) {
        const current_errors: { [key: string]: string } = {};
        current_errors['merchant'] = 'Merchant can not be empty';
        setErrors(current_errors);
        return;
      }

      await axios.post(`/update-account-binding/${id}`, { ...binding_request });

      toast({
        description: 'Successfully Saved',
        ...defaultSuccessToastProps,
      });
      window.location.href = '/main/account-binding';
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
    getMerchantList();
    getAccountBindingById();
  }, []);

  useEffect(() => {
    // Save the options data in the state
    const sendMoneyOption: any = [];
    sendMoneyBank.data.map((data: SendMoneyBank) => {
      sendMoneyOption.push({
        label: data.name,
        value: data.id,
      });
    });

    setOptionsSendMoneyBank(sendMoneyOption);
  }, [sendMoneyBank]);

  useEffect(() => {
    // Save the options data in the state
    const merchantOption: any = [];
    merchant.data.map((data: Merchant) => {
      merchantOption.push({
        label: data.name,
        value: data.id,
      });
    });

    setOptionsMerchant(merchantOption);
  }, [merchant]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'12px'}>
        <PageStep
          items={[
            {
              label: 'Account Binding',
              href: '/main/account-binding',
            },
          ]}
        />
        <Flex align={'center'} gap={'12px'}>
          <Link onClick={() => window.history.back()}>
            <Image
              src={'/icons/icon-arrow-down-2.svg'}
              w={'40px'}
              h={'40px'}
              p={'8px'}
              transform={'rotate(90deg)'}
            />
          </Link>
          <Text fontSize={'1.9em'} fontWeight={900}>
            Update Account Binding
          </Text>
        </Flex>
        <Flex
          direction={'column'}
          bg={'#FFF'}
          p={'24px 24px'}
          gap={'24px'}
          borderRadius={12}
        >
          <Flex direction={'column'} bg={'#FFF'} borderRadius={12}>
            <XForm
              gap={'24px'}
              forms={[
                {
                  label: 'Account Name',
                  key: 'account_name',
                  placeholder: 'Type account name',
                  type: 'text',
                  error: errors['account_name'],
                  value: binding_request.account_name,
                  onChange(account_name: string) {
                    setBindingRequest({
                      ...binding_request,
                      account_name,
                    });
                  },
                },
              ]}
            />
          </Flex>
          <Flex direction={'row'} bg={'#FFF'} gap={'12px'} borderRadius={12}>
            <XForm
              gap={'8px'}
              forms={[
                {
                  label: 'Account Number',
                  key: 'account_number',
                  placeholder: 'Type Account Number',
                  type: 'text',
                  error: errors['account_number'],
                  value: binding_request.account_number,
                  onChange(account_number: string) {
                    setBindingRequest({
                      ...binding_request,
                      account_number: isNaN(Number(account_number))
                        ? binding_request.account_number
                        : account_number,
                    });
                  },
                },
              ]}
            />
            <XForm
              gap={'8px'}
              forms={[
                {
                  label: 'Payment Channel',
                  key: 'payment_channel',
                  placeholder: 'Select Channel',
                  type: 'dropdown',
                  error: errors['bank_destination'],
                  disabled: false,
                  // options: optionsSendMoneyBank,
                  options: optionsSendMoneyBank.map((option: any) => ({
                    ...option,
                    label: option.label.toUpperCase(), // Mengubah label menjadi uppercase
                  })),
                  value: binding_request.bank_destination,
                  onChange(bank_destination: any) {
                    setBindingRequest({
                      ...binding_request,
                      bank_destination,
                    });
                  },
                },
              ]}
            />
          </Flex>
          <Text color={'#7A7575'}>Fee Service</Text>
          <Flex direction={'row'} bg={'#FFF'} gap={'12px'} borderRadius={12}>
            <XForm
              gap={'8px'}
              forms={[
                {
                  label: 'Fee (IDR)',
                  key: 'fee',
                  placeholder: 'Fee',
                  type: 'text',
                  error: errors['fee'],
                  value:
                    typeof binding_request?.fee === 'string'
                      ? Number(
                        binding_request.fee.replace(/,/g, ''),
                      ).toLocaleString()
                      : binding_request?.fee?.toLocaleString(),
                  onChange(fee: string) {
                    const parsedFee = parseFloat(fee.replace(/,/g, ''));
                    setBindingRequest({
                      ...binding_request,
                      fee: isNaN(parsedFee) ? 0 : Number(parsedFee),
                    });
                  },
                },
              ]}
            />
            <XForm
              gap={'8px'}
              forms={[
                {
                  label: 'Additional Fee (%)',
                  key: 'additional_fee',
                  placeholder: 'Additional Fee',
                  type: 'text',
                  error: errors['additional_fee'],
                  value: binding_request.additional_fee,
                  onChange(additional_fee: string) {
                    if (additional_fee === '') {
                      setBindingRequest({
                        ...binding_request,
                        additional_fee: 0,
                      });
                      return;
                    }

                    if (Number(additional_fee) > 100) {
                      alert('Maximal is 100%');
                      setBindingRequest({
                        ...binding_request,
                        additional_fee: 0,
                      });
                      return;
                    }

                    setBindingRequest({
                      ...binding_request,
                      additional_fee: isNaN(Number(additional_fee))
                        ? 0
                        : additional_fee,
                    });
                  },
                },
              ]}
            />
          </Flex>
          <Flex direction={'column'} bg={'#FFF'} borderRadius={12}>
            <XForm
              gap={'24px'}
              forms={[
                {
                  label: 'Merchant',
                  key: 'merchant',
                  placeholder: 'Choose merchant',
                  type: 'dropdown',
                  options: optionsMerchant,
                  error: errors['merchant'],
                  value: binding_request.merchant,
                  onChange(merchant: any) {
                    setBindingRequest({
                      ...binding_request,
                      merchant,
                    });
                  },
                },
                {
                  label: 'Binding Status',
                  key: 'status',
                  placeholder: 'Binding Status',
                  type: 'switch',
                  id: 'status',
                  labelSwith: 'Account bank',
                  value: binding_request.status,
                  onChange(status: ConnectionStatus) {
                    setBindingRequest({
                      ...binding_request,
                      status,
                    });
                  },
                },
              ]}
            />
          </Flex>
          <Flex mt={'8px'}>
            <AButton isLoading={loading} onClick={saveAccountBinding}>
              Save
            </AButton>
          </Flex>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
