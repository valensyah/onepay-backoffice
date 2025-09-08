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
import { set } from 'lodash';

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
  is_bulk: boolean;
  type?: 'TRANSACTION' | 'TOPUP' | 'WITHDRAW' | 'TRANSFER';

  // Fields for single operations (required when is_bulk = false)
  assign_payment_method_id?: number;
  channel_code?: string;
  payment_resource_access_id?: number;

  // Fields for bulk operations (required when is_bulk = true)
  bulk_data?: {
    assign_payment_method_id?: number;
    payment_resource_access_id?: number;
    channel_code?: string;
  }[];
}

interface SwitchhPgResponse {
  message: string;
  data: any; // For single mode: direct object, for bulk mode: { successful: [], failed: [] }
  summary?: {
    // Only for bulk mode
    total: number;
    successful: number;
    failed: number;
  };
}

interface BulkOperationResult {
  successful: Array<{
    assign_payment_method_id: number;
    old_pg_id: number;
    new_pg_id: number;
    updated_at: string;
    data: any;
  }>;
  failed: Array<{
    assign_payment_method_id: number;
    error: string;
  }>;
}

interface BulkSwitchPgResponse {
  message: string;
  summary: {
    total: number;
    successful: number;
    failed: number;
  };
  data: BulkOperationResult;
}

