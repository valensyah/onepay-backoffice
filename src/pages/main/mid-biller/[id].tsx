import { AButton } from '@/components/button/AButton';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { defaultErrorToastProps, defaultSuccessToastProps, IPagination } from '@/util';
import axios from 'axios';
import {
  Badge, Flex, Link, Text, useToast,
  Portal,
  Popover,
  PopoverBody,
  PopoverContent,
  Box,
  PopoverTrigger,
  Image,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useDisclosure,
  Input,
  FormControl,
  FormLabel,
  FormErrorMessage,
} from '@chakra-ui/react';
import { SendMoneyTransaction as Trx } from 'data-design/src/entity/SendMoneyTransaction.entity';
import moment from 'moment';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../cookies.util';
import { MasterPG } from 'data-design/src/entity/MasterPG.entity';

export const getServerSideProps =
  generateGetServerSideProps('master-pg');

export namespace SendMoneyTransactionData {
  export interface SummaryTransfer {
    total: number;
    volume: number;
  }
}

interface SendMoneyTransaction extends Trx { }

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;

  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const { type } = router.query;
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingSubmit, setLoadingSubmit] = useState<boolean>(false);
  const [multibill, setMultibill] = useState<IPagination<MasterPG>>({
    total: 0,
    data: [],
  });

  const [formData, setFormData] = useState({
    name: '',
    mid: ''
  });

  const [formErrors, setFormErrors] = useState({
    name: '',
    mid: ''
  });

  const { isOpen: isAddModalOpen, onOpen: onAddModalOpen, onClose: onAddModalClose } = useDisclosure();
  const { isOpen: isEditModalOpen, onOpen: onEditModalOpen, onClose: onEditModalClose } = useDisclosure();
  const { isOpen: isConfirmDialogOpen, onOpen: onConfirmDialogOpen, onClose: onConfirmDialogClose } = useDisclosure();
  const { isOpen: isStatusDialogOpen, onOpen: onStatusDialogOpen, onClose: onStatusDialogClose } = useDisclosure();
  const [selectedMid, setSelectedMid] = useState<any>(null);
  const [loadingStatus, setLoadingStatus] = useState<boolean>(false);

  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [queryMerchant, setQueryMerchant] = useState<string>('');

  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate(),
  ]);

  const total_page = Math.ceil(multibill.total / limit);
  const toast = useToast();

  const getMultiBiller = async () => {
    setLoading(true);

    const params = {
      limit,
      offset: page * limit,
      search: queryMerchant,
    };

    try {
      const response = await axios.get(`/mid/${id}`, {
        params,
      });
      setMultibill(response.data);
      if (response.data.data.length === 0) {
        toast({
          description: 'Data tidak ditemukan atau tidak ada transaksi',
          ...defaultErrorToastProps,
        });
      }
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
      setIsLoadedDataInit(true);
    }
  }

  useEffect(() => {
    getMultiBiller();
  }, []);

  useEffect(() => {
    if (isLoadedDataInit) {
      getMultiBiller();
    }
  }, [page]);

  useEffect(() => {
    if (isLoadedDataInit) {
      setPage(0);
      getMultiBiller();
    }
  }, [limit, queryMerchant]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setFormErrors(prev => ({
      ...prev,
      [name]: ''
    }));
  };

  const handleSubmit = async () => {
    let hasErrors = false;
    const errors = {
      name: '',
      mid: ''
    };

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
      hasErrors = true;
    }
    if (!formData.mid.trim()) {
      errors.mid = 'MID is required';
      hasErrors = true;
    }

    if (hasErrors) {
      setFormErrors(errors);
      return;
    }

    setLoadingSubmit(true);
    try {
      const response = await axios.post(`/mid/${id}`, formData);

      if (response.data) {
        toast({
          description: 'MID created successfully',
          ...defaultSuccessToastProps,
        });
        onAddModalClose();
        getMultiBiller();
      }
    } catch (err: any) {
      toast({
        render: () => (
          <Box color="white" p={3} bg="red.500" borderRadius="md">
            {err.response?.data?.message || 'MID already exists Please use a different to set up'}
          </Box>
        ),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingSubmit(false);
    }
  };

  const handleClose = () => {
    setFormData({ name: '', mid: '' });
    setFormErrors({ name: '', mid: '' });
    onAddModalClose();
  };

  const handleEditClick = (mid: any) => {
    setSelectedMid(mid);
    setFormData({
      name: mid.name,
      mid: mid.mid
    });
    onEditModalOpen();
  };

  const handleEditSubmit = async () => {
    onConfirmDialogOpen();
  };

  const handleEditConfirm = async () => {
    let hasErrors = false;
    const errors = {
      name: '',
      mid: ''
    };

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
      hasErrors = true;
    }
    if (!formData.mid.trim()) {
      errors.mid = 'MID is required';
      hasErrors = true;
    }

    if (hasErrors) {
      setFormErrors(errors);
      return;
    }

    setLoadingSubmit(true);
    try {
      const response = await axios.put(`/mid/${id}/${selectedMid.id}`, formData);

      if (response.data) {
        toast({
          description: 'MID updated successfully',
          ...defaultSuccessToastProps,
        });
        onEditModalClose();
        onConfirmDialogClose();
        getMultiBiller();
      }
    } catch (err: any) {
      toast({
        render: () => (
          <Box color="white" p={3} bg="red.500" borderRadius="md">
            {err.response?.data?.message || 'Failed to update MID'}
          </Box>
        ),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingSubmit(false);
    }
  };

  const handleEditClose = () => {
    setFormData({ name: '', mid: '' });
    setFormErrors({ name: '', mid: '' });
    onEditModalClose();
  };

  const handleStatusClick = (mid: any) => {
    setSelectedMid(mid);
    onStatusDialogOpen();
  };

  const handleStatusConfirm = async () => {
    setLoadingStatus(true);
    try {
      const type = selectedMid.status === 'ACTIVE' ? 'BLOCK' : 'ACTIVATE';
      const response = await axios.put(`/mid-action/${id}/${selectedMid.id}`, { type });

      if (response.data) {
        toast({
          description: response.data.message || 'Operation Successfully Executed',
          ...defaultSuccessToastProps,
        });
        onStatusDialogClose();
        getMultiBiller();
      }
    } catch (err: any) {
      toast({
        render: () => (
          <Box color="white" p={3} bg="red.500" borderRadius="md">
            {err.response?.data?.message || 'Failed to change MID status'}
          </Box>
        ),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingStatus(false);
    }
  };

  return (
    <TemplateAuth admin={props.admin}>
      <Modal isOpen={isStatusDialogOpen} onClose={onStatusDialogClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Confirm MID Status Change</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            Are you sure you want to {selectedMid?.status === 'ACTIVE' ? 'block' : 'activate'} this MID?
          </ModalBody>
          <ModalFooter gap={2}>
            <AButton
              onClick={onStatusDialogClose}
              borderWidth="1px"
              variant="outline"
            >
              Cancel
            </AButton>
            <AButton
              onClick={handleStatusConfirm}
              colorScheme="blue"
              isLoading={loadingStatus}
            >
              Yes, Continue
            </AButton>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={isConfirmDialogOpen} onClose={onConfirmDialogClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Do you want to edit the MID?</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            You have edited the MID to {formData.mid}. Are you sure you want to proceed with this change?
          </ModalBody>
          <ModalFooter gap={2}>
            <AButton
              onClick={onConfirmDialogClose}
              borderWidth="1px"
              variant="outline"
            >
              Cancel
            </AButton>
            <AButton
              onClick={handleEditConfirm}
              colorScheme="blue"
              isLoading={loadingSubmit}
            >
              Yes, Continue
            </AButton>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={isEditModalOpen} onClose={handleEditClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Edit MID</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl isInvalid={!!formErrors.name} mb={4}>
              <FormLabel>Name</FormLabel>
              <Input
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter name"
              />
              <FormErrorMessage>{formErrors.name}</FormErrorMessage>
            </FormControl>
            <FormControl isInvalid={!!formErrors.mid} mb={4}>
              <FormLabel>MID</FormLabel>
              <Input
                name="mid"
                value={formData.mid}
                onChange={handleInputChange}
                placeholder="Enter MID"
              />
              <FormErrorMessage>{formErrors.mid}</FormErrorMessage>
            </FormControl>
          </ModalBody>
          <ModalFooter gap={2}>
            <AButton
              onClick={handleEditClose}
              borderWidth="1px"
              variant="outline"
            >
              Cancel
            </AButton>
            <AButton
              onClick={handleEditSubmit}
              isLoading={loadingSubmit}
              colorScheme="blue"
            >
              Save
            </AButton>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={isAddModalOpen} onClose={handleClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Add MID</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl isInvalid={!!formErrors.name} mb={4}>
              <FormLabel>Name</FormLabel>
              <Input
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter name"
              />
              <FormErrorMessage>{formErrors.name}</FormErrorMessage>
            </FormControl>
            <FormControl isInvalid={!!formErrors.mid} mb={4}>
              <FormLabel>MID</FormLabel>
              <Input
                name="mid"
                value={formData.mid}
                onChange={handleInputChange}
                placeholder="Enter MID"
              />
              <FormErrorMessage>{formErrors.mid}</FormErrorMessage>
            </FormControl>
          </ModalBody>
          <ModalFooter gap={2}>
            <AButton
              onClick={handleClose}
              borderWidth="1px"
              variant="outline"
            >
              Cancel
            </AButton>
            <AButton
              onClick={handleSubmit}
              isLoading={loadingSubmit}
              colorScheme="blue"
            >
              Save
            </AButton>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Multi Biller',
              href: '/main',
            },
            {
              label: 'MID Biller',
              href: '/main/mid-biller',
            },
          ]}
        />
        <Flex justify={'space-between'}>
          <Text fontSize={'1.9em'} fontWeight={900}>
            MID Biller
          </Text>
          <AButton borderWidth={'1px'} onClick={onAddModalOpen}>
            Add MID Biller
          </AButton>
        </Flex>
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex p={'12px'} justify={'space-between'} align={'center'}>
              <Flex direction={'column'} gap={'16px'}>
                <Flex direction={'row'} gap={'12px'}>
                  <TableSearchFilter
                    query={queryMerchant}
                    onQueryChange={setQueryMerchant}
                    onDatesChange={setRangeDate}
                    dates={range_date}
                    placeholder={'Search name, MID'}
                    disabledDateFilter={true}
                    clearValue={queryMerchant === ''}
                  />
                </Flex>
              </Flex>
            </Flex>
            <Flex
              borderRadius={'12px'}
              bg={'#FFF'}
              direction={'column'}
              gap={'12px'}
            >
              <XTable
                loading={loading}
                data={{
                  header: [
                    {
                      label: 'No',
                      key: 'id',
                      renderValue(mid) {
                        return mid?.id;
                      },
                    },
                    {
                      label: 'Date Created',
                      key: 'created_at',
                      renderValue(mid) {
                        return mid?.created_at ? moment(mid.created_at).format('DD MMM YYYY, HH:mm:ss') : '';
                      },
                    },
                    {
                      label: 'Name',
                      key: 'name',
                      renderValue(mid) {
                        return mid?.name.toUpperCase();
                      },
                    },
                    {
                      label: 'MID',
                      key: 'mid',
                      renderValue(mid) {
                        return mid?.mid;
                      },
                    },
                    {
                      label: 'PG Status',
                      key: 'pg_status',
                      renderValue(mid) {
                        if (mid?.status === 'ACTIVE') {
                          return <Badge colorScheme="green">Active</Badge>;
                        } else {
                          return <Badge colorScheme="red">Blocked</Badge>;
                        }
                      },
                    },
                    {
                      label: 'Action',
                      key: 'action',
                      renderValue(mid) {
                        return action(mid);
                      },
                    },
                  ],
                  data: multibill.data,
                }}
              />
              <Flex p={'12px 18px'}>
                <Pagination
                  page={page}
                  numberOfPages={total_page}
                  limit={limit}
                  onLimitChange={setLimit}
                  onPageChange={setPage}
                />
              </Flex>
            </Flex>
          </Flex>
        </ShadowContainer>
      </Flex>
    </TemplateAuth>
  );

  function action(mid: any) {
    return (
      <Popover variant={'responsive'}>
        <PopoverTrigger>
          <Text ml={1} cursor={'pointer'} onClick={(e) => e.stopPropagation()}>
            ...
          </Text>
        </PopoverTrigger>
        <Portal>
          <PopoverContent maxWidth="200px" maxHeight="300px">
            <PopoverBody>
              <Flex direction={'column'} gap={3} mr={2}>
                <Flex align={'center'} position={'relative'} cursor={'pointer'}>
                  <Box onClick={() => handleEditClick(mid)} cursor="pointer">
                    <Box position={'absolute'} zIndex={99}>
                      <Image
                        ml={1}
                        w={'15px'}
                        h={'15px'}
                        objectFit={'contain'}
                        src={'/icons/mid-biller-edit.svg'}
                      />
                    </Box>
                    <Text ml={8}>Edit MID</Text>
                  </Box>
                </Flex>
                <Flex align={'center'} position={'relative'} cursor={'pointer'}>
                  <Box onClick={() => handleStatusClick(mid)} cursor="pointer">
                    <Box position={'absolute'} zIndex={99}>
                      <Image
                        ml={1}
                        w={'15px'}
                        h={'15px'}
                        objectFit={'contain'}
                        src={mid.status === 'ACTIVE' ? '/icons/mid-biller-block.svg' : '/icons/mid-biller-activate.svg'}
                      />
                    </Box>
                    <Text ml={8}>{mid.status === 'ACTIVE' ? 'Block MID' : 'Activate MID'}</Text>
                  </Box>
                </Flex>
              </Flex>
            </PopoverBody>
          </PopoverContent>
        </Portal>
      </Popover>
    );
  }
}
