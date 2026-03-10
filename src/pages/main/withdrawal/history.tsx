import { XInputRangeDate } from '@/components/form/input/XInputRangeDate';
import { OptionData } from '@/components/form/interface';
import { formatRupiah } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { defaultErrorToastProps, IPagination } from '@/util';
import {
  Badge,
  Box,
  Button,
  Flex,
  FormControl,
  Image,
  Link,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalOverlay,
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverTrigger,
  Portal,
  Text,
  useToast,
  useDisclosure,
} from '@chakra-ui/react';
import axios from 'axios';
import { MasterPG } from 'data-design/src/entity/MasterPG.entity';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import { PartnerManagement } from 'data-design/src/entity/PartnerManagement.entity';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../cookies.util';
import { AButton } from '@/components/button/AButton';
import { WithdrawHistoryInternal } from 'data-design/src/entity/WithdrawHistoryInternal.entity';
import { XForm } from '@/components/form/XForm';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { ModalExportLoading } from '@/components/modal/ModalExportLoading';
import { OnModalReady } from '@/components/modal/ModalInfo';
import { get } from 'lodash';
import { Type } from '../../../../data-design/src/entity/AssignPaymentMethod.entity';
import { GroupChannel } from '../../../../data-design/src/entity/MasterChannel.entity';

export const getServerSideProps = generateGetServerSideProps('withdrawal');

