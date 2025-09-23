import { AButton } from '@/components/button/AButton';
import { PageStep } from '@/components/page-step/PageStep';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { TemplateAuth } from '@/template-auth';
import { defaultErrorToastProps, IPagination } from '@/util';
import { useToast, Divider, Flex, Grid, Image, Text, Modal, ModalOverlay, ModalContent, ModalHeader, ModalFooter, ModalBody, ModalCloseButton, Icon } from '@chakra-ui/react';
import axios from 'axios';
import { WhitelistIP } from 'data-design/src/entity/WhitelistIP.entity';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../cookies.util';
import { AddIPModal } from '@/components/modal/kind/AddIPModal';
import { EditIPModal } from '@/components/modal/kind/EditIPModal';
import InfiniteScroll from 'react-infinite-scroll-component';

export const getServerSideProps = generateGetServerSideProps('whitelist-ip');

export default function(props: WithAdminPageProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [whitelist, setWhitelist] = useState<IPagination<WhitelistIP>>({
    total: 0,
    data: []
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(whitelist.total / limit);
  const [ip, setIP] = useState<string>('');
  const [isAddIPModalOpen, setIsAddIPModalOpen] = useState<boolean>(false);
  const [isEditIPModalOpen, setIsEditIPModalOpen] = useState<boolean>(false);
  const [isConfirmCreate, setIsConfirmCreate] = useState<boolean>(false);
  const [selectedIP, setSelectedIP] = useState<number>();
  const [selectedIPData, setSelectedIPData] = useState<{
    ip: string;
    is_cash_in: boolean;
    is_cash_out: boolean;
    is_rate_limit: boolean;
  }>({
    ip: '',
    is_cash_in: false,
    is_cash_out: false,
    is_rate_limit: false,
  });
  const [ipCreateData, setIPCreateData] = useState<any>({});
  const [hasMore, setHasMore] = useState<boolean>(whitelist.data.length === limit);
  const toast = useToast();

  async function getWhitelistIP() {
    setLoading(true);
    try {
      const response = (await axios.get('/whitelist-ip', {
        params: {
          limit,
          offset: 0,
          ip
        }
      })).data
      setWhitelist({
        total: response.total,
        data: response.data,
      });
      setHasMore(response.data.length === limit);
    } catch (err: any) {
      toast({
        description: err.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoading(false);
    }
  }

  async function fetchMoreData() {
    console.log("test")
    console.log(page)
    
    try {
      const morePage = page + 1;
      const response = (await axios.get('/whitelist-ip', {
        params: {
          limit,
          offset: morePage * limit,
          ip
        }
      })).data
      if (response.data.length < limit) {
        setWhitelist(prev => ({
          data: [...prev.data, ...response.data],
          total: response.total,
        }));
        setHasMore(false); // No more data to load
        return;
      }
      setWhitelist(prev => ({
        data: [...prev.data, ...response.data],
        total: response.total,
      }));
      setHasMore(response.data.length === limit);
      setPage(morePage);
    } catch (err: any) {
      toast({
        description: err.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoading(false);
    }
  }

  async function createIP(ip_address: string, whitelistAssign: {flow_type_id: number | undefined}[]) {
    setIPCreateData({
      ip: ip_address,
      whitelistAssign
    });
    setIsConfirmCreate(true);
  }
  
  async function editIP(ip_address: string, whitelistAssign: {flow_type_id: number | undefined}[]) {
    try {
      await axios.put('/whitelist-flow-type', {
        id: selectedIP,
        ip: ip_address,
        whitelistAssign: whitelistAssign.map(x => ({ ...x, ip_id: selectedIP }))
      });
      setIsEditIPModalOpen(false);
      toast({
        title: 'Success',
        description: 'IP address updated',
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top'
      });
      getWhitelistIP();
    } catch (err: any) {
      toast({
        description: err.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
        setLoading(false);
    }
  }

  async function confirmCreate() {
    try {
      await axios.post('/whitelist-flow-type', ipCreateData);
      setIsAddIPModalOpen(false);
      setIsConfirmCreate(false);
      toast({
        title: 'Success',
        description: 'IP address updated',
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top'
      });
      getWhitelistIP();
    } catch (err: any) {
      toast({
        description: err.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
        setLoading(false);
    }
  }

  function handleQueryChange(query: string){
    setIP(query);
    return ''
  }

  useEffect(() => {
    setPage(0)
    getWhitelistIP();
  }, [limit, ip]);

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex 
        direction={'column'}
        gap={'20px'}>
        <PageStep 
          items={[{
            label: 'Whitelist IP'
          }]} />
        <Flex
          justify={'start'}>
          <Text 
            fontSize={'1.9em'}
            fontWeight={900}>
            Whitelist IP
          </Text>
        </Flex>
        <Flex 
          borderRadius={'12px'}
          bg={'#FFF'}
          p={'18px'}
          direction={'column'}
          gap={'16px'}
          maxHeight={"calc(70vh)"}
          overflow={'auto'}
        >
          <Flex direction={'row'} justify={'space-between'}>
            <TableSearchFilter
                query={ip}
                onQueryChange={handleQueryChange}
                disabledDateFilter={true}
                placeholder="Search "
                tooltipText="Search by name, description, ip, device, browser"
            />
            <AButton
                bg={'#0085E4'}
                rounded={'full'}
                px={'16px'}
                py={'8px'}
                onClick={() => setIsAddIPModalOpen(true)}
            >
                <Text color={'#FFFF'}>Add IP Address</Text>
            </AButton>
          </Flex>
          <Flex 
            direction={'column'}
            w={'100%'} 
            maxHeight={"calc(70vh)"}
            overflow={'auto'}
            id="scrollableDiv"
          >
            <Flex direction={'column'}>
              <InfiniteScroll
                dataLength={whitelist.data.length}
                next={fetchMoreData}
                hasMore={hasMore}
                loader={<h4>Loading...</h4>}
                scrollThreshold={0.9}
                scrollableTarget="scrollableDiv"
              >
                <Grid
                  templateColumns={'repeat(2, 1fr)'}
                  gap={'16px'}
                >
                  {
                    whitelist.data.map((item, index) => {
                      return <Flex
                          key={index}
                          w={'100%'}
                          p={'16px'}
                          direction={'column'}
                          gap={'10px'}
                          rounded={'lg'}
                          border={'solid 1px #D7E1E4'}
                      >
                          <Flex
                              direction={'row'}
                              justify={'space-between'}
                          >
                              <Text fontWeight={'600'}>{item.ip}</Text>
                              <AButton 
                                bg={'transparent'}
                                color={'#0085E4'}
                                onClick={() => {
                                  const is_cash_in = item.whitelist_flow_types.find(val => val.flowType.code === "CASH_IN");
                                  const is_cash_out = item.whitelist_flow_types.find(val => val.flowType.code === "CASH_OUT");
                                  const is_rate_limit = item.whitelist_flow_types.find(val => val.flowType.code === "RATE_LIMIT");
                                  setSelectedIP(item.id);
                                  setSelectedIPData({
                                    ip: item.ip,
                                    is_cash_in: is_cash_in?.flowType.code === "CASH_IN" || false,
                                    is_cash_out: is_cash_out?.flowType.code === "CASH_OUT" || false,
                                    is_rate_limit: is_rate_limit?.flowType.code === "RATE_LIMIT" || false,
                                  });
                                  setIsEditIPModalOpen(true);
                                }}
                                w={'fit-content'} h={'fit-content'} p={'0px'}>Edit</AButton>
                          </Flex>
                          <Divider />
                          <Flex
                              direction={'column'}
                              gap={'8px'}
                          >
                              <Text 
                                  color={'#7E8587'} 
                                  fontWeight={'400'} 
                                  fontSize={'15px'}
                              >
                                  Access Service
                              </Text>
                              <Flex 
                                  direction={'row'}
                                  gap={'10px'}
                              >
                                  {
                                    ['CASH_IN', 'CASH_OUT', 'RATE_LIMIT'].map((value, index) => {
                                      const type = item.whitelist_flow_types.find(x => x.flowType.code === value);
                                      function capitalizeFirstLetter(val: string): any {
                                          const word = val.toLowerCase();
                                          const rewrite = word.split('_');
                                          return rewrite.map(x => x.charAt(0).toUpperCase() + String(x).slice(1)).join(' ');
                                      }
                                      return <AButton key={index} rounded={'md'} py={'4px'} px={'8px'} bg={type ? '#06C2701A' : '#F5DEE3'} color={type ? '#06C270' : '#E70000'}>
                                        <Flex gap={'10px'} alignItems={'center'}>
                                          <Text fontSize={'15px'}>{capitalizeFirstLetter(value)}</Text>
                                          {
                                            type ? <IconCheck /> : <IconCross />
                                          }
                                        </Flex>
                                      </AButton>
                                    })
                                  }
                              </Flex>
                          </Flex>
                      </Flex>
                    })
                  }
                </Grid>
              </InfiniteScroll>
            </Flex>
          </Flex>
        </Flex>
      </Flex>
      <Modal isOpen={isAddIPModalOpen} onClose={() => setIsAddIPModalOpen(false)}>
        <ModalOverlay />
        <ModalContent>
          <ModalBody p={'40px'}>
            <AddIPModal onClose={() => setIsAddIPModalOpen(false)} createIP={createIP} />
          </ModalBody>
        </ModalContent>
      </Modal>
      <Modal isOpen={isEditIPModalOpen} onClose={() => setIsEditIPModalOpen(false)}>
        <ModalOverlay />
        <ModalContent>
          <ModalBody p={'40px'}>
            <EditIPModal data={selectedIPData} onClose={() => setIsEditIPModalOpen(false)} editIP={editIP}/>
          </ModalBody>
        </ModalContent>
      </Modal>
      <Modal isOpen={isConfirmCreate} onClose={() => setIsConfirmCreate(false)}>
        <ModalOverlay />
        <ModalContent>
        <ModalHeader>Add New Whitelist</ModalHeader>
          <ModalBody p={'20px'}>
            <Text fontSize={'16px'} textAlign={'center'}>You want Add the IP Address  192.168.1.1. Are you sure you want to proceed with this IP Address?</Text>
          </ModalBody>
        <ModalFooter w={'full'}>
          <Flex gap={'24px'} w={'full'}>
            <AButton 
              py={'13px'} 
              w={'100%'} 
              textAlign={'center'} 
              bg={'transparent'} 
              border={'1px'} 
              borderColor={'#8080808C'} 
              color={'#8080808C'}
              onClick={() => setIsConfirmCreate(false)}
            >
              Cancel
            </AButton>
            <AButton py={'13px'} w={'100%'} textAlign={'center'} onClick={() => confirmCreate()}>
              Yes, Submit
            </AButton>
          </Flex>
        </ModalFooter>
        </ModalContent>
      </Modal>
    </TemplateAuth>
  );
}

const IconCheck = () => {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path fillRule="evenodd" clipRule="evenodd" d="M13.6997 4.18927C14.0097 4.46327 14.0387 4.93727 13.7647 5.24927L8.0147 11.7493C7.9483 11.8244 7.86751 11.8854 7.77713 11.9287C7.68674 11.972 7.58859 11.9968 7.48847 12.0016C7.38835 12.0063 7.28829 11.991 7.1942 11.9564C7.10012 11.9218 7.01392 11.8687 6.9407 11.8003L3.1907 8.30027C3.04644 8.16431 2.96186 7.97678 2.95547 7.77865C2.94907 7.58052 3.02138 7.38792 3.15657 7.24295C3.29177 7.09797 3.47886 7.01242 3.67695 7.00498C3.87504 6.99755 4.06802 7.06884 4.2137 7.20327L7.4037 10.1733L12.6437 4.25327C12.709 4.17936 12.7883 4.11907 12.877 4.07584C12.9656 4.03262 13.062 4.00731 13.1604 4.00136C13.2589 3.99542 13.3576 4.00896 13.4508 4.0412C13.544 4.07344 13.63 4.12376 13.7037 4.18927H13.6997Z" fill="#06C270"/>
  </svg>
}

const IconCross = () => {
  return <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8.99961 10.0516L5.32461 13.7266C5.18711 13.8641 5.01211 13.9328 4.79961 13.9328C4.58711 13.9328 4.41211 13.8641 4.27461 13.7266C4.13711 13.5891 4.06836 13.4141 4.06836 13.2016C4.06836 12.9891 4.13711 12.8141 4.27461 12.6766L7.94961 9.00156L4.27461 5.32656C4.13711 5.18906 4.06836 5.01406 4.06836 4.80156C4.06836 4.58906 4.13711 4.41406 4.27461 4.27656C4.41211 4.13906 4.58711 4.07031 4.79961 4.07031C5.01211 4.07031 5.18711 4.13906 5.32461 4.27656L8.99961 7.95156L12.6746 4.27656C12.8121 4.13906 12.9871 4.07031 13.1996 4.07031C13.4121 4.07031 13.5871 4.13906 13.7246 4.27656C13.8621 4.41406 13.9309 4.58906 13.9309 4.80156C13.9309 5.01406 13.8621 5.18906 13.7246 5.32656L10.0496 9.00156L13.7246 12.6766C13.8621 12.8141 13.9309 12.9891 13.9309 13.2016C13.9309 13.4141 13.8621 13.5891 13.7246 13.7266C13.5871 13.8641 13.4121 13.9328 13.1996 13.9328C12.9871 13.9328 12.8121 13.8641 12.6746 13.7266L8.99961 10.0516Z" fill="#E70000"/>
  </svg>
}