interface SingleSwitchPgResponse {
  message: string;
  data: any;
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
  typeTransaction,
}: ModalSwitchPgProps) {
  const [step, setStep] = React.useState<SwitchStep>(SwitchStep.SELECT_PG);
  const [loadPgOptions, setLoadPgOptions] = React.useState<boolean>(false);
  const [pgOptions, setPgOptions] = React.useState<MasterPG[]>([]);
  const [selectedPg, setSelectedPg] = React.useState<MasterPG | null>(null);
  const [confirmationText, setConfirmationText] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();
  const toast = useToast();

  const getListPG = useCallback(() => {
    setLoadPgOptions(true);
    if (step === SwitchStep.SELECT_PG) {
      axios
        .get('/master-pg/filter')
        .then((res) => {
          setPgOptions(res.data.data);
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
    // Prepare request data based on operation type
    let request: SwitchPgRequest;

    if (type === 'bulk') {
      // Bulk operation - include bulk_data, exclude single operation fields
      const bulk_data = bulkData!.map((item) => ({
        assign_payment_method_id: item.assign_payment_method.id,
        payment_resource_access_id: item.payment_resource_access_id,
        channel_code: item.assign_payment_method.channel.channel_code,
      }));

      request = {
        pg_id: selectedPg?.id,
        merchant_id: merchant?.id,
        is_bulk: true,
        bulk_data: bulk_data,
        type: typeTransaction,
      };
    } else {
      // Single operation - include single operation fields, exclude bulk_data
      request = {
        pg_id: selectedPg?.id,
        merchant_id: merchant?.id,
        assign_payment_method_id: currentPg?.id,
        channel_code: currentPg?.channel_code,
        payment_resource_access_id: currentPraId,
        is_bulk: false,
        type: typeTransaction,
      };
    }

    try {
      setLoading(true);
      const response = await axios.post<BulkSwitchPgResponse | SingleSwitchPgResponse>(
        '/payment-resources-access/switch-pg',
        request
      );

      // Dynamic success/error handling based on operation type and response
      handleResponse(response, type);

      onClose();
      onRefresh && onRefresh();
    } catch (error: any) {
      setLoading(false);
      // Dynamic error handling for both bulk and single operations
      handleError(error, type);
    } finally {
      setLoading(false);
      resetState();
    }
  };

  // Dynamic response handler for success cases
  const handleResponse = (response: any, operationType: 'bulk' | 'single') => {
    if (operationType === 'bulk') {
      const { data, summary } = response.data;
      const { successful = [], failed = [] } = data || {};
      const { total = 0 } = summary || {};

      if (failed.length === 0) {
        // All successful
        toast({
          title: 'Success',
          description: `All ${successful.length} payment methods switched successfully to ${selectedPg?.name}`,
          status: 'success',
          duration: 4000,
          isClosable: true,
          position: 'top',
        });
      } else if (successful.length === 0) {
        // All failed
        const errorMessages = failed
          .slice(0, 3)
          .map((f: any) => f.error)
          .join('\n• ');
        const moreErrors = failed.length > 3 ? `\n• ...and ${failed.length - 3} more errors` : '';

        toast({
          title: 'All Operations Failed',
          description: `Failed to switch ${failed.length} payment methods:\n• ${errorMessages}${moreErrors}`,
          status: 'error',
          duration: 6000,
          isClosable: true,
          position: 'top',
        });
      } else {
        // Partial success
        const errorMessages = failed
          .slice(0, 2)
          .map((f: any) => f.error)
          .join('\n• ');
        const moreErrors = failed.length > 2 ? `\n• ...and ${failed.length - 2} more errors` : '';

        toast({
          title: 'Partial Success',
          description: `${successful.length} succeeded, ${failed.length} failed:\n• ${errorMessages}${moreErrors}`,
          status: 'warning',
          duration: 6000,
          isClosable: true,
          position: 'top',
        });
      }
    } else {
      // Single operation success
      toast({
        title: 'Success',
        description:
          response.data.message || `Payment gateway switched successfully to ${selectedPg?.name}`,
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top',
      });
    }
  };

  // Dynamic error handler for catch block
  const handleError = (error: any, operationType: 'bulk' | 'single') => {
    const errorResponse = error.response?.data;
    let title = 'Error';
    let description = 'An unexpected error occurred';

    if (errorResponse) {
      // Handle different error response formats
      if (typeof errorResponse === 'string') {
        // Simple string error (like validation errors)
        description = errorResponse;
      } else if (errorResponse.message) {
        // Structured error with message
        description = errorResponse.message;
      } else if (errorResponse.data && operationType === 'bulk') {
        // Bulk operation with structured error data
        const { failed = [] } = errorResponse.data || {};
        if (failed.length > 0) {
          const errorMessages = failed
            .slice(0, 2)
            .map((f: any) => f.error)
            .join('\n• ');
          const moreErrors = failed.length > 2 ? `\n• ...and ${failed.length - 2} more errors` : '';
          description = `Bulk operation failed:\n• ${errorMessages}${moreErrors}`;
        }
      }
    } else if (error.message) {
      // Network or other errors
      description = error.message;
    }

    // Set appropriate title based on operation type
    if (operationType === 'bulk') {
      title = 'Bulk Operation Failed';
    } else {
      title = 'Switch PG Failed';
    }

    toast({
      title,
      description,
      status: 'error',
      duration: 5000,
      isClosable: true,
      position: 'top',
    });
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
              py={'16px'}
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
                console.log(pg, currentPg);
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
              disabled={isButtonDisabled() || loading}
              isDisabled={isButtonDisabled() || loading}
              onClick={() => {
                if (step === SwitchStep.SELECT_PG) {
                  handleSwitch();
                } else {
                  handleConfirm();
                }
                loading && setLoading(true);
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
        <Flex direction={'column'} align={'center'} justify={'center'} py={'40px'} gap={'8px'}>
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
              <CardBody
                padding={'16px'}
                border={'1px'}
                borderColor={'#E5E5E5'}
                borderRadius={'8px'}
              >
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
  bulkData?:
    | {
        assign_payment_method: AssignPaymentMethod;
        payment_resource_access_id: number;
        channel_code?: string;
      }[]
    | null;
  onFillConfirmationText: (text: string) => void;
  type: 'bulk' | 'single';
}) {
  const listPgName = () => {
    const names = bulkData?.map((item: any) => item.pg.name);
    const removeDuplicate = [...new Set(names)];
    return removeDuplicate;
  };
  return (
    <Flex direction={'column'} gap={'16px'}>
      <Card marginTop={'20px'} marginBottom={'20px'}>
        <CardBody>
          <Flex width={'full'} direction={'row'} justify={'space-between'} alignItems={'center'}>
            {type === 'bulk' && bulkData && bulkData.length > 0 ? (
              <Flex direction={'column'} gap={1} alignItems={'start'}>
                {listPgName().map((item: string, key: number) => {
                  if (key <= 2) {
                    return (
                      <Text
                        key={key}
                        color={'#555770'}
                        fontWeight={'semibold'}
                        fontSize={'17px'}
                        textAlign={'center'}
                        flex={1}
                      >
                        {item}
                      </Text>
                    );
                  }
                })}
                {listPgName().length > 3 && (
                  <Text
                    color={'#555770'}
                    fontWeight={'semibold'}
                    fontSize={'17px'}
                    textAlign={'center'}
                    flex={1}
                  >
                    Etc ....
                  </Text>
                )}
              </Flex>
            ) : (
              <Text
                color={'#555770'}
                fontWeight={'semibold'}
                fontSize={'17px'}
                textAlign={'center'}
                flex={1}
              >
                {currentPg?.pg.name}
              </Text>
            )}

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
