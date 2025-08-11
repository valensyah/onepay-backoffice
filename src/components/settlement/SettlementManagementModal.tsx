import React, { useState, useEffect } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  VStack,
  HStack,
  Text,
  Alert,
  AlertIcon,
  AlertDescription,
  Badge,
  Divider,
  Box,
  Flex,
  Input,
  FormControl,
  FormLabel,
  Textarea,
  useToast,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
  Spinner,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Code,
} from '@chakra-ui/react';
import { AButton } from '@/components/button/AButton';
import axios from 'axios';
import moment from 'moment';
import { defaultErrorToastProps } from '@/util';

interface SettlementData {
  id: number;
  pgCode: string;
  pgName: string;
  fileName: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  processingDurationMinutes: number;
  totalRecords: number;
  processedRecords: number;
  failedRecords: number;
  progressPercentage: number;
  hasActiveProcessor: boolean;
  issueType?: string;
  severity?: string;
  recommendations?: string[];
  adminName: string;
}

interface StuckSettlementsResponse {
  success: boolean;
  data: {
    summary: {
      totalStuck: number;
      totalWarning: number;
      totalActive: number;
      checkTime: string;
      thresholds: {
        stuckMinutes: number;
        warningMinutes: number;
      };
    };
    alerts: Array<{
      level: string;
      message: string;
      count: number;
    }>;
    stuckSettlements: SettlementData[];
    warningSettlements: SettlementData[];
    recommendations: {
      immediate: string[];
      monitoring: string[];
    };
  };
}

interface SettlementManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRefresh?: () => void;
  currentSettlement?: {
    id: number;
    pgName: string;
    fileName?: string;
    adminName?: string;
  } | null;
  focusAction?: 'cancel' | 'stuck' | 'view'; // Action to focus when modal opens
}