export default function (props: WithAdminPageProps) {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const toast = useToast();
  const [loading, setLoading] = useState<boolean>(false);
  const [list_withdraw_history, setListWithdrawHistoryInternal] = useState<
    IPagination<WithdrawHistoryInternal>
  >({
    total: 0,
    data: [],
  });
  // Pagination state - using exact saldo transfer pattern
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(list_withdraw_history.total / limit);

  const [q, setQ] = useState<string>('');

  const [range_date, setRangeDate] = useState<Date[]>(() => {
    const currentMonthStart = moment().startOf('month');
    const currentMonthEnd = moment().endOf('month');
    return [currentMonthStart.toDate(), currentMonthEnd.toDate()];
  });

  const [optionsSelectStatus] = useState<OptionData[]>([
    {
      label: 'ALL STATUS',
      value: 'ALL',
    },
    {
      label: 'ON PROCESS',
      value: 'ON_PROCESS',
    },
    {
      label: 'SUCCESS',
      value: 'SUCCESS',
    },
    {
      label: 'FAILED',
      value: 'FAILED',
    },
  ]);
  const [querySelectStatus, setQuerySelectStatus] = useState<string>('');

  // Modal and update status states
  const modalUpdate = useDisclosure();
  const [transaction, setTransaction] = useState<WithdrawHistoryInternal | null>(null);
  const [loading_update_status, setLoadingUpdateStatus] = useState<boolean>(false);

  // Export modal states
  const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
  const [progressExport, setProgressExport] = useState<number>(0);
  const [cursor, setCursor] = useState<Record<string, any>>({});

  // Function to fetch withdrawal history data from the backend - follow saldo transfer pattern
  async function getListWithdrawal() {
    setLoading(true);

    // 💡 Kosongkan dulu agar tampilan tidak menampilkan data lama
    setListWithdrawHistoryInternal({ total: 0, data: [] });

    if (!range_date[0] || !range_date[1]) return;

    if (moment(range_date[1]).diff(range_date[0], 'days') >= 90) {
      toast({
        description: 'Date cannot be over than 3 months',
        ...defaultErrorToastProps,
      });
      setLoading(false);
      return;
    }

    const params = {
      limit,
      offset: page * limit,
      start_date: moment(range_date[0]).format('YYYY-MM-DD'),
      end_date: moment(range_date[1]).format('YYYY-MM-DD'),
      search: q,
      status: querySelectStatus && querySelectStatus !== 'ALL' ? querySelectStatus : undefined,
      cursor_date: cursor.created_at ?? '',
      cursor_id: cursor.id ?? ''
    };

    try {
      const response = await axios.get('/withdrawal-history', { params });

      const data = response.data?.data ?? [];
      const total = response.data?.total ?? 0;

      if (!data.length) {
        setListWithdrawHistoryInternal({ total: 0, data: [] });
        toast({
          description: 'Data tidak ditemukan atau tidak ada withdrawal',
          ...defaultErrorToastProps,
        });
      } else {
        setListWithdrawHistoryInternal({ total, data });
        setCursor(response.data.nextCursor || {});
      }
    } catch (err: any) {
      toast({
        description:
          err.response?.data?.message || err.message || 'Failed to fetch withdrawal history',
        ...defaultErrorToastProps,
      });
    } finally {
      setLoading(false);
      setIsLoadedDataInit(true);
    }
  }

  // Function to export withdrawal history data
  const exportList = async () => {
    setLoading(true);

    if (!range_date[0] || !range_date[1]) {
      return;
    }

    if (moment(range_date[1]).diff(range_date[0], 'days') >= 90) {
      toast({
        description: 'Date cannot be over than 3 months',
        ...defaultErrorToastProps,
      });
      return;
    }

    try {
      if (list_withdraw_history.total === 0) {
        toast({
          description: 'No withdrawal records found for export.',
          ...defaultErrorToastProps,
        });
        return;
      }

      modalExport?.open();
      const limitData: number | any = process.env.LIMIT_EXPORT_DATA ?? 1000;
      const totalFile = Math.ceil(list_withdraw_history.total / limitData);

      const take = parseInt(limitData);
      let skip = 0;

      const bufferList = [];

      for (let i = 1; i <= totalFile; i++) {
        const data = await axios.get('/withdrawal-export', {
          params: {
            offset: skip, // ✅ Gunakan skip yang benar untuk export
            limit: take,
            start_date: moment(range_date[0]).format('YYYY-MM-DD'),
            end_date: moment(range_date[1]).format('YYYY-MM-DD'),
            search: q,
            status:
              querySelectStatus && querySelectStatus !== 'ALL' ? querySelectStatus : undefined,
          },
        });

        bufferList.push(data.data.buffer);
        skip += take;
        setProgressExport((i / totalFile) * 100);
      }

      const zip = new JSZip();

      let i = 1;
      bufferList.forEach((file: any) => {
        zip.file(`Withdrawal History Part ${i}.xlsx`, file.data);
        i = i + 1;
      });

      const content = await zip.generateAsync({ type: 'blob' });
      setTimeout(() => {
        saveAs(content, `Withdrawal History ${moment().format('DD-MM-YYYY HH-mm-ss')}.zip`);
      }, 1000);
    } catch (error: any) {
      let errorDescription = '';
      if (error.response.data instanceof ArrayBuffer) {
        const decodedString = new TextDecoder().decode(new Uint8Array(error.response.data));
        errorDescription = decodedString;
      } else {
        errorDescription = error.response.data.toString();
      }
      toast({
        title: 'Error',
        description: errorDescription,
        ...defaultErrorToastProps,
      });
    } finally {
      setTimeout(() => {
        setLoading(false);
        setProgressExport(0);
        modalExport?.close();
      }, 1000);
    }
  };

  // 1️⃣ Initial fetch
  useEffect(() => {
    getListWithdrawal();
  }, []); // Hanya jalan sekali

  // 2️⃣ Fetch saat pagination berubah (tapi bukan initial render)
  useEffect(() => {
    if (!isLoadedDataInit) return; // Guard clause
    getListWithdrawal();
  }, [page, limit]);

  // 3️⃣ Reset page saat filter berubah
  useEffect(() => {
    if (!isLoadedDataInit) return;

    if (page === 0) {
      getListWithdrawal(); // Langsung fetch kalau sudah di page 0
    } else {
      setPage(0); // Set ke 0, nanti useEffect #2 yang handle fetch
    }
  }, [q, querySelectStatus, range_date]);

  // Function to update withdrawal status
  const updateStatusTransaction = async (trx: WithdrawHistoryInternal) => {
    try {
      setLoadingUpdateStatus(true);

      const response = await axios.put('/withdrawal-check-status', {
        partner_reff: trx.partner_reff,
      });

      if (response.status === 200) {
        toast({
          title: 'Success',
          description: 'Status updated successfully',
          status: 'success',
          duration: 3000,
          isClosable: true,
          position: 'top',
        });

        modalUpdate.onClose();
        // Refresh the data
        getListWithdrawal();
      }
    } catch (error: any) {
      console.error('Error updating withdrawal status:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || error.message || 'Failed to update status',
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingUpdateStatus(false);
    }
  };

  function updateStatusButton(trx: WithdrawHistoryInternal) {
    return (
      <Flex align={'center'} position={'relative'} cursor={'pointer'}>
        <Link
          onClick={(event) => {
            event.stopPropagation();
            setTransaction(trx);
            modalUpdate.onOpen();
          }}
        >
          <Box position={'absolute'} zIndex={99}>
            <Image
              ml={1}
              w={'20px'}
              h={'20px'}
              objectFit={'contain'}
              src={'/icons/update-status-transaction.svg'}
            />
          </Box>
          <Text ml={8}>Update Status</Text>
        </Link>
      </Flex>
    );
  }

  function modalUpdateStatus() {
    return (
      <Modal isOpen={modalUpdate.isOpen} onClose={modalUpdate.onClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <Flex pt={4} pb={2} px={4} align="center">
            <Image src={'/icons/icon-popup-url-circle.svg'} mr={4} width={'40px'} />
            <Text fontWeight={'bold'} fontSize={'xl'}>
              Update Status
            </Text>
          </Flex>
          <ModalBody>
            <Text fontSize={'md'} mb={4}>
              Are you sure you want to update the status of this transaction?
            </Text>
            {transaction && (
              <Box bg={'gray.50'} p={4} borderRadius={'md'} boxShadow={'sm'}>
                <Text fontSize={'sm'} fontWeight={'bold'}>
                  Transaction Details:
                </Text>
                <Text fontSize={'sm'}>Partner Reff: {transaction.partner_reff}</Text>
                <Text fontSize={'sm'}>Amount: {formatRupiah(transaction.amount)}</Text>
              </Box>
            )}
          </ModalBody>
          <ModalFooter>
            <Button
              onClick={modalUpdate.onClose}
              color="#2394E5"
              bgColor="rgba(35,148,229,0.1)"
              _hover={{ bg: 'rgba(35,148,229,0.2)' }}
              mr={3}
            >
              Cancel
            </Button>
            <Button
              isLoading={loading_update_status}
              bgColor={'#2394E5'}
              color={'white'}
              _hover={{ bg: '#1e7acb' }}
              onClick={() => {
                if (transaction) {
                  updateStatusTransaction(transaction);
                }
              }}
            >
              Confirm Update
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  }

  function action(trx: WithdrawHistoryInternal) {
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
                {updateStatusButton(trx)}
              </Flex>
            </PopoverBody>
          </PopoverContent>
        </Portal>
      </Popover>
    );
  }

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Withdrawal',
              href: '/main/withdrawal',
            },
            {
              label: 'History Withdraw',
              href: '/main/withdrawal/history',
            },
          ]}
        />
        <Flex direction={'row'} justify={'space-between'}>
          <Text fontSize={'1.9em'} fontWeight={900}>
            History Withdrawal
          </Text>
        </Flex>
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex p={'12px'} align={'center'} gap={'10px'}>
              <TableSearchFilter
                query={q}
                onQueryChange={setQ}
                onDatesChange={setRangeDate}
                placeholder="Search "
                dates={range_date}
                disabledDateFilter={true}
                enableTooltip={true}
                tooltipText="Search Partner Reff, Account Name, or Account Number"
              />
              <TableSearchFilter
                query={querySelectStatus}
                onQueryChange={setQuerySelectStatus}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={'All Status'}
                options={optionsSelectStatus}
                clearValue={querySelectStatus === ''}
              />
              <Flex align={'flex-end'} justify={'flex-end'} w={'100%'}>
                <AButton
                  isLoading={loading}
                  onClick={() => exportList()}
                  bgColor={'white'}
                  color={'#2394E5'}
                  borderWidth={'1px'}
                  borderColor={'#2394E5'}
                  disabled={list_withdraw_history.data.length === 0}
                >
                  Export
                </AButton>
              </Flex>
            </Flex>
            <XTable
              loading={loading}
              data={{
                header: [
                  {
                    label: 'Created At',
                    key: 'created_at',
                    renderValue(trx: WithdrawHistoryInternal) {
                      return moment(trx.created_at).format('YYYY-MM-DD HH:mm:ss');
                    },
                  },
                  {
                    label: 'Partner Reff',
                    key: 'partner_reff',
                    renderValue(trx: WithdrawHistoryInternal) {
                      return trx.partner_reff;
                    },
                  },
                  {
                    label: 'Transfer By',
                    key: 'transfer_by',
                    renderValue(trx: WithdrawHistoryInternal) {
                      return trx.admin?.name;
                    },
                  },
                  {
                    label: 'Amount Transfer',
                    key: 'amount_transfer',
                    renderValue(trx: WithdrawHistoryInternal) {
                      return formatRupiah(trx.amount);
                    },
                  },
                  {
                    label: 'Fee',
                    key: 'fee',
                    renderValue(trx: WithdrawHistoryInternal) {
                      return formatRupiah(
                        Number(trx.pg_fee_final) + Number(trx.pg_additional_fee_final)
                      );
                    },
                  },
                  {
                    label: 'Account Name',
                    key: 'account_name',
                    renderValue(trx: WithdrawHistoryInternal) {
                      return trx.account_name;
                    },
                  },
                  {
                    label: 'Account Number',
                    key: 'account_number',
                    renderValue(trx: WithdrawHistoryInternal) {
                      return trx.account_number;
                    },
                  },
                  {
                    label: 'Destination Bank',
                    key: 'destination_bank',
                    renderValue(trx: WithdrawHistoryInternal) {
                      return trx.channel_name;
                    },
                  },
                  {
                    label: 'Status',
                    key: 'status',
                    renderValue(trx: WithdrawHistoryInternal) {
                      return (
                        <Badge
                          px={2}
                          py={1}
                          borderRadius="md"
                          colorScheme={
                            trx.status === 'SUCCESS'
                              ? 'green'
                              : trx.status === 'FAILED'
                              ? 'red'
                              : 'orange'
                          }
                        >
                          {trx.status}
                        </Badge>
                      );
                    },
                  },
                  {
                    label: 'Type',
                    key: 'type',
                    renderValue(trx: WithdrawHistoryInternal) {
                      const type = trx.channel.group;
                      const channel_code = trx.channel.channel_code;
                      const channels = [
                          'OVO',
                          'GOPAY',
                          'GOPAYDRIVER',
                          'SHOPEEPAY',
                          'LINKAJA',
                          'DANA',
                          'KASPRO',
                      ];
                      
                      if (type === GroupChannel.TRANSFER_VA) {
                        return 'TRANSFER VA';
                      } else if ((type === GroupChannel.EWALLET || type === GroupChannel.WITHDRAW) && channels.includes(channel_code)) {
                        return 'TRANSFER EWALLET';
                      } else {
                        return 'TRANSFER BANK';
                      }
                    },
                  },
                  {
                    label: 'Payment Gateway',
                    key: 'payment_gateway',
                    renderValue(trx: WithdrawHistoryInternal) {
                      return trx.pg_name;
                    },
                  },
                  {
                    label: 'Action',
                    key: 'action',
                    renderValue(trx: WithdrawHistoryInternal) {
                      if (trx.status === 'ON_PROCESS' || trx.status === 'FAILED') {
                        return action(trx); // Ensure the `action` function is defined above
                      }
                      return '-'; // No action for other statuses
                    },
                  },
                ],
                data: list_withdraw_history.data,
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
        </ShadowContainer>
      </Flex>
      {modalUpdateStatus()}
      <ModalExportLoading setOnModalReady={setModalExport} progressExport={progressExport} />
    </TemplateAuth>
  );
}
