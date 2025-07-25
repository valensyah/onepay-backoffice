import { AButton } from '@/components/button/AButton';
import { defaultErrorToastProps } from '@/util';
import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Flex,
  Progress,
  Text,
  useToast,
  HStack,
  Button,
} from '@chakra-ui/react';
import axios from 'axios';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { SettlementManagementModal } from './SettlementManagementModal';

/**
 * SettlementInProgress Component
 * 
 * Features:
 * - Real-time settlement progress tracking
 * - Auto-refresh functionality with polling control
 * - Settlement cancellation capability
 * - Stuck settlement detection and alerts
 * - Support for multiple settlement states: loading, processing, completed, failed, cancelled
 * - Visual progress indicators and status messages
 * 
 * Props:
 * - onRefresh: Callback when refresh is triggered
 * - onCancel: Callback when settlement is cancelled
 * - autoRefresh: Enable/disable automatic polling (default: true)
 * - refreshInterval: Polling interval in milliseconds (default: 15000)
 * - showStuckCheck: Enable/disable stuck settlement checking (default: true)
 */

interface SettlementProgress {
  id: number;
  pg_id: number;
  pg_name: string;
  admin_id: number;
  admin_name: string;
  admin_email: string;
  status: string;
  method_type: string;
  notes: string;
  total_amount: string;
  total_records_all: number;
  total_records_processed: number;
  progress_percentage: number;
  created_at: string;
  updated_at: string;
}

interface SettlementInProgressProps {
  onRefresh?: () => void;
  onCancel?: (settlementId: number) => void;
  autoRefresh?: boolean;
  refreshInterval?: number;
  showStuckCheck?: boolean;
}

