import { AButton } from '@/components/button/AButton';
import { defaultSuccessToastProps, defaultErrorToastProps } from '@/util';
import {
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  Flex,
  ModalBody,
  Checkbox,
  ModalFooter,
  Text,
  Box,
} from '@chakra-ui/react';
import axios from 'axios';
import { MIDList } from 'data-design/src/entity/MIDList.entity';
import { off } from 'process';
import { useState, useEffect } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';

export function ModalAssignMID(props: {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
  setConfirm: (val: { pgId: number; merchantId: number; midIds: number[] }) => void;
  pgId: number;
  pgName: string;
  merchantId: number;
  setMidList: (val: any) => void;
  assignedMids: any[]; // MIDs yang sudah di-assign untuk PG ini
}) {
  const [mids, setMids] = useState<any>([]);
  const [selectedMids, setSelectedMids] = useState<number[]>([]);
  const Toast = useToast();
  const [pagination, setPagination] = useState({
    limit: 10,
    offset: 0,
  });
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [disabled, setDisabled] = useState(true);
  const initialMidState = props.assignedMids.map((mid: any) => mid.id);

  const getMIDs = async () => {
    if (isLoading) return; // Prevent double call
    
    try {
      setIsLoading(true);
      
      // Fetch available MIDs for this PG
      const response = (
        await axios.get(`/mid/${props.pgId}`, {
          params: {
            limit: 10,
            offset: 0,
            search: '',
          },
        })
      ).data;
      setMids(response.data);
      setHasMore(response.data.length === 10);
      setPagination({
        limit: 10,
        offset: 0,
      });

      // Auto-check MIDs yang sudah di-assign (dari props)
      if (props.assignedMids && props.assignedMids.length > 0) {
        const assignedMidIds = props.assignedMids.map((mid: any) => mid.id);
        const assignedMidValues = props.assignedMids.map((mid: any) => mid.mid);
        
        setSelectedMids(assignedMidIds);
        props.setMidList(assignedMidValues);
      }
    } catch (error: any) {
      Toast({
        description: error.response?.message || error.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMoreData = async () => {
    if (isLoading) return; // Prevent double call
    
    try {
      setIsLoading(true);
      const newOffset = pagination.offset + pagination.limit;
      const response = (
        await axios.get(`/mid/${props.pgId}`, {
          params: {
            limit: 10,
            offset: newOffset,
            search: '',
          },
        })
      ).data;

      if (response.data.length < pagination.limit) {
        setHasMore(false);
      }

      setMids((prevMids: any) => [...prevMids, ...response.data]);
      setPagination((prev) => ({
        ...prev,
        offset: newOffset,
      }));
    } catch (error: any) {
      Toast({
        description: error.response?.message || error.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (props.isOpen && !isLoading) {
      getMIDs();
    }
  }, [props.isOpen]);

  const handleClose = () => {
    props.setIsOpen(false);
    props.setMidList([]);
    setSelectedMids([]);
    setMids([]);
    setPagination({
      limit: 10,
      offset: 0,
    });
    setHasMore(true);
    setIsLoading(false);
  };

  useEffect(() => {
    console.log(selectedMids)
    if (selectedMids.some((mid: number) => initialMidState.includes(mid)) && selectedMids.length === initialMidState.length) {
      setDisabled(true);
      return;
    }
    setDisabled(false);
  }, [selectedMids])

  return (
    <Modal isOpen={props.isOpen} onClose={handleClose}>
      <ModalOverlay></ModalOverlay>
      <ModalContent>
        <ModalHeader borderBottom={'1px'} borderColor={'#D9DBE9'}>
          <Flex direction={'column'}>
            <Text fontSize={'20px'} lineHeight={'1'} fontWeight={800} color={'#555770'}>
              {props.pgName}
            </Text>
            <Text fontSize={'16px'} fontWeight={300} color={'#7E8587'}>
              The MID(s) that have been registered this biller
            </Text>
          </Flex>
        </ModalHeader>
        <ModalBody px={'24px'} py={'10px'}>
          <Box id="scrollableDiv" maxHeight={'400px'} overflow={'auto'}>
            <InfiniteScroll
              dataLength={mids.length}
              next={fetchMoreData}
              hasMore={hasMore}
              loader={
                <Flex justify={'center'} paddingTop={'10px'}>
                  <Text fontSize={'sm'} color={'gray.500'}>
                    Loading...
                  </Text>
                </Flex>
              }
              endMessage={
                <Flex justify={'center'} paddingTop={'10px'}>
                  <Text fontSize={'sm'} color={'gray.500'}>
                    No more data
                  </Text>
                </Flex>
              }
              scrollableTarget="scrollableDiv"
              style={{ overflow: 'visible' }}
            >
            <Flex direction={'column'} gap={'16px'}>
              {mids.map((item: MIDList) => {
                return (
                  <Flex key={item.id} align={'center'} justify={'space-between'}>
                    <Flex align={'center'} gap={'12px'}>
                      <Checkbox
                        isDisabled={!!item.deleted_at}
                        isChecked={selectedMids.includes(item.id)}
                        onChange={(e) => {
                          console.log(e.target.checked);
                          setSelectedMids((prev) =>
                            prev.includes(item.id)
                              ? prev.filter((id) => id !== item.id)
                              : [...prev, item.id]
                          );
                          props.setMidList((prev: any) =>
                            prev.includes(item.mid)
                              ? prev.filter((mid: any) => mid !== item.mid)
                              : [...prev, item.mid]
                          );
                        }}
                      />
                      <Flex direction={'column'} gap={'2px'}>
                        <Text fontWeight={600} lineHeight={'1'} color={'#7E8587'}>
                          {item.name}
                        </Text>
                        <Text fontWeight={600} color={'#0085E4'} fontSize={'xs'}>
                          {item.mid}
                        </Text>
                      </Flex>
                    </Flex>
                    <Text fontWeight={600} lineHeight={'18px'} p={'4px 8px'} rounded={'lg'} bg={item.deleted_at ? '#E700001A' : '#15C5931A'} color={item.deleted_at ? '#E70000' : '#15C593'}>
                      {item.deleted_at ? 'Blocked' : 'Active'}
                    </Text>
                  </Flex>
                );
              })}
            </Flex>
          </InfiniteScroll>
          </Box>
        </ModalBody>
        <ModalFooter>
          <Flex w={'100%'} justify={'start'} gap={'30px'} flexWrap={'nowrap'}>
            <AButton
              bg={'transparent'}
              color={'#7E8587'}
              border={'1px'}
              borderColor={'#7E8587'}
              _hover={{
                color: '#FFFF',
                bg: '#555770',
              }}
              onClick={handleClose}
              w={'50%'}
            >
              Cancel
            </AButton>
            <AButton
              bg={'#0085E4'}
              color={'#FFFF'}
              border={'1px'}
              borderColor={'transparent'}
              _hover={{
                color: '#0085E4',
                bg: '#FFFF',
                border: '1px',
                borderColor: '#0085E4',
              }}
              onClick={() => {
                props.setConfirm({
                  pgId: props.pgId,
                  merchantId: props.merchantId,
                  midIds: selectedMids,
                });
                handleClose();
              }}
              isDisabled={disabled}
              w={'50%'}
            >
              Submit
            </AButton>
          </Flex>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
