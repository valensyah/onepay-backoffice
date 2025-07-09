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
} from '@chakra-ui/react';
import axios from 'axios';
import moment from 'moment';
import { useEffect, useState } from 'react';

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
}

interface SettlementInProgressProps {
  onRefresh?: () => void;
  onCancel?: (settlementId: number) => void;
  autoRefresh?: boolean;
  refreshInterval?: number;
}

export function SettlementInProgress({ 
  onRefresh, 
  onCancel, 
  autoRefresh = true, 
  refreshInterval = 15000 
}: SettlementInProgressProps) {
  const [progressData, setProgressData] = useState<SettlementProgress | null>(null);
  const [loading, setLoading] = useState(false);
  const [accordionIndex, setAccordionIndex] = useState<number | undefined>(undefined);
  const toast = useToast();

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
          sort_order: 'DESC'
        }
      });

      if (listResponse.data.success && listResponse.data.data.length > 0) {
        const latestSettlement = listResponse.data.data[0];
        console.log('Found processing settlement:', latestSettlement.id);
        
        // Get detailed progress information
        const detailResponse = await axios.get(`/settlement/${latestSettlement.id}`);
        
        if (detailResponse.data.success) {
          setProgressData(detailResponse.data.data);
        }
      } else {
        console.log('No processing settlements found');
        setProgressData(null);
      }
    } catch (error: any) {
      console.error('Error fetching settlement progress:', error);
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

  const handleCancel = async () => {
    if (!progressData) return;
    
    try {
      // Implement cancel logic here
      onCancel?.(progressData.id);
      await fetchLatestProcessingSettlement();
    } catch (error) {
      toast({
        description: 'Failed to cancel settlement',
        ...defaultErrorToastProps,
      });
    }
  };

  const handleAccordionChange = (expandedIndex: number | number[]) => {
    const newIndex = Array.isArray(expandedIndex) ? expandedIndex[0] : expandedIndex;
    setAccordionIndex(newIndex === -1 ? undefined : newIndex);
  };

  useEffect(() => {
    fetchLatestProcessingSettlement();
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchLatestProcessingSettlement();
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval]);

  // Don't render if no processing settlement
  if (!progressData) {
    return null;
  }

  return (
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
          <Flex direction={'row'} w={'100%'} justifyContent={'space-between'}>
            <Text fontSize={'1.2em'} fontWeight={900}>
              Settlement in Progress
            </Text>
            <h2>
              <AccordionButton _hover={{ background: 'white' }}>
                <AccordionIcon />
              </AccordionButton>
            </h2>
          </Flex>
        </Flex>
        
        <AccordionPanel py={'12px'} px={0}>
          <Flex direction={'row'} gap={'20px'} alignItems={'center'}>
            <Progress
              w={'100%'}
              hasStripe={false}
              value={progressData.total_records_processed}
              max={progressData.total_records_all}
              isAnimated={true}
              borderRadius={'full'}
              colorScheme="green"
              bg="#EFF6F7"
            />
            <Flex direction={'row'} gap={'2px'}>
              <Text color={'#555770'}>{progressData.total_records_processed.toLocaleString()}</Text>
              <Text color={'#555770'}>/</Text>
              <Text color={'#555770'}>{progressData.total_records_all.toLocaleString()}</Text>
            </Flex>
          </Flex>
          
          <Flex direction={'row'} gap={'8px'} mt={2}>
            <Text fontSize="sm" color="gray.600">
              Progress: {progressData.progress_percentage}%
            </Text>
            <Text fontSize="sm" color="gray.600">
              • Method: {progressData.method_type}
            </Text>
            <Text fontSize="sm" color="gray.600">
              • PG: {progressData.pg_name}
            </Text>
          </Flex>
        </AccordionPanel>
        
        <Flex
          direction={'row'}
          justifyContent={'space-between'}
          w={'100%'}
          alignItems={'center'}
        >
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
          
          <Flex 
            hidden={accordionIndex === undefined} 
            direction={'row'} 
            gap={'8px'}
          >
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
      </AccordionItem>
    </Accordion>
  );
}
