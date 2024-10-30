import { IPagination, defaultErrorToastProps } from '@/util';
import {
  Flex,
  Modal,
  ModalContent,
  ModalOverlay,
  UseDisclosureProps,
  Text,
  ModalCloseButton,
  ModalBody,
  RadioGroup,
  Stack,
  Radio,
  Image,
  Button,
  useToast,
} from '@chakra-ui/react';
import axios from 'axios';
import { PaymentResourceTopUp } from 'data-design/src/entity/PaymentResourceTopUp.entity';
import { useEffect, useMemo, useState } from 'react';

export function ModalChoosePaymentMethod(props: any) {
  const toast = useToast();
  const [loading_top_up, setLoadingTopUp] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const [available_bank, setAvailableBank] = useState<
    IPagination<PaymentResourceTopUp>
  >({
    total: 0,
    data: [],
  });

  async function getTopupAvailableBank() {
    setLoading(true);

    try {
      setAvailableBank(
        (
          await axios.get('/finance/topup-list-bank', {
            params: {
              merchant_id: props.merchant_id,
            },
          })
        ).data,
      );
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getTopupAvailableBank();
  }, []);

  return (
    <Modal
      size={'lg'}
      isOpen={props.modal.isOpen}
      onClose={props.modal.onClose}
      isCentered
      scrollBehavior={'inside'}
    >
      <ModalOverlay />
      <ModalContent>
        <Flex py={6} mx={8} direction={'column'}>
          <Text my={'auto'} fontWeight={800} fontSize={'24px'}>
            Select Payment Channel
          </Text>
          <Text fontSize={'sm'} fontWeight={500} textColor={'#000000'}>
            Please choose your preferred payment channel to create your virtual
            account. The Payment Channel cannot be changed later.
          </Text>
        </Flex>
        <ModalCloseButton />
        <ModalBody pb={10}>
          <RadioGroup mx={3} onChange={(e) => props.changeBank(e)}>
            <Stack spacing={8} direction="column">
              {available_bank.data.map((bank: PaymentResourceTopUp, index) => {
                return (
                  <Radio
                    key={index}
                    colorScheme="red"
                    value={String(
                      bank.assign_payment_method.channel.channel_code,
                    )}
                    isDisabled={
                      props.channel_code ===
                      String(bank.assign_payment_method.channel.channel_code)
                    }
                  >
                    <Flex direction={'row'} mx={2}>
                      <Image
                        src={`/logos/${bank.assign_payment_method.channel.photo_file_name}`}
                        width={'62px'}
                        mx={4}
                      />
                      <Text fontSize={'17px'} fontWeight={600}>
                        {bank.assign_payment_method.channel.name?.toUpperCase()}
                      </Text>
                    </Flex>
                  </Radio>
                );
              })}
            </Stack>
          </RadioGroup>
        </ModalBody>

        <Flex mx={8} my={4} justifyContent={'space-between'}>
          <Button
            onClick={props.modal.onClose}
            bgColor={'white'}
            color={'#E70000'}
            border={'solid 1px #E70000'}
          >
            Cancel
          </Button>
          <Button
            _hover={{
              bg: '#AA0000',
            }}
            isLoading={loading_top_up}
            color={'white'}
            bgColor={'#E70000'}
            onClick={() => {
              setLoadingTopUp(true);
              props.generateVA();
              window.setTimeout(() => {
                setLoadingTopUp(false);
              }, 1500);
            }}
          >
            Generate
          </Button>
        </Flex>
      </ModalContent>
    </Modal>
  );
}
