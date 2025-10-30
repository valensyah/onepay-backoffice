import { AButton } from "@/components/button/AButton";
import { defaultSuccessToastProps, defaultErrorToastProps } from "@/util";
import { useToast, Modal, ModalOverlay, ModalContent, ModalHeader, Flex, ModalBody, Checkbox, ModalFooter, Text } from "@chakra-ui/react";
import axios from "axios";
import { MIDList } from "data-design/src/entity/MIDList.entity";
import { useState, useEffect } from "react";
import InfiniteScroll from "react-infinite-scroll-component";

export function ModalAssignMID(props: { isOpen: boolean, setIsOpen: (val: boolean) => void, setConfirm: (val: { pgId: number, merchantId: number, midIds: number[] }) => void, pgId: number, pgName: string, merchantId: number, setMidList: (val: any) => void }) {
    const [mids, setMids] = useState<any>([]);
    const [selectedMids, setSelectedMids] = useState<number[]>([]);
    const Toast = useToast();
    const [pagination, setPagination] = useState({
        limit: 10,
        offset: 0
    })
    const [hasMore, setHasMore] = useState(mids.length === pagination.limit);
    const getMIDs = async () => {
        try {
            const response = (await axios.get(`mid/${props.pgId}`, {
                params: {
                    limit: 10,
                    offset: 0,
                    search: '',
                }
            })).data
            setMids(response.data);
        } catch (error: any) {
            Toast({
                description: error.response?.message || error.response.data.toString(),
                ...defaultErrorToastProps
            });
        }
    }

    const fetchMoreData = async () => {
        try {
            const newOffset = pagination.offset + pagination.limit;
            const response = (await axios.get(`mid/${props.pgId}`, {
                params: {
                    limit: 10,
                    offset: 0,
                    search: '',
                }
            })).data
            setMids(response.data);
            if (response.data.length < pagination.limit) {
                setHasMore(false);
                return;
            }
        
            setMids([...mids, ...response.data]);
            setHasMore(response.data.length === pagination.limit);
            setPagination(
                {
                    ...pagination,
                    offset: newOffset
                }
            );
        } catch (error: any) {
            Toast({
                description: error.response?.message || error.response.data.toString(),
                ...defaultErrorToastProps
            });
        }
    }

    useEffect(() => {
        getMIDs();
    }, [])

    return (
        <Modal isOpen={props.isOpen} onClose={() => {
            props.setIsOpen(false)
            props.setMidList([])
        }}>
            <ModalOverlay></ModalOverlay>
            <ModalContent>
                <ModalHeader
                    borderBottom={'1px'}
                    borderColor={'#D9DBE9'}
                >
                    <Flex direction={'column'} gap={'4px'}>
                        <Text fontSize={'20px'} fontWeight={800} color={'#555770'}>{props.pgName}</Text>
                        <Text fontSize={'16px'} fontWeight={300} color={'#7E8587'}>The MID(s) that have been registered this biller</Text>
                    </Flex>
                </ModalHeader>
                <ModalBody p={'40px'}>
                    <Flex
                        direction={'column'}
                        gap={'16px'}
                        maxHeight={"230px"}
                        overflow={'auto'}
                        id="scrollableDiv"
                    >
                        <Flex direction={'column'} gap={'16px'}>
                            <InfiniteScroll
                                dataLength={mids.length}
                                next={fetchMoreData}
                                hasMore={hasMore}
                                loader={<h4>Loading ....</h4>}
                                scrollableTarget="scrollableDiv"
                            >
                                {
                                    mids.map((item: MIDList, index: number) => {
                                        return (
                                            <Flex key={index} align={'center'} gap={'10px'}>
                                                <Checkbox isChecked={selectedMids.includes(item.id)} onChange={() => {
                                                    setSelectedMids(prev => prev.includes(item.id) ? prev.filter(id => id !== item.id) : [...prev, item.id])
                                                    props.setMidList((prev: any) => prev.includes(item.mid) ? prev.filter((mid: any) => mid !== item.mid) : [...prev, item.mid])
                                                }} />
                                                <Flex direction={'column'} gap={'4px'}>
                                                    <Text fontWeight={600} color={'#7E8587'}>{item.name}</Text>
                                                    <Text fontWeight={600} color={'#0085E4'} fontSize={'xs'}>{item.mid}</Text>
                                                </Flex>
                                            </Flex>
                                        )
                                    })
                                }
                            </InfiniteScroll>
                        </Flex>
                    </Flex>
                    <Flex direction={'column'} gap={'16px'}>
                    </Flex>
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
                            onClick={() => { 
                                props.setIsOpen(false)
                                props.setMidList([])
                            }}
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
                                props.setIsOpen(false);
                                props.setConfirm({
                                    pgId: props.pgId,
                                    merchantId: props.merchantId,
                                    midIds: selectedMids,
                                });
                            }}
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