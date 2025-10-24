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
    Checkbox
} from "@chakra-ui/react";
import { CardBiller } from "./CardBiller";
import { useEffect, useState } from "react";
import { AButton } from "@/components/button/AButton";
import InfiniteScroll from "react-infinite-scroll-component";

interface CardItem {
    biller_name?: string;
    biller_id?: string;
    is_default?: boolean;
}

export function TabMidBiller() {
  const [isOpen, setIsOpen] = useState(false);
  const [biller, setBiller] = useState([
    {
        pg_biller_name: 'Paylabs X TGN',
        biller: [
            {
                biller_name: 'Biller 1',
                biller_id: '011263S00013',
                is_default: true,
            },
            {
                biller_name: 'Biller 2',
                biller_id: '011263S00013',
                is_default: false,
            },
            {
                biller_name: 'Biller 3',
                biller_id: '011263S00013',
                is_default: false,
            },
            {
                biller_name: 'Biller 4',
                biller_id: '011263S00013',
                is_default: false,
            },
            {
                biller_name: 'Biller 5',
                biller_id: '011263S00013',
                is_default: false,
            }
        ]
    },
    {
        pg_biller_name: 'Paylabs X MLS',
        biller: [
            {
                biller_name: 'Biller 6',
                biller_id: '011263S00013',
                is_default: false,
            },
            {
                biller_name: 'Biller 7',
                biller_id: '011263S00013',
                is_default: false,
            }
        ]
    },
    {
        pg_biller_name: 'Paylabs X RSD',
        biller: []
    },
    {
        pg_biller_name: 'Paylabs X RSD',
        biller: []
    },
    {
        pg_biller_name: 'Paylabs X RSD',
        biller: []
    },
  ]);
  const [loading, setLoading] = useState<boolean>(false);
  const [pagination, setPagination] = useState({
    limit: 5,
    offset: 0
  })
  const [hasMore, setHasMore] = useState(biller.length === pagination.limit);
  const [isAssignModal, setAssignModal] = useState(false);
  const [isConfirm, setIsConfirm] = useState(false);

  const fetchMoreData = () => {
    const newOffset = pagination.offset + pagination.limit;
    const response = [
        {
            pg_biller_name: 'Paylabs X RSD',
            biller: []
        },
        {
            pg_biller_name: 'Paylabs X RSD',
            biller: []
        },
        {
            pg_biller_name: 'Paylabs X RSD',
            biller: []
        },
        {
            pg_biller_name: 'Paylabs X RSD',
            biller: []
        },
    ];
    setBiller([...biller, ...response]);
    setHasMore(response.length === pagination.limit);
    setPagination(
        {
            ...pagination,
            offset: newOffset
        }
    );
  }

  useEffect(() => {
    console.log(isOpen)
  }, [isOpen]);

  return (
    <Flex direction={'column'} gap={'24px'} px={'24px'}>
        {modalAssignMID({ isOpen: isAssignModal, setIsOpen: setAssignModal, setConfirm: setIsConfirm })}
        {modalConfirm({ isOpen: isConfirm, setIsOpen: setIsConfirm })}
      <Text fontWeight={700} color={'#555770'}>Biller Active</Text>
      <Flex 
        direction={'column'} 
        gap={'16px'}
        maxHeight={"calc(70vh)"}
        overflow={'auto'}
        id="scrollableDiv"
    >
        {
            loading ? <Flex justify={'center'}>
                <Spinner />
            </Flex> : <Flex direction={'column'}>
                <InfiniteScroll
                    dataLength={biller.length}
                    next={fetchMoreData}
                    hasMore={hasMore}
                    loader={<h4>Loading ....</h4>}
                    scrollableTarget="scrollableDiv"
                >
                    <Accordion 
                        allowToggle
                        onChange={(index) => setIsOpen(index === 0)}
                    >
                        {
                            biller.map((biller_item: any, index: number) => {
                                return <AccordionItem
                                    key={index}
                                    marginBottom={'24px'}
                                    p={'20px 16px'}
                                    borderColor={'#D9DBE9'}
                                    bg={'#FFF'}
                                    border={'1px solid #D9DBE9'}
                                >
                                    <h2>
                                        <AccordionButton _hover={{ background: "white" }} >
                                            <Flex w={'100%'} mb={'4px'} justify={'space-between'} align={'center'}>
                                                <Flex direction={'column'} gap={'16px'}>
                                                    <Flex direction={'column'} gap={'4px'}>
                                                        <Text textAlign={'start'} fontSize={'17px'} fontWeight={600}>{ biller_item.pg_biller_name }</Text>
                                                        { !isOpen && biller_item.biller.length > 0 ? <Flex w={'fit-content'} justify={'space-between'} align={'center'} rounded={'sm'} bg={'#FE6A321A'} p={'4px 8px'} gap={'16px'}>
                                                            <Text fontWeight={300} fontSize={'xs'}>Default</Text>
                                                            <Flex direction={'column'}>
                                                                <Text fontWeight={600} color={'#7E8587'} fontSize={'xs'}>John Doe</Text>
                                                                <Text fontWeight={500} color={'#FE6A32'} fontSize={'10px'}>011263S00013</Text>
                                                            </Flex>
                                                        </Flex> : <Text rounded={'sm'} py={'4px'} px={'8px'} bg={'#EFF6F7'} color={'#7E8587'} fontWeight={400} fontSize={'12px'}>
                                                            This biller does not have any registered MID. Please register a MID before proceeding with the setup
                                                        </Text> }
                                                    </Flex>
                                                    {
                                                        !isOpen && biller_item.biller.length > 0 && <Flex gap={'8px'} align={'center'}>
                                                            <Text fontWeight={300} color={'#7E8587'} fontSize={'12px'}>MID :</Text>
                                                            {
                                                                biller_item.biller.map((item: CardItem, index: number) => {
                                                                    return <Text key={index} bg={'#EFF6F7'} px={'8px'} py={'4px'} rounded={'sm'} color={'#7E8587'} fontSize={'xs'} fontWeight={600}>
                                                                        {item.biller_name}
                                                                    </Text>
                                                                })
                                                            }
                                                        </Flex>
                                                    }
                                                </Flex>
                                                <AccordionIcon />
                                            </Flex>
                                        </AccordionButton>
                                    </h2>
                                    <AccordionPanel pb={4}>
                                        <Grid gap={'16px'} templateColumns={'repeat(3, 1fr)'} mb={'16px'}>
                                            {
                                                biller_item.biller.map((item: CardItem, index: number) => {
                                                    return <CardBiller key={index} { ...item } />
                                                })
                                            }
                                        </Grid>
                                        <AButton border={'1px solid #8080808C'} p={'8px 16px'} rounded={'lg'} bg={'white'} onClick={() => setAssignModal(true)}>
                                            <Flex gap={'8px'} align={'center'}>
                                                <img src="/icons/icon-gray-add.svg" alt="Add Biller" />
                                                <Text fontWeight={400} color={'#7E8587'} fontSize={'12px'}>Assign MID</Text>
                                            </Flex>
                                        </AButton>
                                    </AccordionPanel>
                                </AccordionItem>
                            })
                        }
                    </Accordion>
                </InfiniteScroll>
            </Flex>
        }
      </Flex>
    </Flex>
  );
}