export function SettlementManagementModal({
  isOpen,
  onClose,
  onRefresh,
  currentSettlement,
  focusAction = 'view',
}: SettlementManagementModalProps) {
  const [loading, setLoading] = useState(false);
  const [stuckData, setStuckData] = useState<StuckSettlementsResponse | null>(null);
  const [selectedSettlement, setSelectedSettlement] = useState<SettlementData | null>(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [pgNameConfirmation, setPgNameConfirmation] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const toast = useToast();

  const fetchStuckSettlements = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/generate-settlement/stuck');
      
      if (response.data.code === 'SUCCESS') {
        // The API response is wrapped, so we need to extract the actual data
        const actualData = response.data.data;
        console.log('Raw API response:', response.data);
        console.log('Actual data:', actualData);
        
        // Handle both possible response structures
        if (actualData && typeof actualData === 'object') {
          // If it's the settlement service response wrapped by backoffice-backend
          if (actualData.data && actualData.success) {
            console.log('Using wrapped response structure');
            setStuckData({
              success: true,
              data: actualData.data
            });
          } else {
            // Direct response from settlement service
            console.log('Using direct response structure');
            setStuckData({
              success: true,
              data: actualData
            });
          }
        } else {
          throw new Error('Invalid response structure');
        }
      } else {
        throw new Error(response.data.message || 'Failed to fetch stuck settlements');
      }
    } catch (error: any) {
      console.error('Error fetching stuck settlements:', error);
      console.error('Response data:', error.response?.data);
      toast({
        title: 'Error',
        description: error.response?.data?.message || error.message || 'Failed to fetch stuck settlements',
        ...defaultErrorToastProps,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSettlement = async () => {
    if (!selectedSettlement) return;
    
    // Validate PG name confirmation
    if (pgNameConfirmation !== selectedSettlement.pgName) {
      toast({
        title: 'Confirmation Error',
        description: `Please type "${selectedSettlement.pgName}" to confirm cancellation`,
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (!cancelReason.trim()) {
      toast({
        title: 'Reason Required',
        description: 'Please provide a reason for cancelling this settlement',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    // Determine the correct pgCode to use
    let pgCodeForCancel = selectedSettlement.pgCode;
    
    // If pgCode is empty or undefined, we need to derive it from pgName
    if (!pgCodeForCancel) {
      // Map common PG names to their codes
      const pgNameToCodeMap: Record<string, string> = {
        'Paylabs Production': 'PAYLABS',
        'Paylabs Staging': 'PAYLABS',
        'Paylabs': 'PAYLABS',
        'Jatelindo Production': 'JATELINDO', 
        'Jatelindo Staging': 'JATELINDO',
        'Jatelindo': 'JATELINDO',
        // Add more mappings as needed
      };
      
      pgCodeForCancel = pgNameToCodeMap[selectedSettlement.pgName] || selectedSettlement.pgName.toUpperCase();
      
      console.warn(`pgCode was empty, derived '${pgCodeForCancel}' from pgName '${selectedSettlement.pgName}'`);
    }

    try {
      setCancelling(true);
      const cancelUrl = `/generate-settlement/cancel/${pgCodeForCancel}/${selectedSettlement.id}`;
      
      console.log('Cancel settlement request:', {
        url: cancelUrl,
        pgCode: pgCodeForCancel,
        settlementId: selectedSettlement.id,
        pgName: selectedSettlement.pgName,
        reason: cancelReason.trim()
      });
      
      const response = await axios.post(cancelUrl, {
        reason: cancelReason.trim(),
      });

      if (response.data.code === 'SUCCESS') {
        toast({
          title: 'Settlement Cancelled',
          description: `Settlement for ${selectedSettlement.pgName} has been successfully cancelled`,
          status: 'success',
          duration: 5000,
          isClosable: true,
          position: 'top',
        });

        // Reset state and refresh data
        setShowCancelConfirm(false);
        setSelectedSettlement(null);
        setCancelReason('');
        setPgNameConfirmation('');
        await fetchStuckSettlements();
        onRefresh?.();
        
        // Close the entire modal after successful cancellation
        onClose();
      } else {
        throw new Error(response.data.message || 'Failed to cancel settlement');
      }
    } catch (error: any) {
      console.error('Cancel settlement error:', error);
      console.error('Error details:', {
        url: `/generate-settlement/cancel/${pgCodeForCancel}/${selectedSettlement.id}`,
        pgCode: pgCodeForCancel,
        settlementId: selectedSettlement.id,
        pgName: selectedSettlement.pgName,
        responseData: error.response?.data
      });
      
      toast({
        title: 'Cancellation Failed',
        description: error.response?.data?.message || error.message || 'Failed to cancel settlement',
        ...defaultErrorToastProps,
      });
    } finally {
      setCancelling(false);
    }
  };

  const handleInitiateCancel = (settlement: SettlementData) => {
    setSelectedSettlement(settlement);
    setShowCancelConfirm(true);
    setCancelReason('');
    setPgNameConfirmation('');
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'red';
      case 'HIGH': return 'orange';
      case 'MEDIUM': return 'yellow';
      default: return 'gray';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PROCESSING': return 'blue';
      case 'PARTIALLY_PROCESSED': return 'yellow';
      case 'INITIAL': return 'gray';
      default: return 'gray';
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchStuckSettlements();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && currentSettlement && focusAction === 'cancel') {
      // Auto-select the current settlement for cancellation
      const settlementForCancel: SettlementData = {
        id: currentSettlement.id,
        pgCode: '', // Will be populated from API
        pgName: currentSettlement.pgName,
        fileName: currentSettlement.fileName || '',
        status: 'PROCESSING',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        processingDurationMinutes: 0,
        totalRecords: 0,
        processedRecords: 0,
        failedRecords: 0,
        progressPercentage: 0,
        hasActiveProcessor: true,
        adminName: currentSettlement.adminName || 'Unknown',
      };
      
      setSelectedSettlement(settlementForCancel);
      setShowCancelConfirm(true);
    }
  }, [isOpen, currentSettlement, focusAction]);

  if (showCancelConfirm && selectedSettlement) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader color="red.600">⚠️ Cancel Settlement Confirmation</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4} align="stretch">
              <Alert status="warning">
                <AlertIcon />
                <AlertDescription>
                  You are about to cancel a settlement process. This action cannot be undone.
                </AlertDescription>
              </Alert>

              <Box p={4} borderWidth={1} borderRadius="md" bg="gray.50">
                <Text fontWeight="bold" mb={2}>Settlement Details:</Text>
                <VStack spacing={2} align="stretch">
                  <HStack justify="space-between">
                    <Text color="gray.600">Payment Gateway:</Text>
                    <Text fontWeight="bold">{selectedSettlement.pgName}</Text>
                  </HStack>
                  <HStack justify="space-between">
                    <Text color="gray.600">Settlement ID:</Text>
                    <Text fontWeight="bold">{selectedSettlement.id}</Text>
                  </HStack>
                  <HStack justify="space-between">
                    <Text color="gray.600">File Name:</Text>
                    <Text fontWeight="bold">{selectedSettlement.fileName}</Text>
                  </HStack>
                  <HStack justify="space-between">
                    <Text color="gray.600">Processing Duration:</Text>
                    <Text fontWeight="bold">{selectedSettlement.processingDurationMinutes} minutes</Text>
                  </HStack>
                  <HStack justify="space-between">
                    <Text color="gray.600">Progress:</Text>
                    <Text fontWeight="bold">
                      {selectedSettlement.processedRecords}/{selectedSettlement.totalRecords} 
                      ({selectedSettlement.progressPercentage}%)
                    </Text>
                  </HStack>
                </VStack>
              </Box>

              <FormControl isRequired>
                <FormLabel>
                  Type <Code>{selectedSettlement.pgName}</Code> to confirm:
                </FormLabel>
                <Input
                  value={pgNameConfirmation}
                  onChange={(e) => setPgNameConfirmation(e.target.value)}
                  placeholder={`Type "${selectedSettlement.pgName}" to confirm`}
                  borderColor={pgNameConfirmation === selectedSettlement.pgName ? 'green.300' : 'gray.300'}
                />
                {pgNameConfirmation && pgNameConfirmation !== selectedSettlement.pgName && (
                  <Text color="red.500" fontSize="sm" mt={1}>
                    Must match exactly: {selectedSettlement.pgName}
                  </Text>
                )}
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Cancellation Reason:</FormLabel>
                <Textarea
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Please provide a detailed reason for cancelling this settlement..."
                  rows={4}
                />
              </FormControl>
            </VStack>
          </ModalBody>

          <ModalFooter>
            <Button 
              variant="ghost" 
              mr={3} 
              onClick={() => setShowCancelConfirm(false)}
              disabled={cancelling}
            >
              Back
            </Button>
            <Button
              colorScheme="red"
              onClick={handleCancelSettlement}
              isLoading={cancelling}
              loadingText="Cancelling..."
              disabled={
                pgNameConfirmation !== selectedSettlement.pgName || 
                !cancelReason.trim() ||
                cancelling
              }
            >
              Cancel Settlement
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="6xl">
      <ModalOverlay />
      <ModalContent maxH="90vh">
        <ModalHeader>
          <HStack spacing={3}>
            <Text>Settlement Management Portal</Text>
            <Button
              size="sm"
              colorScheme="blue"
              onClick={fetchStuckSettlements}
              isLoading={loading}
              leftIcon={
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M9.33438 3.675C8.79063 3.5125 8.19063 3.40625 7.52813 3.40625C4.53438 3.40625 2.10938 5.83125 2.10938 8.825C2.10938 11.825 4.53438 14.25 7.52813 14.25C10.5219 14.25 12.9469 11.825 12.9469 8.83125C12.9469 7.71875 12.6094 6.68125 12.0344 5.81875"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              }
            >
              Refresh
            </Button>
          </HStack>
        </ModalHeader>
        <ModalCloseButton />
        
        <ModalBody overflowY="auto">
          {loading ? (
            <Flex justify="center" align="center" h="200px">
              <VStack>
                <Spinner size="lg" color="blue.500" />
                <Text>Checking settlement status...</Text>
              </VStack>
            </Flex>
          ) : !stuckData ? (
            <Alert status="info">
              <AlertIcon />
              <AlertDescription>No settlement data available. Click refresh to check.</AlertDescription>
            </Alert>
          ) : (
            <VStack spacing={6} align="stretch">
              {/* Summary Section */}
              <Box p={4} borderWidth={1} borderRadius="md" bg="blue.50">
                <Text fontWeight="bold" mb={3}>Settlement Summary</Text>
                <HStack spacing={8}>
                  <VStack spacing={1}>
                    <Text fontSize="2xl" fontWeight="bold" color="red.600">
                      {stuckData.data?.summary?.totalStuck || 0}
                    </Text>
                    <Text fontSize="sm" color="gray.600">Stuck</Text>
                  </VStack>
                  <VStack spacing={1}>
                    <Text fontSize="2xl" fontWeight="bold" color="yellow.600">
                      {stuckData.data?.summary?.totalWarning || 0}
                    </Text>
                    <Text fontSize="sm" color="gray.600">Warning</Text>
                  </VStack>
                  <VStack spacing={1}>
                    <Text fontSize="2xl" fontWeight="bold" color="green.600">
                      {stuckData.data?.summary?.totalActive || 0}
                    </Text>
                    <Text fontSize="sm" color="gray.600">Active</Text>
                  </VStack>
                  <VStack spacing={1} align="start">
                    <Text fontSize="sm" color="gray.600">Last Check:</Text>
                    <Text fontSize="sm">
                      {stuckData.data?.summary?.checkTime 
                        ? moment(stuckData.data.summary.checkTime).format('HH:mm:ss')
                        : 'N/A'
                      }
                    </Text>
                  </VStack>
                </HStack>
              </Box>

              {/* Alerts Section */}
              {stuckData.data?.alerts?.length > 0 && (
                <VStack spacing={2} align="stretch">
                  {(stuckData.data?.alerts || []).map((alert, index) => (
                    <Alert 
                      key={index} 
                      status={alert.level === 'CRITICAL' ? 'error' : alert.level === 'HIGH' ? 'warning' : 'info'}
                    >
                      <AlertIcon />
                      <AlertDescription>{alert.message}</AlertDescription>
                    </Alert>
                  ))}
                </VStack>
              )}

              {/* Stuck Settlements Table */}
              {(stuckData.data?.stuckSettlements?.length || 0) > 0 && (
                <Box>
                  <HStack justify="space-between" mb={3}>
                    <Text fontWeight="bold" fontSize="lg" color="red.600">
                      🚨 Stuck Settlements ({stuckData.data?.stuckSettlements?.length || 0})
                    </Text>
                  </HStack>
                  
                  <Box borderWidth={1} borderRadius="md" overflow="hidden">
                    <Table size="sm">
                      <Thead bg="gray.50">
                        <Tr>
                          <Th>Settlement Info</Th>
                          <Th>Status</Th>
                          <Th>Progress</Th>
                          <Th>Duration</Th>
                          <Th>Issue</Th>
                          <Th>Actions</Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {(stuckData.data?.stuckSettlements || []).map((settlement) => (
                          <Tr key={`${settlement.pgCode}-${settlement.id}`}>
                            <Td>
                              <VStack align="start" spacing={1}>
                                <Text fontWeight="bold">{settlement.pgName}</Text>
                                <Text fontSize="xs" color="gray.600">ID: {settlement.id}</Text>
                                <Text fontSize="xs" color="gray.600">{settlement.fileName}</Text>
                                <Text fontSize="xs" color="gray.600">By: {settlement.adminName}</Text>
                              </VStack>
                            </Td>
                            <Td>
                              <Badge colorScheme={getStatusColor(settlement.status)} variant="subtle">
                                {settlement.status}
                              </Badge>
                            </Td>
                            <Td>
                              <VStack align="start" spacing={1}>
                                <Text fontSize="sm">
                                  {settlement.processedRecords}/{settlement.totalRecords}
                                </Text>
                                <Text fontSize="xs" color="gray.600">
                                  {settlement.progressPercentage}%
                                </Text>
                              </VStack>
                            </Td>
                            <Td>
                              <Text fontSize="sm">{settlement.processingDurationMinutes}m</Text>
                            </Td>
                            <Td>
                              <VStack align="start" spacing={1}>
                                <Badge colorScheme={getSeverityColor(settlement.severity || '')} size="sm">
                                  {settlement.severity}
                                </Badge>
                                <Text fontSize="xs" color="gray.600">{settlement.issueType}</Text>
                              </VStack>
                            </Td>
                            <Td>
                              <VStack spacing={2}>
                                <Button
                                  size="xs"
                                  colorScheme="red"
                                  onClick={() => handleInitiateCancel(settlement)}
                                >
                                  Cancel
                                </Button>
                                {settlement.recommendations && settlement.recommendations.length > 0 && (
                                  <Accordion allowToggle size="sm">
                                    <AccordionItem border="none">
                                      <AccordionButton p={1} fontSize="xs">
                                        Recommendations
                                        <AccordionIcon />
                                      </AccordionButton>
                                      <AccordionPanel p={2} fontSize="xs">
                                        <VStack align="start" spacing={1}>
                                          {(settlement.recommendations || []).map((rec, idx) => (
                                            <Text key={idx}>• {rec}</Text>
                                          ))}
                                        </VStack>
                                      </AccordionPanel>
                                    </AccordionItem>
                                  </Accordion>
                                )}
                              </VStack>
                            </Td>
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                  </Box>
                </Box>
              )}

              {/* Warning Settlements */}
              {(stuckData.data?.warningSettlements?.length || 0) > 0 && (
                <Box>
                  <Text fontWeight="bold" fontSize="lg" color="yellow.600" mb={3}>
                    ⚠️ Warning Settlements ({stuckData.data?.warningSettlements?.length || 0})
                  </Text>
                  
                  <Box borderWidth={1} borderRadius="md" overflow="hidden">
                    <Table size="sm">
                      <Thead bg="yellow.50">
                        <Tr>
                          <Th>Settlement Info</Th>
                          <Th>Status</Th>
                          <Th>Progress</Th>
                          <Th>Duration</Th>
                          <Th>Actions</Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {(stuckData.data?.warningSettlements || []).map((settlement) => (
                          <Tr key={`${settlement.pgCode}-${settlement.id}`}>
                            <Td>
                              <VStack align="start" spacing={1}>
                                <Text fontWeight="bold">{settlement.pgName}</Text>
                                <Text fontSize="xs" color="gray.600">ID: {settlement.id}</Text>
                                <Text fontSize="xs" color="gray.600">{settlement.fileName}</Text>
                              </VStack>
                            </Td>
                            <Td>
                              <Badge colorScheme={getStatusColor(settlement.status)} variant="subtle">
                                {settlement.status}
                              </Badge>
                            </Td>
                            <Td>
                              <Text fontSize="sm">
                                {settlement.processedRecords}/{settlement.totalRecords} ({settlement.progressPercentage}%)
                              </Text>
                            </Td>
                            <Td>
                              <Text fontSize="sm">{settlement.processingDurationMinutes}m</Text>
                            </Td>
                            <Td>
                              <Button
                                size="xs"
                                colorScheme="orange"
                                variant="outline"
                                onClick={() => handleInitiateCancel(settlement)}
                              >
                                Cancel
                              </Button>
                            </Td>
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                  </Box>
                </Box>
              )}

              {/* Recommendations */}
              {stuckData.data.recommendations && (
                <Accordion allowToggle>
                  <AccordionItem>
                    <AccordionButton>
                      <Box flex="1" textAlign="left">
                        <Text fontWeight="bold">System Recommendations</Text>
                      </Box>
                      <AccordionIcon />
                    </AccordionButton>
                    <AccordionPanel pb={4}>
                      <VStack spacing={4} align="stretch">
                        {(stuckData.data?.recommendations?.immediate?.length || 0) > 0 && (
                          <Box>
                            <Text fontWeight="bold" color="red.600" mb={2}>Immediate Actions:</Text>
                            <VStack align="start" spacing={1}>
                              {(stuckData.data?.recommendations?.immediate || []).map((rec, idx) => (
                                <Text key={idx} fontSize="sm">• {rec}</Text>
                              ))}
                            </VStack>
                          </Box>
                        )}
                        
                        {(stuckData.data?.recommendations?.monitoring?.length || 0) > 0 && (
                          <Box>
                            <Text fontWeight="bold" color="blue.600" mb={2}>Monitoring:</Text>
                            <VStack align="start" spacing={1}>
                              {(stuckData.data?.recommendations?.monitoring || []).map((rec, idx) => (
                                <Text key={idx} fontSize="sm">• {rec}</Text>
                              ))}
                            </VStack>
                          </Box>
                        )}
                      </VStack>
                    </AccordionPanel>
                  </AccordionItem>
                </Accordion>
              )}

              {/* No Issues */}
              {(stuckData.data?.stuckSettlements?.length || 0) === 0 && (stuckData.data?.warningSettlements?.length || 0) === 0 && (
                <Alert status="success">
                  <AlertIcon />
                  <AlertDescription>
                    ✅ All settlements are running normally. No stuck or warning settlements detected.
                  </AlertDescription>
                </Alert>
              )}
            </VStack>
          )}
        </ModalBody>

        <ModalFooter>
          <Button onClick={onClose}>Close</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
