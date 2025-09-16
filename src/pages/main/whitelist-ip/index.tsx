import { AButton } from '@/components/button/AButton';
import { PageStep } from '@/components/page-step/PageStep';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { TemplateAuth } from '@/template-auth';
import { IPagination } from '@/util';
import { Box, Divider, Flex, Grid, Image, Text, Modal, ModalOverlay, ModalContent, ModalHeader, ModalFooter, ModalBody, ModalCloseButton } from '@chakra-ui/react';
import axios from 'axios';
import { Admin } from 'data-design/src/entity/Admin.entity';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../cookies.util';
import { AddIPModal } from '@/components/modal/kind/AddIPModal';
import { EditIPModal } from '@/components/modal/kind/EditIPModal';

export const getServerSideProps = generateGetServerSideProps('admin');

export default function(props: WithAdminPageProps) {
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [list_admin, setListAdmin] = useState<IPagination<Admin>>({
    total: 0,
    data: []
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(list_admin.total / limit);
  const [q, setQ] = useState<string>('');
  const [isAddIPModalOpen, setIsAddIPModalOpen] = useState<boolean>(false);
  const [isEditIPModalOpen, setIsEditIPModalOpen] = useState<boolean>(false);
  const [selectedIP, setSelectedIP] = useState<string>('');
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

  async function getListAdmin() {
    setLoading(true);
    try {
      setListAdmin((await axios.get('/admin', {
        params: {
          limit,
          offset: page * limit
        }
      })).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  function handleQueryChange(query: string){
      return ''
  }

  useEffect(() => {
    getListAdmin();
  }, [page, limit]);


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
          gap={'16px'}>
            <Flex direction={'row'} justify={'space-between'}>
                <TableSearchFilter
                    query={q}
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
            <Grid
                templateColumns={'repeat(2, 1fr)'}
                gap={'16px'}
                justifyItems={'center'}
            >
                {
                    Array(2).fill(0).map((_, index) => {
                        return <Flex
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
                                <Text fontWeight={'600'}>192.168.1.1</Text>
                                <AButton 
                                  bg={'transparent'} 
                                  color={'#0085E4'} 
                                  onClick={() => {
                                    setSelectedIP('192.168.1.1');
                                    setSelectedIPData({
                                      ip: '192.168.1.1',
                                      is_cash_in: true,
                                      is_cash_out: true,
                                      is_rate_limit: false,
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
                                    <AButton rounded={'md'} bg={'#06C2701A'} color={'#06C270'}>Cash In</AButton>
                                    <AButton rounded={'md'} bg={'#06C2701A'} color={'#06C270'}>Cash Out</AButton>
                                    <AButton rounded={'md'} bg={'#F5DEE3'} color={'#E70000'}>Rate Limit</AButton>
                                </Flex>
                            </Flex>
                        </Flex>
                    })
                }
            </Grid>
        </Flex>
      </Flex>
      <Modal isOpen={isAddIPModalOpen} onClose={() => setIsAddIPModalOpen(false)}>
        <ModalOverlay />
        <ModalContent>
          <ModalBody p={'40px'}>
            <AddIPModal onClose={() => setIsAddIPModalOpen(false)} />
          </ModalBody>
        </ModalContent>
      </Modal>
      <Modal isOpen={isEditIPModalOpen} onClose={() => setIsEditIPModalOpen(false)}>
        <ModalOverlay />
        <ModalContent>
          <ModalBody p={'40px'}>
            <EditIPModal data={selectedIPData} onClose={() => setIsEditIPModalOpen(false)} />
          </ModalBody>
        </ModalContent>
      </Modal>
    </TemplateAuth>
  );
}
