import {
  Text,
  Flex,
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Grid,
  Spinner,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  Checkbox,
  useToast,
  Toast,
} from '@chakra-ui/react';
import { CardBiller } from './CardBiller';
import { useEffect, useState } from 'react';
import { AButton } from '@/components/button/AButton';
import InfiniteScroll from 'react-infinite-scroll-component';
import axios from 'axios';
import { useRouter } from 'next/router';
import { MIDList } from 'data-design/src/entity/MIDList.entity';
import { MerchantMID } from 'data-design/src/entity/MerchantMID.entity';
import { defaultErrorToastProps, defaultSuccessToastProps } from '@/util';
import { ModalAssignMID } from './ModalAssignMID';
import React from 'react';

export function TabMidBiller() {
  const [openedIndex, setOpenedIndex] = useState<number | null>(null);
  const [biller, setBiller] = useState<MerchantMID[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [pagination, setPagination] = useState({
    limit: 10,
    offset: 0,
  });
  const [hasMore, setHasMore] = useState(biller.length === pagination.limit);
  const [isAssignModal, setAssignModal] = useState(false);
  const [selectedBiller, setSelectedBiller] = useState<{ pgId: number; pgName: string } | null>(
    null
  );
  const [isConfirm, setIsConfirm] = useState(false);
  const [confirmData, setConfirmData] = useState<{
    pgId: number;
    merchantId: number;
    midIds: number[];
  }>({
    pgId: 0,
    merchantId: 0,
    midIds: [],
  });
  const router = useRouter();
  const { id } = router.query;
  const toast = useToast();
  const [listMid, setListMid] = useState([]);

  const getAllMIDAssign = async () => {
    try {
      setLoading(true);
      const response = (
        await axios.get(`/mid-merchant/${id}`, {
          params: {
            limit: 10,
            offset: 0,
          },
        })
      ).data;
      setBiller(response.data);
    } catch (error: any) {
      toast({
        description: error.response?.message || error.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchMoreData = async () => {
    try {
      const newOffset = pagination.offset + pagination.limit;
      const response = (
        await axios.get(`/mid-merchant/${id}`, {
          params: {
            limit: 10,
            offset: newOffset,
          },
        })
      ).data;

      if (response.data.length < pagination.limit) {
        setHasMore(false);
        return;
      }

      setBiller([...biller, ...response.data]);
      setHasMore(response.length === pagination.limit);
      setPagination({
        ...pagination,
        offset: newOffset,
      });
    } catch (error: any) {
      toast({
        description: error.response?.message || error.response.data.toString(),
        ...defaultErrorToastProps,
      });
    }
  };

  const applyMID = async ({ midId, pgId }: { midId: number; pgId: number }) => {
    try {
      setLoading(true);
      const response = (
        await axios.post(`/mid-merchant/action`, {
          pgId,
          merchantId: Number(id),
          midId: Number(midId),
        })
      ).data;
      toast({
        description: response.message,
        ...defaultSuccessToastProps,
      });
      getAllMIDAssign();
      setOpenedIndex(null);
    } catch (error: any) {
      toast({
        description: error.response?.message || error.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoading(false);
    }
  };

  const confirmAssign = (data: { pgId: number; merchantId: number; midIds: number[] }) => {
    setIsConfirm(true);
    setConfirmData(data);
    setSelectedBiller(null);
  };

  const proceedAssign = async () => {
    try {
      setLoading(true);
      const response = (await axios.put(`/mid-merchant/assign`, confirmData)).data;
      toast({
        description: response.message,
        ...defaultSuccessToastProps,
      });
      setConfirmData({
        pgId: 0,
        merchantId: 0,
        midIds: [],
      });
    } catch (error: any) {
      toast({
        description: error.response?.message || error.response.data.message.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setOpenedIndex(null);
      setLoading(false);
      setIsConfirm(false);
      setSelectedBiller(null);
      setListMid([]);
    }
  };

  useEffect(() => {
    getAllMIDAssign();
  }, []);

  return (
    <Flex direction={'column'} gap={'24px'} px={'24px'}>
      <Text fontWeight={700} color={'#555770'}>
        Biller Active
      </Text>
      <Flex
        direction={'column'}
        gap={'16px'}
        maxHeight={'calc(70vh)'}
        overflow={'auto'}
        id="scrollableDiv"
      >
        {loading ? (
          <Flex justify={'center'}>
            <Spinner />
          </Flex>
        ) : (
          <Flex direction={'column'}>
            <InfiniteScroll
              dataLength={biller.length}
              next={fetchMoreData}
              hasMore={hasMore}
              loader={<h4>Loading ....</h4>}
              scrollableTarget="scrollableDiv"
            >
              <Accordion
                allowToggle
                onChange={(expandedIndex) => {
                  // expandedIndex akan berisi index yang terbuka, atau undefined jika semua tertutup
                  setOpenedIndex(typeof expandedIndex === 'number' ? expandedIndex : null);
                }}
              >
                {biller.map((biller_item: any, index: number) => {
                  const isCurrentOpen = openedIndex === index;
                  return (
                    // HAPUS <Accordion> di sini, langsung <AccordionItem> saja
                    <React.Fragment key={index}>
                      <AccordionItem
                        marginBottom={'24px'}
                        p={'20px 16px'}
                        borderColor={'#D9DBE9'}
                        bg={'#FFF'}
                        border={'1px solid #D9DBE9'}
                      >
                        <h2>
                          <AccordionButton _hover={{ background: 'white' }}>
                            <Flex w={'100%'} mb={'4px'} justify={'space-between'} align={'center'}>
                              <Flex direction={'column'} gap={'16px'}>
                                <Flex direction={'column'} gap={'4px'}>
                                  <Text textAlign={'start'} fontSize={'17px'} fontWeight={600}>
                                    {biller_item.name}
                                  </Text>
                                  {!isCurrentOpen &&
                                    biller_item.mids.length > 0 &&
                                    biller_item.mids.map((mid_item: any, midIndex: number) => {
                                      if (mid_item.merchant_mid[0].is_active) {
                                        return (
                                          <Flex
                                            key={midIndex}
                                            w={'fit-content'}
                                            justify={'space-between'}
                                            align={'center'}
                                            rounded={'sm'}
                                            bg={'#FE6A321A'}
                                            p={'4px 8px'}
                                            gap={'16px'}
                                          >
                                            <Text fontWeight={300} fontSize={'xs'}>
                                              Default
                                            </Text>
                                            <Flex direction={'column'} justify={'start'}>
                                              <Text
                                                textAlign={'start'}
                                                fontWeight={600}
                                                color={'#7E8587'}
                                                fontSize={'xs'}
                                              >
                                                {mid_item.name}
                                              </Text>
                                              <Text
                                                fontWeight={500}
                                                color={'#FE6A32'}
                                                fontSize={'10px'}
                                              >
                                                {mid_item.mid}
                                              </Text>
                                            </Flex>
                                          </Flex>
                                        );
                                      }
                                    })}
                                  {!isCurrentOpen && biller_item.mids.length === 0 && (
                                    <Text
                                      rounded={'sm'}
                                      py={'4px'}
                                      px={'8px'}
                                      bg={'#EFF6F7'}
                                      color={'#7E8587'}
                                      fontWeight={400}
                                      fontSize={'12px'}
                                    >
                                      This biller does not have any registered MID. Please register
                                      a MID before proceeding with the setup
                                    </Text>
                                  )}
                                </Flex>
                                {!isCurrentOpen && biller_item.mids.length > 0 && (
                                  <Flex gap={'8px'} align={'center'}>
                                    <Text fontWeight={300} color={'#7E8587'} fontSize={'12px'}>
                                      MID :
                                    </Text>
                                    {biller_item.mids.map((item: MIDList, midIndex: number) => {
                                      return (
                                        <Text
                                          key={midIndex}
                                          bg={'#EFF6F7'}
                                          px={'8px'}
                                          py={'4px'}
                                          rounded={'sm'}
                                          color={'#7E8587'}
                                          fontSize={'xs'}
                                          fontWeight={600}
                                        >
                                          {item.name}
                                        </Text>
                                      );
                                    })}
                                  </Flex>
                                )}
                              </Flex>
                              <AccordionIcon />
                            </Flex>
                          </AccordionButton>
                        </h2>
                        <AccordionPanel pb={4}>
                          <Grid gap={'16px'} templateColumns={'repeat(3, 1fr)'} mb={'16px'}>
                            {biller_item.mids.map((item: MIDList, midIndex: number) => {
                              return (
                                <CardBiller
                                  key={midIndex}
                                  applyMID={applyMID}
                                  pgId={biller_item.id}
                                  {...item}
                                />
                              );
                            })}
                          </Grid>
                          <AButton
                            border={'1px solid #8080808C'}
                            p={'8px 16px'}
                            rounded={'lg'}
                            bg={'white'}
                            onClick={() => {
                              setSelectedBiller({
                                pgId: Number(biller_item.id),
                                pgName: biller_item.name,
                              });
                              setAssignModal(true);
                            }}
                          >
                            <Flex gap={'8px'} align={'center'}>
                              <img src="/icons/icon-gray-add.svg" alt="Add Biller" />
                              <Text fontWeight={400} color={'#7E8587'} fontSize={'12px'}>
                                Assign MID
                              </Text>
                            </Flex>
                          </AButton>
                        </AccordionPanel>
                      </AccordionItem>
                      {selectedBiller && (
                        <ModalAssignMID
                          isOpen={isAssignModal}
                          setIsOpen={setAssignModal}
                          setConfirm={confirmAssign}
                          pgId={selectedBiller.pgId}
                          pgName={selectedBiller.pgName}
                          merchantId={Number(id)}
                          setMidList={setListMid}
                        />
                      )}
                      {modalConfirm({
                        isOpen: isConfirm,
                        setIsOpen: setIsConfirm,
                        proceedAssign,
                        listMid,
                        setListMid,
                        setSelectedBiller,
                      })}
                    </React.Fragment>
                    // HAPUS </Accordion> di sini
                  );
                })}
              </Accordion>
              {/* TUTUP ACCORDION DI SINI */}
            </InfiniteScroll>
          </Flex>
        )}
      </Flex>
    </Flex>
  );
}

function modalConfirm({
  isOpen,
  setIsOpen,
  proceedAssign,
  listMid,
  setListMid,
  setSelectedBiller,
}: {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
  proceedAssign: () => void;
  listMid: string[];
  setListMid: (val: any) => void;
  setSelectedBiller: (val: any) => void;
}) {
  const handleClose = () => {
    setIsOpen(false);
    setListMid([]);
    setSelectedBiller(null);
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose}>
      <ModalOverlay></ModalOverlay>
      <ModalContent>
        <ModalBody p={'40px'}>
          <Text fontWeight={800} color={'#6E7191'} fontSize={'24px'}>
            Assign MID
          </Text>
          <Text fontWeight={300} color={'#2B2B2B'} fontSize={'17px'}>
            You are about to add MID{' '}
            {listMid.map((item: string, index: number) => {
              if (index === listMid.length - 1) {
                return (
                  <span key={item} style={{ fontWeight: 700 }}>
                    {item}
                  </span>
                );
              }
              return (
                <span key={item} style={{ fontWeight: 700 }}>
                  {item},{' '}
                </span>
              );
            })}{' '}
            for this merchant. Are you sure you want to proceed?
          </Text>
        </ModalBody>
        <ModalFooter>
          <Flex w={'100%'} justify={'start'} gap={'30px'} flexWrap={'nowrap'}>
            <AButton bg={'#FF3355'} color={'white'} onClick={handleClose} w={'50%'}>
              Cancel
            </AButton>
            <AButton
              bg={'white'}
              color={'#7E8587'}
              border={'1px'}
              borderColor={'#7E8587'}
              _hover={{
                color: '#0085E4',
                bg: '#FFFF',
                border: '1px',
                borderColor: '#0085E4',
              }}
              onClick={() => proceedAssign()}
              w={'50%'}
            >
              Yes, Proceed
            </AButton>
          </Flex>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
