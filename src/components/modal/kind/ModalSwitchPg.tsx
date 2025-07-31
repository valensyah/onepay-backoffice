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
  Input,
  InputGroup,
  InputLeftElement,
} from '@chakra-ui/react';
import axios from 'axios';
import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { useRouter } from 'next/navigation';
import { SearchIcon } from '@chakra-ui/icons';

interface ModalSwitchPgProps {
  type: 'bulk' | 'single';
  currentPg?: AssignPaymentMethod | null;
  currentPraId?: number; // Add this for single mode
  bulkData?: {
    assign_payment_method: AssignPaymentMethod;
    payment_resource_access_id: number;
  }[];
  merchant?: Merchant;
  isOpen: boolean;
  onClose: () => void;
  onRefresh?: () => void;
  typeTransaction?: 'TRANSACTION' | 'TOPUP' | 'WITHDRAW' | 'TRANSFER'; // Optional, can be used to specify the type of transaction
}

enum SwitchStep {
  SELECT_PG = 'SELECT_PG',
  CONFIRM = 'CONFIRM',
}

interface SwitchPgRequest {
  pg_id: number;
  merchant_id?: number;
  channel_code?: string;
  is_bulk: boolean;
  assign_payment_method_id?: number;
  payment_resource_access_id?: number; // Add this field for single mode
  bulk_data: {
    assign_payment_method_id?: number;
    payment_resource_access_id?: number;
    channel_code?: string;
  }[];
  type?: 'TRANSACTION' | 'TOPUP' | 'WITHDRAW' | 'TRANSFER'; // Optional, can be used to specify the type of transaction
}

interface SwitchhPgResponse {
  message: string;
  data: any; // For single mode: direct object, for bulk mode: { successful: [], failed: [] }
  summary?: { // Only for bulk mode
    total: number;
    successful: number;
    failed: number;
  };
}

