import React, { useCallback, useEffect, useState } from 'react';
import { AssignPaymentMethod } from 'data-design/src/entity/AssignPaymentMethod.entity';
import { MasterPG } from 'data-design/src/entity/MasterPG.entity';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
  ModalOverlay,
  Flex,
  Text,
  Card,
  Badge,
  CardBody,
  ModalFooter,
  Divider,
  useToast,
} from '@chakra-ui/react';
import axios from 'axios';
import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { useRouter } from 'next/navigation';

interface ModalSwitchPgProps {
  type: 'bulk' | 'single';
  currentPg?: AssignPaymentMethod | null;
  bulkData?: AssignPaymentMethod[];
  merchant?: Merchant;
  isOpen: boolean;
  onClose: () => void;
  onRefresh?: () => void;
}

enum SwitchStep {
  SELECT_PG = 'SELECT_PG',
  CONFIRM = 'CONFIRM',
}

interface SwitchPgRequest {
  pg_id: number;
  merchant_id?: number;
  is_bulk: boolean;
  assign_payment_method_id?: number;
  bulk_data: {
    assign_payment_method_id?: number;
  }[];
}

interface SwitchhPgResponse {
  message: string;
  data: any;
}

export default function ModalSwitchPg({
  type = 'single',
  currentPg,
  bulkData,
  merchant,
  isOpen,
  onClose,
  onRefresh,
}: ModalSwitchPgProps) {
  const [step, setStep] = React.useState<SwitchStep>(SwitchStep.SELECT_PG);
  const [loadPgOptions, setLoadPgOptions] = React.useState<boolean>(false);
  const [pgOptions, setPgOptions] = React.useState<MasterPG[]>([]);
  const [selectedPg, setSelectedPg] = React.useState<MasterPG | null>(null);
  const [confirmationText, setConfirmationText] = useState<string>('');
  const router = useRouter();
  const toast = useToast();

  const getListPG = useCallback(() => {
    setLoadPgOptions(true);
    if (step === SwitchStep.SELECT_PG) {
      axios
        .get<MasterPG[]>('/master-pg')
        .then((res) => {
          setPgOptions(res.data);
        })
        .finally(() => {
          setLoadPgOptions(false);
        });
    }
  }, [step]);

  useEffect(() => {
    getListPG();
  }, [getListPG]);

  // Reset modal state when it opens/closes
  useEffect(() => {
    if (isOpen) {
      resetState();
    }
  }, [isOpen, type]); // Added type dependency

  const handleSwitch = () => {
    if (step === SwitchStep.SELECT_PG) {
      setStep(SwitchStep.CONFIRM);
    }
  };

  const resetState = () => {
    setStep(SwitchStep.SELECT_PG);
    setSelectedPg(null);
    setConfirmationText('');
  };

  const handleConfirm = async () => {
    if (!selectedPg) {
      toast({
        title: 'Error',
        description: 'Please select a payment gateway',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      setStep(SwitchStep.SELECT_PG);
      return;
    }
    if (confirmationText !== selectedPg?.name.toUpperCase()) {
      toast({
        title: 'Error',
        description: 'Payment gateway name does not match',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      setStep(SwitchStep.SELECT_PG);
      return;
    }
    let bulk_data: { assign_payment_method_id?: number }[] = [];
    if (type === 'bulk') {
      bulk_data = bulkData!.map((item) => {
        return {
          assign_payment_method_id: item.id,
        };
      });
    } else {
      bulk_data = [
        {
          assign_payment_method_id: currentPg?.id,
        },
      ];
    }

    const request: SwitchPgRequest = {
      pg_id: selectedPg?.id,
      merchant_id: merchant?.id,
      assign_payment_method_id: type === 'bulk' ? undefined : currentPg?.id,
      is_bulk: type === 'bulk' ? true : false,
      bulk_data: bulk_data,
    };

    try {
      const response = await axios.post<SwitchhPgResponse>(
        '/payment-resources-access/switch-pg',
        request
      );

      let message = 'Switching Payment Gateway.';
      if (response.data.data.failed.length > 0) {
        message += '\n' + response.data.data.failed[0].error;
        toast({
          title: 'Failed',
          description: message,
          status: 'error',
          duration: 3000,
          isClosable: true,
          position: 'top',
        });
      } else if (response.data.data.successful.length > 0) {
        message += `\n${response.data.data.successful.length} payment methods updated successfully`;
        toast({
          title: 'Success',
          description: message,
          status: 'success',
          duration: 3000,
          isClosable: true,
          position: 'top',
        });
      }
      onClose();
      onRefresh && onRefresh();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to switch payment gateway',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top',
      });
    } finally {
      resetState();
    }
  };

  const isButtonDisabled = () => {
    switch (step) {
      case SwitchStep.SELECT_PG:
        return !selectedPg;
      case SwitchStep.CONFIRM:
        return confirmationText !== selectedPg?.name.toUpperCase();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size={'xl'}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader pl={'40px'} pt={'20px'}>
          <Text fontWeight={'extrabold'} fontSize={'20px'}>
            Switching PG {type === 'bulk' && 'Bulk'}
          </Text>
          {step === SwitchStep.SELECT_PG && (
            <Text fontWeight={'light'} color={'#7E8587'} fontSize={'16px'}>
              You are allowed to switch to another payment gateway
            </Text>
          )}
        </ModalHeader>
        <Divider></Divider>
        <ModalBody>
          {step === SwitchStep.SELECT_PG && !selectedPg && (
            <Flex
              bg={'rgba(35, 148, 229, 0.1)'}
              p={'12px 16px'}
              borderRadius={'8px'}
              mb={'16px'}
              align={'center'}
              gap={'8px'}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M8 0C3.6 0 0 3.6 0 8s3.6 8 8 8 8-3.6 8-8-3.6-8-8-8zm0 12c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1-.4 1-1 1zm1-3H7V4h2v5z"
                  fill="#2394E5"
                />
              </svg>
              <Text color={'#2394E5'} fontSize={'14px'} fontWeight={'medium'}>
                Let's continue! Please select a PG to proceed
              </Text>
            </Flex>
          )}
          {step === SwitchStep.SELECT_PG && !loadPgOptions ? (
            <SwitchPgSelectPg
              pgOptions={pgOptions}
              currentPg={currentPg}
              bulkData={bulkData}
              type={type}
              onSelect={(pg) => {
                setSelectedPg(pg);
                console.log(pg, currentPg)
              }}
            />
          ) : (
            <SwitchPgConfirm
              currentPg={currentPg}
              selectedPg={selectedPg}
              bulkData={bulkData}
              type={type}
              onFillConfirmationText={(text) => {
                setConfirmationText(text);
              }}
            />
          )}
        </ModalBody>
        <ModalFooter w={'full'} py={'40px'}>
          <Flex gap={'16px'} w={'full'}>
            <AButton
              color={'#7E8587'}
              bg={'white'}
              border={'1px'}
              borderColor={'#7E8587'}
              fontWeight={'bold'}
              width={'full'}
              onClick={() => {
                onClose();
                resetState();
              }}
            >
              Cancel
            </AButton>
            <AButton
              width={'full'}
              border={'1px'}
              disabled={isButtonDisabled()}
              isDisabled={isButtonDisabled()}
              onClick={() => {
                if (step === SwitchStep.SELECT_PG) {
                  handleSwitch();
                } else {
                  handleConfirm();
                }
              }}
            >
              {step === SwitchStep.SELECT_PG ? 'Switch' : 'Confirm'}
            </AButton>
          </Flex>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

function SwitchPgSelectPg({
  pgOptions,
  onSelect,
  currentPg,
  bulkData,
  type,
}: {
  pgOptions: MasterPG[];
  onSelect: (pg: MasterPG) => void;
  currentPg?: AssignPaymentMethod | null;
  bulkData?: AssignPaymentMethod[];
  type: 'bulk' | 'single';
}) {
  const [selectedPg, setSelectedPg] = useState<MasterPG | null>(null);

  const isCurrentPg = (pg: MasterPG) => {
    if (type === 'bulk' && bulkData && bulkData.length > 0) {
      const result = bulkData.some((item) => item.pg.id === pg.id);
      return result;
    }

    // For single mode, only use currentPg
    const result = currentPg?.pg.id === pg.id;
    return result;
  };

  return (
    <Flex direction={'column'} gap={'16px'} maxH={'600px'} overflowY={'auto'}>
      {pgOptions.map((pg, i) => {
        const isDisabled = isCurrentPg(pg);
        return (
          <Card
            key={pg.id}
            padding={'0px'}
            cursor={isDisabled ? 'not-allowed' : 'pointer'}
            border={selectedPg?.id === pg.id ? '1px' : 'none'}
            color={selectedPg?.id === pg.id ? '#2394E5' : 'initial'}
            opacity={isDisabled ? 0.5 : 1}
            position={'relative'}
            onClick={() => {
              if (!isDisabled) {
                setSelectedPg(pg);
                onSelect(pg);
              }
            }}
          >
            <CardBody padding={'16px'} border={'1px'} borderColor={'#E5E5E5'} borderRadius={'8px'}>
              <Flex direction={'row'} justify={'space-between'} alignItems={'center'}>
                <Flex direction={'column'}>
                  <Flex align={'center'} gap={'8px'}>
                    <Text fontWeight={'semibold'} fontSize={'17px'} mb={'4px'}>
                      {pg.name}
                    </Text>
                    {isDisabled && (
                      <Badge
                        bg={'rgba(126, 133, 135, 0.1)'}
                        color={'#7E8587'}
                        height={'fit-content'}
                        fontSize={'10px'}
                      >
                        Current PG
                      </Badge>
                    )}
                  </Flex>
                  <Text fontWeight={'light'} color={'#555770'} fontSize={'12px'}>
                    {pg.pg_code}
                  </Text>
                </Flex>

                <Badge bg={'#15C59314'} color={'#15C593'} height={'fit-content'}>
                  {pg.status}
                </Badge>
              </Flex>
            </CardBody>
          </Card>
        );
      })}
    </Flex>
  );
}

function SwitchPgConfirm({
  currentPg,
  selectedPg,
  bulkData,
  onFillConfirmationText,
  type,
}: {
  currentPg?: AssignPaymentMethod | null;
  selectedPg?: MasterPG | null;
  bulkData?: AssignPaymentMethod[] | null;
  onFillConfirmationText: (text: string) => void;
  type: 'bulk' | 'single';
}) {
  const listPgName = () => {
    const names = bulkData?.map((item: any) => item.pg.name);
    const removeDuplicate = [ ...new Set(names) ];
    return removeDuplicate
  }
  return (
    <Flex direction={'column'} gap={'16px'}>
      <Card marginTop={'20px'} marginBottom={'20px'}>
        <CardBody>
          <Flex width={'full'} direction={'row'} justify={'space-between'} alignItems={'center'}>
            {
              type === "bulk" && bulkData && bulkData.length > 0 ? <Flex direction={'column'} gap={1} alignItems={"start"}>
                {
                  listPgName().map((item: string, key: number) => {
                    if (key <= 2) {
                      return <Text
                      key={key}
                      color={'#555770'}
                      fontWeight={'semibold'}
                      fontSize={'17px'}
                      textAlign={'center'}
                      flex={1}
                    >
                      { item }
                    </Text>
                    }
                  })
                }
                {
                  listPgName().length > 3 && <Text
                    color={'#555770'}
                    fontWeight={'semibold'}
                    fontSize={'17px'}
                    textAlign={'center'}
                    flex={1}
                  >
                    Etc ....
                  </Text>
                }
              </Flex> : <Text
                color={'#555770'}
                fontWeight={'semibold'}
                fontSize={'17px'}
                textAlign={'center'}
                flex={1}
              >
                {currentPg?.pg.name}
              </Text>
            }
            
            <Text
              fontWeight={'light'}
              color={'#555770'}
              fontSize={'12px'}
              textAlign={'center'}
              flex={1}
            >
              Switch to
            </Text>
            <Text
              color={'#555770'}
              fontWeight={'semibold'}
              fontSize={'17px'}
              textAlign={'center'}
              flex={1}
            >
              {selectedPg?.name.toUpperCase()}
            </Text>
          </Flex>
        </CardBody>
      </Card>
      <Flex direction={'column'} gap={'4px'}>
        <XForm
          forms={[
            {
              label: `To confirm, Type "${selectedPg?.name.toUpperCase()}" in the box below`,
              placeholder: `Type "${selectedPg?.name.toUpperCase()}" ...`,
              key: 'confirmation-text',
              type: 'text',
              isRequired: true,
              onChange: (e) => {
                onFillConfirmationText(e);
              },
            },
          ]}
        />
        <Flex direction={'row'} gap={'4px'} mt={'4px'}>
          <svg
            style={{ marginTop: '2px' }}
            width="16"
            height="13"
            viewBox="0 0 16 13"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M2.35259 12.75H13.6476C14.8026 12.75 15.5226 11.4975 14.9451 10.5L9.29759 0.742498C8.72009 -0.255002 7.28009 -0.255002 6.70259 0.742498L1.05509 10.5C0.477591 11.4975 1.19759 12.75 2.35259 12.75ZM8.00009 7.5C7.58759 7.5 7.25009 7.1625 7.25009 6.75V5.25C7.25009 4.8375 7.58759 4.5 8.00009 4.5C8.41259 4.5 8.75009 4.8375 8.75009 5.25V6.75C8.75009 7.1625 8.41259 7.5 8.00009 7.5ZM8.75009 10.5H7.25009V9H8.75009V10.5Z"
              fill="#FF6933"
              fillOpacity="0.7"
            />
          </svg>
          <Text color={'#FF6933B2'} fontSize={'12px'}>
            switching to this PG will affect the transactions merchant
          </Text>
        </Flex>
      </Flex>
    </Flex>
  );
}
