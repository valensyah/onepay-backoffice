import { Flex, Portal, Text, useDisclosure, useToast } from '@chakra-ui/react';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import { XForm } from '../../form/XForm';
import { TopupAvailableBank } from 'data-design/src/entity/TopupAvailableBank.entity';
import { ModalChoosePaymentMethod } from '@/components/finance/modal-choose-payment-method';
import { useEffect, useState } from 'react';
import axios from 'axios';

interface FormBankAccountProps {
  merchant?: Merchant;
  topup_bank?: TopupAvailableBank;
}

export function FormBankAccount(props: FormBankAccountProps) {
  const modalPaymentMethod = useDisclosure();
  const [bankCode, setBankCode] = useState<string>('');
  const [topupBank, setTopupBank] = useState<any>([]);
  const toast = useToast();

  const generateDedicatedVA = async () => {
    try {
      console.log('bankCode', bankCode);
      await axios.post('/finance/create-dedicated-va', {
        channel_code: bankCode,
        merchant_id: props.merchant?.id,
      });
      toast({
        title: 'Success',
        description: 'Virtual Account created successfully',
        position: 'top',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
      modalPaymentMethod.onClose();
      availableBalance();
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.response.data.toString(),
        position: 'top',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  const availableBalance = async () => {
    try {
      const response = await axios.get('/finance/merchant-balance-transfer', {
        params: {
          merchant_id: props.merchant?.id,
        },
      });
      setTopupBank(response.data);
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.response.data.toString(),
        position: 'top',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  const updateDedicatedVA = async () => {
    try {
      await axios.put('/finance/update-dedicated-va', {
        channel_code: bankCode,
        merchant_id: props.merchant?.id,
        merchant_topup_id: topupBank.id,
      });
      toast({
        title: 'Success',
        description: 'Virtual Account updated successfully',
        status: 'success',
        position: 'top',
        duration: 5000,
        isClosable: true,
      });
      modalPaymentMethod.onClose();
      availableBalance();
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.response.data.toString(),
        position: 'top',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  useEffect(() => {
    availableBalance();
  }, []);

  return (
    <Flex p={'8px 24px'} direction={'column'} gap={'6px'}>
      <Text fontWeight={600}>Bank Account</Text>
      <XForm
        type={'spec1'}
        gap={0}
        forms={[
          {
            label: 'Bank',
            key: '',
            prefix: ':',
            type: 'constant',
            placeholder: 'Bank',
            value: `${props.merchant?.list_bank_account[0]?.bank_name} - ${props.merchant?.list_bank_account[0]?.bank_branch}`,
          },
          {
            label: 'Account Number',
            key: '',
            prefix: ':',
            type: 'constant',
            placeholder: 'Account Number',
            value: props.merchant?.list_bank_account[0]?.bank_account_number,
          },
          {
            label: 'Account Name',
            key: '',
            prefix: ':',
            type: 'constant',
            placeholder: 'Account Name',
            value: props.merchant?.list_bank_account[0]?.bank_account_name,
          },
        ]}
      />
      <Text fontWeight={600}>Dedicated Virtual Account</Text>
      <Portal>
        <ModalChoosePaymentMethod
          modal={modalPaymentMethod}
          generateVA={topupBank ? updateDedicatedVA : generateDedicatedVA}
          changeBank={setBankCode}
          merchant_id={props.merchant?.id}
          channel_code={topupBank?.assign_payment_method?.channel?.channel_code}
        />
      </Portal>

      <Flex direction={'column'} width={'auto'}>
        {topupBank ? (
          <XForm
            type="spec1"
            gap={0}
            w="auto"
            forms={[
              {
                label: 'Bank',
                key: '',
                prefix: ':',
                type: 'constant',
                placeholder: 'Bank',
                value:
                  topupBank.assign_payment_method?.channel?.name ?? 'No Bank',
              },
              {
                label: 'Virtual Account',
                key: '',
                prefix: ':',
                type: 'constant',
                placeholder: 'Virtual Account',
                value: topupBank.virtual_account,
              },
              {
                label: 'Update Dedicate VA',
                key: '',
                prefix: ':',
                type: 'button',
                placeholder: 'Update Dedicate VA',
                value: 'Update Dedicate VA',
                onClick: () => {
                  modalPaymentMethod.onOpen();
                },
              },
            ]}
          />
        ) : props?.merchant?.status === 'VERIFIED' ? (
          <XForm
            type="spec1"
            gap={0}
            w="auto"
            forms={[
              {
                label: 'Bank',
                key: '',
                prefix: ':',
                type: 'button',
                placeholder: 'Bank',
                value: 'Generate Virtual Account',
                onClick: () => {
                  modalPaymentMethod.onOpen();
                },
              },
            ]}
          />
        ) : (
          <XForm
            type="spec1"
            gap={0}
            w="auto"
            forms={[
              {
                label: 'Error',
                key: '',
                prefix: ':',
                type: 'constant',
                placeholder: 'Error',
                value: 'This feature is disabled until your account is verified.',
              },
            ]}
          />
        )}
      </Flex>
    </Flex>
  );
}