export default function ModalSwitchPg({
  type = 'single',
  currentPg,
  currentPraId,
  bulkData,
  merchant,
  isOpen,
  onClose,
  onRefresh,
  typeTransaction
}: ModalSwitchPgProps) {
  const [step, setStep] = React.useState<SwitchStep>(SwitchStep.SELECT_PG);
  const [loadPgOptions, setLoadPgOptions] = React.useState<boolean>(false);
  const [pgOptions, setPgOptions] = React.useState<MasterPG[]>([]);
  const [selectedPg, setSelectedPg] = React.useState<MasterPG | null>(null);
  const [confirmationText, setConfirmationText] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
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
    setSearchQuery('');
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
    let bulk_data: { assign_payment_method_id?: number; payment_resource_access_id?: number; channel_code?: string }[] = [];
    if (type === 'bulk') {
      bulk_data = bulkData!.map((item) => {
        return {
          assign_payment_method_id: item.assign_payment_method.id,
          payment_resource_access_id: item.payment_resource_access_id,
          channel_code: item.assign_payment_method.channel.channel_code,
        };
      });
    } else {
      bulk_data = [
        {
          assign_payment_method_id: currentPg?.id,
          payment_resource_access_id: currentPraId, // Use the PRA ID passed for single mode
          channel_code: currentPg?.channel_code,
        },
      ];
    }

    const request: SwitchPgRequest = {
      pg_id: selectedPg?.id,
      merchant_id: merchant?.id,
      // For single mode, these fields are required at top level
      assign_payment_method_id: type === 'bulk' ? undefined : currentPg?.id,
      channel_code: type === 'bulk' ? undefined : currentPg?.channel_code,
      payment_resource_access_id: type === 'bulk' ? undefined : currentPraId,
      is_bulk: type === 'bulk' ? true : false,
      bulk_data: bulk_data,
      type: typeTransaction
    };

    try {
      const response = await axios.post<SwitchhPgResponse>(
        '/payment-resources-access/switch-pg',
        request
      );

      let message = 'Switching Payment Gateway.';
      
      if (type === 'bulk') {
        // Handle bulk response structure
        if (response.data.data.failed && response.data.data.failed.length > 0) {
          message += '\n' + response.data.data.failed[0].error;
          toast({
            title: 'Failed',
            description: message,
            status: 'error',
            duration: 3000,
            isClosable: true,
            position: 'top',
          });
        } else if (response.data.data.successful && response.data.data.successful.length > 0) {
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
      } else {
        // Handle single response structure
        toast({
          title: 'Success',
          description: response.data.message || 'Payment gateway switched successfully',
          status: 'success',
          duration: 3000,
          isClosable: true,
          position: 'top',
        });
      }
      onClose();
      onRefresh && onRefresh();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message,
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
          {step === SwitchStep.SELECT_PG && (
            <Flex
              direction={'column'}
              p={'12px 16px'}
              borderRadius={'8px'}
              mb={'16px'}
              align={'center'}
              gap={'8px'}
            >
              <InputGroup>
                <InputLeftElement pointerEvents="none" color="gray.300" fontSize="1.2em">
                  <SearchIcon />
                </InputLeftElement>
                <Input 
                  placeholder="Search PG..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </InputGroup>
            </Flex>
          )}
          {step === SwitchStep.SELECT_PG && !loadPgOptions ? (
            <SwitchPgSelectPg
              pgOptions={pgOptions}
              currentPg={currentPg}
              bulkData={bulkData}
              type={type}
              searchQuery={searchQuery}
              onSelect={(pg) => {
                setSelectedPg(pg);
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
  searchQuery,
}: {
  pgOptions: MasterPG[];
  onSelect: (pg: MasterPG) => void;
  currentPg?: AssignPaymentMethod | null;
  bulkData?: {
    assign_payment_method: AssignPaymentMethod;
    payment_resource_access_id: number;
  }[];
  type: 'bulk' | 'single';
  searchQuery?: string;
}) {
  const [selectedPg, setSelectedPg] = useState<MasterPG | null>(null);

  const isCurrentPg = (pg: MasterPG) => {
    if (type === 'bulk' && bulkData && bulkData.length > 0) {
      const result = bulkData.some((item) => item.assign_payment_method.pg.id === pg.id);
      return result;
    }

    // For single mode, only use currentPg
    const result = currentPg?.pg.id === pg.id;
    return result;
  };

  // Filter PG options based on search query
  const filteredPgOptions = pgOptions.filter((pg) => {
    if (!searchQuery) return true;
    
    const query = searchQuery.toLowerCase();
    return (
      pg.name.toLowerCase().includes(query) ||
      pg.pg_code.toLowerCase().includes(query) ||
      pg.status.toLowerCase().includes(query)
    );
  });

  return (
    <Flex direction={'column'} gap={'16px'} maxH={'600px'} overflowY={'auto'}>
      {filteredPgOptions.length === 0 ? (
        <Flex 
          direction={'column'} 
          align={'center'} 
          justify={'center'} 
          py={'40px'}
          gap={'8px'}
        >
          <Text color={'#7E8587'} fontSize={'16px'} fontWeight={'semibold'}>
            No Payment Gateways Found
          </Text>
          <Text color={'#7E8587'} fontSize={'14px'} textAlign={'center'}>
            Try adjusting your search query or check if the payment gateway exists.
          </Text>
        </Flex>
      ) : (
        filteredPgOptions.map((pg, i) => {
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
        })
      )}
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
  bulkData?: {
    assign_payment_method: AssignPaymentMethod;
    payment_resource_access_id: number;
    channel_code?: string;
  }[] | null;
  onFillConfirmationText: (text: string) => void;
  type: 'bulk' | 'single';
}) {
  return (
    <Flex direction={'column'} gap={'16px'}>
      <Card marginTop={'20px'} marginBottom={'20px'}>
        <CardBody>
          <Flex width={'full'} direction={'row'} justify={'space-between'} alignItems={'center'}>
            <Text
              color={'#555770'}
              fontWeight={'semibold'}
              fontSize={'17px'}
              textAlign={'center'}
              flex={1}
            >
              {type === 'bulk' && bulkData && bulkData.length > 0
                ? `${bulkData.length} Payment Methods`
                : currentPg?.pg.name}
            </Text>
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