function modalAssignMID({ isOpen, setIsOpen, setConfirm }: { isOpen: boolean, setIsOpen: (val: boolean) => void, setConfirm: (val: boolean) => void }) {
    return (
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <ModalOverlay></ModalOverlay>
        <ModalContent>
          <ModalHeader
            borderBottom={'1px'}
            borderColor={'#D9DBE9'}
          >
            <Flex direction={'column'} gap={'4px'}>
                <Text fontSize={'20px'} fontWeight={800} color={'#555770'}>Paylabs X PGN</Text>
                <Text fontSize={'16px'} fontWeight={300} color={'#7E8587'}>The MID(s) that have been registered this biller</Text>
            </Flex>
          </ModalHeader>
          <ModalBody p={'40px'}>
            <Flex direction={'column'} gap={'16px'}>
                <Flex align={'center'} gap={'10px'}>
                    <Checkbox  />
                    <Flex direction={'column'} gap={'4px'}>
                        <Text fontWeight={600} color={'#7E8587'}>Martin</Text>
                        <Text fontWeight={600} color={'#0085E4'} fontSize={'xs'}>011263S00019</Text>
                    </Flex>
                </Flex>
                <Flex align={'center'} gap={'10px'}>
                    <Checkbox  />
                    <Flex direction={'column'} gap={'4px'}>
                        <Text fontWeight={600} color={'#7E8587'}>Martin</Text>
                        <Text fontWeight={600} color={'#0085E4'} fontSize={'xs'}>011263S00019</Text>
                    </Flex>
                </Flex>
                <Flex align={'center'} gap={'10px'}>
                    <Checkbox  />
                    <Flex direction={'column'} gap={'4px'}>
                        <Text fontWeight={600} color={'#7E8587'}>Martin</Text>
                        <Text fontWeight={600} color={'#0085E4'} fontSize={'xs'}>011263S00019</Text>
                    </Flex>
                </Flex>
                <Flex align={'center'} gap={'10px'}>
                    <Checkbox  />
                    <Flex direction={'column'} gap={'4px'}>
                        <Text fontWeight={600} color={'#7E8587'}>Martin</Text>
                        <Text fontWeight={600} color={'#0085E4'} fontSize={'xs'}>011263S00019</Text>
                    </Flex>
                </Flex>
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
                onClick={() => setIsOpen(false)}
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
                    setIsOpen(false);
                    setConfirm(true);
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
function modalConfirm({ isOpen, setIsOpen }: { isOpen: boolean, setIsOpen: (val: boolean) => void }) {
    return (
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <ModalOverlay></ModalOverlay>
        <ModalContent>
          <ModalBody p={'40px'}>
            <Text fontWeight={800} color={'#6E7191'} fontSize={'24px'}>Assign MID</Text>
            <Text fontWeight={300} color={'#2B2B2B'} fontSize={'17px'}>You are about to add MID <span style={{ fontWeight: 700 }}>2011263S00019</span>, <span style={{ fontWeight: 700 }}>2011263S00019</span> for this merchant. Are you sure you want to proceed?</Text>
          </ModalBody>
          <ModalFooter>
            <Flex w={'100%'} justify={'start'} gap={'30px'} flexWrap={'nowrap'}>
              <AButton
                bg={'#FF3355'}
                color={'white'}
                onClick={() => setIsOpen(false)}
                w={'50%'}
              >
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
                onClick={() => setIsOpen(false)}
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