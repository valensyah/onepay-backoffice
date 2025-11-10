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
  Badge, Flex, Text, useToast,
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
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../cookies.util';
import { MasterPG } from 'data-design/src/entity/MasterPG.entity';
import { FaDailymotion } from 'react-icons/fa';

// Extend MasterPG type to include pg property
interface ExtendedMasterPG extends MasterPG {
  pg?: {
    name: string;
  };
}

export const getServerSideProps =
  generateGetServerSideProps('mid-biller');

export namespace SendMoneyTransactionData {
  export interface SummaryTransfer {
    total: number;
    volume: number;
  }
}

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;

  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const { type } = router.query;
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingSubmit, setLoadingSubmit] = useState<boolean>(false);
  const [multibill, setMultibill] = useState<IPagination<ExtendedMasterPG>>({
    total: 0,
    data: [],
  });

  interface FormDataType {
    name: string;
    mid: string;
    daily_limit: string;
    daily_limit_raw?: string;
  }

  const [formData, setFormData] = useState<FormDataType>({
    name: '',
    mid: '',
    daily_limit: '',
    daily_limit_raw: '',
  });

  const [formErrors, setFormErrors] = useState({
    name: '',
    mid: '',
    daily_limit: '',
  });

  const { isOpen: isAddModalOpen, onOpen: onOpenAddModal, onClose: onAddModalClose } = useDisclosure();

  const onAddModalOpen = () => {
    clearForm();
    onOpenAddModal();
  };
  const { isOpen: isEditModalOpen, onOpen: onEditModalOpen, onClose: onEditModalClose } = useDisclosure();
  const { isOpen: isConfirmDialogOpen, onOpen: onConfirmDialogOpen, onClose: onConfirmDialogClose } = useDisclosure();
  const { isOpen: isStatusDialogOpen, onOpen: onStatusDialogOpen, onClose: onStatusDialogClose } = useDisclosure();
  const [selectedMid, setSelectedMid] = useState<any>(null);
  const [loadingStatus, setLoadingStatus] = useState<boolean>(false);

  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [queryMID, setQueryMID] = useState<string>('');

  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate(),
  ]);

  const total_page = Math.ceil(multibill.total / limit);
  const toast = useToast();

  const getMidList = async () => {
    setLoading(true);

    const params = {
      limit,
      offset: page * limit,
      search: queryMID,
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
    getMidList();
  }, []);

  useEffect(() => {
    if (isLoadedDataInit) {
      getMidList();
    }
  }, [page]);

  useEffect(() => {
    if (isLoadedDataInit) {
      setPage(0);
      getMidList();
    }
  }, [limit, queryMID]);

  const formatNumber = (value: string | number) => {
    if (typeof value === 'number') value = value.toString();
    const numericValue = value.replace(/\D/g, '');
    return numericValue ? Number(numericValue).toLocaleString('id-ID') : '';
  };

  const unformatNumber = (value: string) => {
    return value.replace(/\D/g, '');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (name === 'daily_limit') {
      const formattedValue = formatNumber(value);
      const numericValue = unformatNumber(value);

      setFormData(prev => ({
        ...prev,
        [name]: formattedValue,
        daily_limit_raw: numericValue
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }

    setFormErrors(prev => ({
      ...prev,
      [name]: ''
    }));
  };

  const handleSubmit = async () => {
    let hasErrors = false;
    const errors = {
      name: '',
      mid: '',
      daily_limit: ''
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

    const submitData = {
      ...formData,
      daily_limit: formData.daily_limit_raw || unformatNumber(formData.daily_limit)
    };

    setLoadingSubmit(true);
    try {
      const response = await axios.post(`/mid/${id}`, submitData);

      if (response.data) {
        toast({
          description: 'MID created successfully',
          ...defaultSuccessToastProps,
        });
        setFormData({ name: '', mid: '', daily_limit: '' });
        setFormErrors({ name: '', mid: '', daily_limit: '' });
        onAddModalClose();
        getMidList();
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

  const clearForm = () => {
    setFormData({
      name: '',
      mid: '',
      daily_limit: '',
      daily_limit_raw: ''
    });
    setFormErrors({
      name: '',
      mid: '',
      daily_limit: ''
    });
  };

  const handleClose = () => {
    clearForm();
    onAddModalClose();
  };

  const handleEditClick = (mid: any) => {
    setSelectedMid(mid);
    setFormData({
      name: mid.name,
      mid: mid.mid,
      daily_limit: formatNumber(mid.daily_limit || ''),
      daily_limit_raw: mid.daily_limit?.toString() || ''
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
      mid: '',
      daily_limit: ''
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
      const submitData = {
        ...formData,
        daily_limit: formData.daily_limit_raw || unformatNumber(formData.daily_limit)
      };
      const response = await axios.put(`/mid/${id}/${selectedMid.id}`, submitData);

      if (response.data) {
        toast({
          description: 'MID updated successfully',
          ...defaultSuccessToastProps,
        });
        onEditModalClose();
        onConfirmDialogClose();
        getMidList();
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
    setFormData({ name: '', mid: '', daily_limit: '' });
    setFormErrors({ name: '', mid: '', daily_limit: '' });
    onEditModalClose();
  };

  const handleStatusClick = (mid: any) => {
    setSelectedMid(mid);
    onStatusDialogOpen();
  };

  const handleStatusConfirm = async () => {
    setLoadingStatus(true);
    try {
      const type = selectedMid.deleted_at === null ? 'BLOCK' : 'ACTIVATE';
      const response = await axios.put(`/mid-action/${id}/${selectedMid.id}`, { type });

      if (response.data) {
        toast({
          description: response.data.message || 'Operation Successfully Executed',
          ...defaultSuccessToastProps,
        });
        onStatusDialogClose();
        getMidList();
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
          <ModalHeader borderBottom={'1px'} borderColor={'#D9DBE9'}>Do you want to {selectedMid?.deleted_at === null ? 'block' : 'activate'} MID?</ModalHeader>
          <ModalBody>
            Are you sure you want to {selectedMid?.deleted_at === null ? 'block' : 'activate'} this MID?
          </ModalBody>
          <ModalFooter gap={2} paddingTop={10}>
            <AButton
              onClick={onStatusDialogClose}
              borderWidth="1px"
              variant="outline"
              flex={1}
            >
              Cancel
            </AButton>
            <AButton
              onClick={handleStatusConfirm}
              colorScheme="blue"
              isLoading={loadingStatus}
              flex={1}
            >
              Yes, Continue
            </AButton>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={isConfirmDialogOpen} onClose={onConfirmDialogClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader borderBottom={'1px'} borderColor={'#D9DBE9'}>Do you want to edit the MID?</ModalHeader>
          <ModalBody>
            You have edited the MID {selectedMid?.name}. Are you sure you want to proceed with this change?
          </ModalBody>
          <ModalFooter paddingTop={10} gap={2}>
            <AButton
              onClick={onConfirmDialogClose}
              borderWidth="1px"
              variant="outline"
              flex={1}
            >
              Cancel
            </AButton>
            <AButton
              onClick={handleEditConfirm}
              colorScheme="blue"
              isLoading={loadingSubmit}
              flex={1}
            >
              Yes, Continue
            </AButton>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={isEditModalOpen} onClose={handleEditClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader borderBottom={'1px'} borderColor={'#D9DBE9'}>Edit MID</ModalHeader>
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
            <FormControl isInvalid={!!formErrors.daily_limit} mb={4}>
              <FormLabel>Daily Volume Limit</FormLabel>
              <Input
                name="daily_limit"
                value={formData.daily_limit}
                onChange={handleInputChange}
                placeholder="Enter Daily Volume Limit"
                type="text"
                inputMode="numeric"
              />
              <FormErrorMessage>{formErrors.daily_limit}</FormErrorMessage>
            </FormControl>
          </ModalBody>
          <ModalFooter gap={2}>
            <AButton
              onClick={handleEditClose}
              borderWidth="1px"
              variant="outline"
              flex={1}
            >
              Cancel
            </AButton>
            <AButton
              onClick={handleEditSubmit}
              isLoading={loadingSubmit}
              colorScheme="blue"
              flex={1}
            >
              Save
            </AButton>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={isAddModalOpen} onClose={handleClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader borderBottom={'1px'} borderColor={'#D9DBE9'}>Add MID</ModalHeader>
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
            <FormControl isInvalid={!!formErrors.daily_limit} mb={4}>
              <FormLabel>Daily Volume Limit</FormLabel>
              <Input
                name="daily_limit"
                value={formData.daily_limit}
                onChange={handleInputChange}
                placeholder="Enter Daily Volume Limit"
                type="text"
                inputMode="numeric"
              />
              <FormErrorMessage>{formErrors.daily_limit}</FormErrorMessage>
            </FormControl>
          </ModalBody>
          <ModalFooter gap={2}>
            <AButton
              onClick={handleClose}
              borderWidth="1px"
              variant="outline"
              flex={1}
            >
              Cancel
            </AButton>
            <AButton
              onClick={handleSubmit}
              isLoading={loadingSubmit}
              colorScheme="blue"
              flex={1}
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
            {
              label: multibill.data.length > 0 && multibill.data[0]?.pg?.name ? multibill.data[0].pg.name : '...',
              href: '#',
            },
          ]}
        />
        <Flex justify={'space-between'}>
          <Flex direction={'row'} gap={3} alignItems={'center'}>
            <Text fontSize={'1.9em'} fontWeight={900}>
              MID Biller
            </Text>
            {multibill.data.length > 0 && multibill.data[0]?.pg?.name && (
              <Text fontSize={'0.7em'} fontWeight={600} mt={-1}>
                {multibill.data[0].pg.name}
              </Text>
            )}
          </Flex>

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
                    query={queryMID}
                    onQueryChange={setQueryMID}
                    onDatesChange={setRangeDate}
                    dates={range_date}
                    placeholder={'Search name, MID'}
                    disabledDateFilter={true}
                    clearValue={queryMID === ''}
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
                      label: 'Daily Limit',
                      key: 'daily_limit',
                      renderValue(mid) {
                        if (!mid?.daily_limit) return '-';
                        return `IDR ${Number(mid.daily_limit).toLocaleString('id-ID')}`;
                      },
                    },
                    {
                      label: 'Status',
                      key: 'pg_status',
                      renderValue(mid) {
                        if (mid?.deleted_at === null) {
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
                <Flex align={'center'} cursor={'pointer'} onClick={() => handleEditClick(mid)} gap={2}>
                  <Image
                    w={'13px'}
                    h={'13px'}
                    objectFit={'contain'}
                    src={'/icons/mid-biller-edit.svg'}
                  />
                  <Text>Edit MID</Text>
                </Flex>
                <Flex align={'center'} cursor={'pointer'} onClick={() => handleStatusClick(mid)} gap={2}>
                  <Image
                    w={'13px'}
                    h={'13px'}
                    objectFit={'contain'}
                    src={mid.deleted_at === null ? '/icons/mid-biller-block.svg' : '/icons/mid-biller-activate.svg'}
                  />
                  <Text>{mid.deleted_at === null ? 'Block MID' : 'Activate MID'}</Text>
                </Flex>
              </Flex>
            </PopoverBody>
          </PopoverContent>
        </Portal>
      </Popover>
    );
  }
}