export function SettlementInProgress({
  onRefresh,
  onCancel,
  autoRefresh = true,
  refreshInterval = 15000,
  showStuckCheck = true,
}: SettlementInProgressProps) {
  const [progressData, setProgressData] = useState<SettlementProgress | null>(null);
  const [loading, setLoading] = useState(false);
  const [accordionIndex, setAccordionIndex] = useState<number[]>([]);
  const [settlementStatus, setSettlementStatus] = useState<
    'loading' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'none'
  >('loading');
  const toast = useToast();
  const [shouldPoll, setShouldPoll] = useState(true); // Add polling control
  const [isManagementModalOpen, setIsManagementModalOpen] = useState(false);
  const [modalFocusAction, setModalFocusAction] = useState<'cancel' | 'stuck' | 'view'>('view');

  const fetchLatestProcessingSettlement = async () => {
    try {
      setLoading(true);
      console.log('Fetching latest processing settlement...');

      // First, get the list of processing settlements to find the latest one
      const listResponse = await axios.get('/settlement/settlement', {
        params: {
          status: 'PROCESSING',
          limit: 1,
          page: 1,
          sort_by: 'created_at',
          sort_order: 'DESC',
        },
      });

      if (listResponse.data.success && listResponse.data.data.length > 0) {
        const latestSettlement = listResponse.data.data[0];
        console.log('Found processing settlement:', latestSettlement.id);

        // Get detailed progress information
        const detailResponse = await axios.get(`/settlement/${latestSettlement.id}`);
        console.log('Found processing settlement:', detailResponse.data);

        if (detailResponse.data.success) {
          const rawData = detailResponse.data.data;

          // Transform the API response to match our interface
          const data: SettlementProgress = {
            id: rawData.id,
            pg_id: rawData.pg?.id || rawData.pg_id,
            pg_name: rawData.pg?.name || rawData.pg_name,
            admin_id: rawData.admin?.id || rawData.admin_id,
            admin_name: rawData.admin?.name || rawData.admin_name,
            admin_email: rawData.admin?.email || rawData.admin_email,
            status: rawData.status,
            method_type: rawData.method_type,
            notes: rawData.notes,
            total_amount: rawData.total_amount,
            total_records_all: rawData.total_records_all,
            total_records_processed: rawData.total_records_processed || 0,
            progress_percentage: rawData.progress_percentage || 0,
            created_at: rawData.created_at,
            updated_at: rawData.updated_at,
          };

          setProgressData(data);

          // Check if settlement is completed (100% progress)
          if (data.progress_percentage >= 100 || data.status === 'DONE') {
            setSettlementStatus('completed');
            setShouldPoll(false);
          } else if (data.status === 'CANCELLED') {
            setSettlementStatus('cancelled');
            setShouldPoll(false);
          } else if (data.status.toLowerCase() === 'processing') {
            setSettlementStatus('processing');
            setShouldPoll(true);
          } else if (data.status === 'FAILED') {
            setSettlementStatus('failed');
            setShouldPoll(false);
          } else {
            setSettlementStatus('none');
            setShouldPoll(false);
          }
        }
      } else {
        console.log('No processing settlements found');

        // Check if there's any settlement today that's completed
        const todayResponse = await axios.get('/settlement/settlement', {
          params: {
            limit: 1,
            page: 1,
            start_date: moment().startOf('day').format('YYYY-MM-DD'),
            end_date: moment().endOf('day').format('YYYY-MM-DD'),
            sort_by: 'created_at',
            sort_order: 'DESC',
          },
        });

        if (todayResponse.data.success && todayResponse.data.data.length > 0) {
          const rawLatestToday = todayResponse.data.data[0];

          // Transform the API response for completed settlement
          const latestToday: SettlementProgress = {
            id: rawLatestToday.id,
            pg_id: rawLatestToday.pg?.id || rawLatestToday.pg_id,
            pg_name: rawLatestToday.pg?.name || rawLatestToday.pg_name,
            admin_id: rawLatestToday.admin?.id || rawLatestToday.admin_id,
            admin_name: rawLatestToday.admin?.name || rawLatestToday.admin_name,
            admin_email: rawLatestToday.admin?.email || rawLatestToday.admin_email,
            status: rawLatestToday.status,
            method_type: rawLatestToday.method_type,
            notes: rawLatestToday.notes,
            total_amount: rawLatestToday.total_amount,
            total_records_all: rawLatestToday.total_records_all,
            total_records_processed: rawLatestToday.total_records_processed || 0,
            progress_percentage: rawLatestToday.progress_percentage || 0,
            created_at: rawLatestToday.created_at,
            updated_at: rawLatestToday.updated_at,
          };

          if (latestToday.status === 'DONE') {
            setProgressData(latestToday);
            setSettlementStatus('completed');
            setShouldPoll(false);
          } else if (latestToday.status === 'CANCELLED') {
            setProgressData(latestToday);
            setSettlementStatus('cancelled');
            setShouldPoll(false);
          } else {
            setProgressData(null);
            setSettlementStatus('none');
            setShouldPoll(false);
          }
        } else {
          setProgressData(null);
          setSettlementStatus('none');
          setShouldPoll(false);
        }
      }
    } catch (error: any) {
      console.error('Error fetching settlement progress:', error);
      setSettlementStatus('none');
      // Don't show error toast for auto-refresh to avoid spam
      if (!autoRefresh) {
        toast({
          description: 'Failed to fetch settlement progress',
          ...defaultErrorToastProps,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    await fetchLatestProcessingSettlement();
    onRefresh?.();
  };

  const handleCancel = () => {
    // Open the management modal for cancellation
    setModalFocusAction('cancel');
    setIsManagementModalOpen(true);
  };

  const checkStuckSettlements = () => {
    // Open the management modal to show stuck settlements
    setModalFocusAction('stuck');
    setIsManagementModalOpen(true);
  };

  const handleAccordionChange = (expandedIndex: number | number[]) => {
    // For allowToggle, expandedIndex is a number or -1 when closed
    if (typeof expandedIndex === 'number') {
      setAccordionIndex(expandedIndex === -1 ? [] : [expandedIndex]);
    } else {
      // For allowMultiple, expandedIndex would be an array
      setAccordionIndex(expandedIndex);
    }
  };

  useEffect(() => {
    setSettlementStatus('loading');
    fetchLatestProcessingSettlement();
  }, []);

  useEffect(() => {
    if (!autoRefresh || !shouldPoll || settlementStatus === 'completed') return;

    const interval = setInterval(() => {
      fetchLatestProcessingSettlement();
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, settlementStatus, showStuckCheck]);

  //Helper function to render status message
  const renderStatusMessage = () => {
    if (settlementStatus === 'loading') {
      return (
        <Flex direction="column" align="center" py={4}>
          <Text color="gray.500">Loading settlement status...</Text>
        </Flex>
      );
    }

    if (settlementStatus === 'completed' && progressData) {
      return (
        <Flex direction="column" gap={3}>
          <Flex direction="row" align="center" gap={2}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="10" fill="#10B981" />
              <path
                d="M6 10l3 3 5-6"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <Text color="green.600" fontWeight="600">
              Settlement Completed Today at {moment(progressData.updated_at).format('h:mm A')}
            </Text>
          </Flex>
          <Flex direction="row" gap={4} fontSize="sm" color="gray.600">
            <Text>Method: {progressData.method_type}</Text>
            <Text>
              • Processed: {progressData.total_records_processed?.toLocaleString() || 'N/A'} records
            </Text>
            <Text>
              • Time Elapsed: About{' '}
              {moment(progressData.updated_at).diff(moment(progressData.created_at), 'minutes')}{' '}
              minutes
            </Text>
          </Flex>
        </Flex>
      );
    }

    if (settlementStatus === 'none') {
      return (
        <Flex direction="column" align="center" gap={2} py={4}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="#9CA3AF" strokeWidth="2" />
            <path
              d="M12 6v6l4 2"
              stroke="#9CA3AF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <Text color="gray.500" fontWeight="500">
            No Settlement in Progress
          </Text>
          <Text color="gray.400" fontSize="sm">
            No settlement has been initiated today
          </Text>
        </Flex>
      );
    }

    if (settlementStatus === 'failed') {
      return (
        <Flex direction="column" align="center" gap={2} py={4}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="#FF3355" strokeWidth="2" />
            <path
              d="M12 8v4m0 4h.01"
              stroke="#FF3355"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <Text color="#FF3355" fontWeight="600">
            Settlement Failed
          </Text>
          <Text color="gray.400" fontSize="sm">
            There was an error processing the settlement
          </Text>
          <Text color="gray.500" fontSize="sm">
            Please try again or contact IT Support Team
          </Text>
        </Flex>
      );
    }

    if (settlementStatus === 'cancelled') {
      return (
        <Flex direction="column" align="center" gap={2} py={4}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="#FF9500" strokeWidth="2" />
            <path
              d="M12 8v4m0 4h.01"
              stroke="#FF9500"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <Text color="#FF9500" fontWeight="600">
            Settlement Cancelled
          </Text>
          <Text color="gray.400" fontSize="sm">
            Settlement processing was cancelled by user request
          </Text>
          {progressData && (
            <Flex direction="row" gap={4} fontSize="sm" color="gray.600" mt={2}>
              <Text>
                Processed: {progressData.total_records_processed?.toLocaleString() || 'N/A'} of{' '}
                {progressData.total_records_all?.toLocaleString() || 'N/A'} records
              </Text>
              <Text>
                • Cancelled at: {moment(progressData.updated_at).format('h:mm A')}
              </Text>
            </Flex>
          )}
        </Flex>
      );
    }

    return null;
  };

  // Show status message for non-processing states
  if (settlementStatus !== 'processing') {
    return (
      <>
      <Accordion allowToggle index={accordionIndex} onChange={handleAccordionChange}>
        <AccordionItem
          marginBottom={'24px'}
          p={'20px 16px'}
          borderColor={
            settlementStatus === 'completed' 
              ? '#10B981' 
              : settlementStatus === 'cancelled'
              ? '#FF9500'
              : '#D9DBE9'
          }
          bg={'#FFF'}
          border={`1px solid ${
            settlementStatus === 'completed' 
              ? '#10B981' 
              : settlementStatus === 'cancelled'
              ? '#FF9500'
              : '#D9DBE9'
          }`}
          borderRadius={'xl'}
        >
          <Flex direction={'column'} w={'100%'} gap={'10px'} bgColor={'white'}>
            <AccordionButton _hover={{ background: 'white' }} p={0}>
              <Flex
                direction={'row'}
                w={'100%'}
                justifyContent={'space-between'}
                alignItems={'center'}
              >
                <Text fontSize={'1.2em'} fontWeight={900}>
                  Settlement Status
                </Text>
                <AccordionIcon />
              </Flex>
            </AccordionButton>
          </Flex>

          <AccordionPanel py={'12px'} px={0}>
            {renderStatusMessage()}
          </AccordionPanel>

          <Flex direction={'row'} justifyContent={'space-between'} w={'100%'} alignItems={'center'}>
            {(settlementStatus === 'completed' || settlementStatus === 'cancelled') && progressData && (
              <Flex direction={'row'} gap={'12px'} w={'100%'} alignItems={'center'}>
                <Flex direction={'row'} gap={'8px'}>
                  <Text>Date:</Text>
                  <Text color={'black'}>
                    {moment(progressData.created_at).format('DD MMM YYYY')}
                  </Text>
                </Flex>
                <Flex direction={'row'} gap={'8px'}>
                  <Text>Order by:</Text>
                  <Text color={'black'}>{progressData.admin_name}</Text>
                </Flex>
                <Text
                  paddingX={'16px'}
                  paddingY={'4px'}
                  bgColor={'#EFEFF0'}
                  color={'#14142B'}
                  borderRadius={'md'}
                  fontWeight={700}
                >
                  {progressData.pg_name}
                </Text>
              </Flex>
            )}
          </Flex>
        </AccordionItem>
      </Accordion>
      
      {/* Management Modal */}
      <SettlementManagementModal
        isOpen={isManagementModalOpen}
        onClose={() => setIsManagementModalOpen(false)}
        onRefresh={handleRefresh}
        currentSettlement={progressData ? {
          id: progressData.id,
          pgName: progressData.pg_name,
          fileName: 'Current Settlement',
          adminName: progressData.admin_name,
        } : null}
        focusAction={modalFocusAction}
      />
      </>
    );
  }

  // Show processing settlement with progress bar
  if (settlementStatus === 'processing' && progressData) {
    return (
      <>
        <Accordion allowToggle index={accordionIndex} onChange={handleAccordionChange}>
          <AccordionItem
            marginBottom={'24px'}
            p={'20px 16px'}
            borderColor={'#D9DBE9'}
            bg={'#FFF'}
            border={'1px solid #D9DBE9'}
            borderRadius={'xl'}
          >
            <Flex direction={'column'} w={'100%'} gap={'10px'} bgColor={'white'}>
              <AccordionButton _hover={{ background: 'white' }} p={0}>
                <Flex
                  direction={'row'}
                  w={'100%'}
                  justifyContent={'space-between'}
                  alignItems={'center'}
                >
                  <Text fontSize={'1.2em'} fontWeight={900}>
                    Settlement in Progress
                  </Text>
                  <AccordionIcon />
                </Flex>
              </AccordionButton>
            </Flex>

            <AccordionPanel py={'12px'} px={0}>
            <Flex direction={'row'} gap={'20px'} alignItems={'center'}>
              <Progress
                w={'100%'}
                hasStripe={false}
                value={progressData?.total_records_processed}
                max={progressData?.total_records_all}
                isAnimated={true}
                borderRadius={'full'}
                colorScheme="green"
                bg="#EFF6F7"
              />
              <Flex direction={'row'} gap={'2px'}>
                <Text color={'#555770'}>
                  {progressData?.total_records_processed.toLocaleString()}
                </Text>
                <Text color={'#555770'}>/</Text>
                <Text color={'#555770'}>{progressData?.total_records_all.toLocaleString()}</Text>
              </Flex>
            </Flex>

            <Flex direction={'row'} gap={'8px'} mt={2}>
              <Text fontSize="sm" color="gray.600">
                Progress: {progressData?.progress_percentage}%
              </Text>
              <Text fontSize="sm" color="gray.600">
                • Method: {progressData?.method_type}
              </Text>
            </Flex>

            <Flex
              direction={'row'}
              justifyContent={'space-between'}
              w={'100%'}
              alignItems={'center'}
              mt={4}
            >
              <Flex direction={'row'} gap={'12px'} w={'100%'} alignItems={'center'}>
                <Flex direction={'row'} gap={'8px'}>
                  <Text>Date:</Text>
                  <Text color={'black'}>
                    {moment(progressData?.created_at).format('DD MMM YYYY')}
                  </Text>
                </Flex>
                <Flex direction={'row'} gap={'8px'}>
                  <Text>Order by:</Text>
                  <Text color={'black'}>{progressData?.admin_name}</Text>
                </Flex>
                <Text
                  paddingX={'16px'}
                  paddingY={'4px'}
                  bgColor={'#EFEFF0'}
                  color={'#14142B'}
                  borderRadius={'md'}
                  fontWeight={700}
                >
                  {progressData?.pg_name}
                </Text>
              </Flex>

              <Flex direction={'row'} gap={'8px'}>
                <AButton
                  bg={'white'}
                  border={'1px'}
                  borderColor={'#0085E4'}
                  color={'#0085E4'}
                  onClick={handleRefresh}
                  isLoading={loading}
                >
                  <Flex gap={'4px'}>
                    <Text>Refresh</Text>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M9.33438 3.675C8.79063 3.5125 8.19063 3.40625 7.52813 3.40625C4.53438 3.40625 2.10938 5.83125 2.10938 8.825C2.10938 11.825 4.53438 14.25 7.52813 14.25C10.5219 14.25 12.9469 11.825 12.9469 8.83125C12.9469 7.71875 12.6094 6.68125 12.0344 5.81875"
                        stroke="#0085E4"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M10.1109 3.825L8.30469 1.75"
                        stroke="#0085E4"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M10.1141 3.82507L8.00781 5.36257"
                        stroke="#0085E4"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </Flex>
                </AButton>

                {showStuckCheck && (
                  <AButton
                    bg={'white'}
                    border={'1px'}
                    borderColor={'#FF9500'}
                    color={'#FF9500'}
                    onClick={checkStuckSettlements}
                    title="Check for stuck settlements"
                  >
                    <Flex gap={'4px'}>
                      <Text>Check Stuck</Text>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <circle cx="8" cy="8" r="6" stroke="#FF9500" strokeWidth="1.5"/>
                        <path d="M8 5v3l2 2" stroke="#FF9500" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                    </Flex>
                  </AButton>
                )}

                <AButton
                  bg={'white'}
                  border={'1px'}
                  borderColor={'#FF3355'}
                  color={'#FF3355'}
                  onClick={handleCancel}
                >
                  <Flex gap={'4px'}>
                    <Text>Cancel</Text>
                    <svg
                      width="17"
                      height="18"
                      viewBox="0 0 17 18"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M4.27344 4.75696L12.7587 13.2422"
                        stroke="#FF3355"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M4.27253 13.2422L12.7578 4.75696"
                        stroke="#FF3355"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </Flex>
                </AButton>
              </Flex>
            </Flex>
          </AccordionPanel>
        </AccordionItem>
      </Accordion>
      
      {/* Management Modal */}
      <SettlementManagementModal
        isOpen={isManagementModalOpen}
        onClose={() => setIsManagementModalOpen(false)}
        onRefresh={handleRefresh}
        currentSettlement={progressData ? {
          id: progressData.id,
          pgName: progressData.pg_name,
          fileName: 'Current Settlement',
          adminName: progressData.admin_name,
        } : null}
        focusAction={modalFocusAction}
      />
      </>
    );
  }

  // Fallback for any other state
  return (
    <>
      {/* Management Modal */}
      <SettlementManagementModal
        isOpen={isManagementModalOpen}
        onClose={() => setIsManagementModalOpen(false)}
        onRefresh={handleRefresh}
        currentSettlement={null}
        focusAction={modalFocusAction}
      />
    </>
  );
}
