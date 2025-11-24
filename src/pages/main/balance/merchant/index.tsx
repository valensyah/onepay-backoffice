import { AButton } from '@/components/button/AButton';
import { currencyFormatter, formatRupiah } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { defaultErrorToastProps, IPagination } from '@/util';
import {
  Box,
  Button,
  Flex,
  FormControl,
  Image,
  Input,
  Link,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalOverlay,
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverTrigger,
  Portal,
  Tag,
  TagCloseButton,
  TagLabel,
  Text,
  useDisclosure,
  useToast,
} from '@chakra-ui/react';
import axios from 'axios';
import { XInputSelect } from '@/components/form/input/XInputSelect';
import { ModalExportLoading } from '@/components/modal/ModalExportLoading';
import { OnModalReady } from '@/components/modal/ModalInfo';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import { MerchantTopup } from 'data-design/src/entity/MerchantTopup.entity';
import { SendMoneyTransaction as Trx } from 'data-design/src/entity/SendMoneyTransaction.entity';
import saveAs from 'file-saver';
import JSZip from 'jszip';
import moment from 'moment';
import { useRouter } from 'next/router';
import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../../cookies.util';

export const getServerSideProps = generateGetServerSideProps('merchant-available-balance');

export namespace SendMoneyTransactionData {
  export interface SummaryTransfer {
    total: number;
    volume: number;
  }
}

interface SendMoneyTransaction extends Trx {}

export default function (props: WithAdminPageProps) {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(false);
  const [available_balance, setAvailableBalance] = useState<IPagination<MerchantTopup>>({
    total: 0,
    data: [],
  });

  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [queryMerchant, setQueryMerchant] = useState<string>('');
  const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
  const [progressExport, setProgressExport] = useState<number>(0);

  const [optionsMerchant, setOptionsMerchant] = useState<{ label: string; value: string }[]>([]);

  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate(),
  ]);

  const total_page = Math.ceil(available_balance.total / limit);
  const toast = useToast();

  async function getMerchantAvailableBalance() {
    setLoading(true);

    const params = {
      limit,
      offset: page * limit,
      merchant_id: queryMerchant,
    };

    try {
      const response = await axios.get('/merchant-available-balance', {
        params,
      });
      setAvailableBalance(response.data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function getMerchantList() {
    setLoading(true);

    try {
      const response = await axios.get('/merchant/filter', {
        params: {
          limit: 9999,
          offset: 0,
          only_production: true,
          q: '',
          menu: 'BALANCE',
        },
      });

      const list_merchant = response.data.data;
      const merchantOption: any = [];
      list_merchant.map((data: Merchant) => {
        merchantOption.push({
          label: data.name,
          value: data.id,
        });
      });

      setOptionsMerchant(merchantOption);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
      setIsLoadedDataInit(true);
    }
  }

  async function exportList() {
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
      if (available_balance.total === 0) {
        toast({
          description: 'No transactions found for export.',
          ...defaultErrorToastProps,
        });
      }
      modalExport?.open();
      const limitData: number | any = process.env.LIMIT_EXPORT_DATA ?? 2;
      const totalFile = Math.ceil(available_balance.total / limitData);

      const take = parseInt(limitData);
      let skip = 0;

      const bufferList = [];

      for (let i = 1; i <= totalFile; i++) {
        const data = await axios.get('/merchant-available-balance/export', {
          params: {
            limit: take,
            offset: skip,
            merchant_id: queryMerchant,
          },
        });
        bufferList.push(data.data.buffer);
        skip = skip + take;
        setProgressExport((i / totalFile) * 100);
      }

      const zip = new JSZip();

      let i = 1;
      bufferList.forEach((file: any) => {
        zip.file(`Merchant Balance List Part ${i}.xlsx`, file.data);
        i = i + 1;
      });

      const content = await zip.generateAsync({ type: 'blob' });
      setTimeout(() => {
        saveAs(content, `Merchant Balance List ${moment().format('DD-MM-YYYY HH-mm-ss')}.zip`);
      }, 1000);
    } catch (err: any) {
      let errorDescription = '';
      if (err.response.data instanceof ArrayBuffer) {
        const decodedString = new TextDecoder().decode(new Uint8Array(err.response.data));
        errorDescription = decodedString;
      } else {
        errorDescription = err.response.data.toString();
      }
      toast({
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
  }

  // for refund purpose
  const modalRefund = useDisclosure();
  const modalRefundConfirm = useDisclosure();
  const modalRefundSuccessReview = useDisclosure();

  const [type, setType] = useState<string>('');
  const [refundType, setRefundType] = useState<string>('');
  const [optionsRefundType] = useState<{ label: string; value: string }[]>([
    { label: 'Transfer', value: 'TRANSFER' },
    { label: 'Transaction', value: 'TRANSACTION' },
  ]);

  // State to manage tags
  const [tags, setTags] = useState<string[]>([]);
  const [currentInput, setCurrentInput] = useState<string>('');

  const [typeError, setTypeError] = useState(false); // Validation for type
  const [tagsError, setTagsError] = useState(false); // Validation for tags

  //response process refund
  const [resProcessRefund, setResProcessRefund] = useState<string[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);

  // Add a tag to the list
  const addTag = (): void => {
    const trimmedInput = currentInput.trim();

    if (trimmedInput && !tags.includes(trimmedInput)) {
      setTags((prevTags) => [...prevTags, trimmedInput]);
    }
    setCurrentInput(''); // Clear the input
  };

  // Remove a tag from the list
  const removeTag = (indexToRemove: number): void => {
    setTags((prevTags) => prevTags.filter((_, index) => index !== indexToRemove));
  };

  // Handle key events (comma, TAB, Enter)
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (['Tab', ',', 'Enter'].includes(event.key)) {
      event.preventDefault(); // Prevent default behavior (e.g., tab navigation)
      addTag();
    }
  };

  const resetRefundData = (): void => {
    setTags([]);
    setRefundType('');
    setResProcessRefund([]);
  };

  // Handle form submission
  const handleRefundSubmit = (): void => {
    console.log('tags', tags);

    // Reset error states
    setTypeError(false);
    setTagsError(false);

    // Validate fields
    if (!refundType) {
      setTypeError(true);
    }

    if (tags.length === 0) {
      setTagsError(true);
    }

    // Show success if no validation errors
    if (refundType && tags.length > 0) {
      console.log('Refund Type:', refundType);
      console.log('Tags:', tags);
      modalRefund.onClose();
      modalRefundConfirm.onOpen();
    }
  };

  const handleRefundSubmitConfirm = async (): Promise<void> => {
    try {
      const res = await axios.post(`/void-refund`, {
        partner_reff: tags,
        type: refundType,
        type_trans: type,
      });

      setResProcessRefund(res.data.data);

      // Check if there are any errors in the response
      const hasErrors = res.data.data.some((msg: string) => msg.startsWith('Error:'));
      const hasSuccess = res.data.data.some((msg: string) => msg.startsWith('Success:'));

      // Open modal first to show detailed results
      modalRefundSuccessReview.onOpen();

      // Then show appropriate toast
      if (hasSuccess && !hasErrors) {
        toast({
          description: res.data.data.error,
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
      } else if (hasErrors && !hasSuccess) {
        toast({
          description: res.data.data.error,
          ...defaultErrorToastProps,
        });
      } else if (hasErrors && hasSuccess) {
        toast({
          description: res.data.data.error,
          status: 'warning',
          duration: 5000,
          isClosable: true,
        });
      }
    } catch (err: any) {
      toast({
        description: err.response?.data?.toString() || 'An error occurred',
        ...defaultErrorToastProps,
      });
    } finally {
      modalRefundConfirm.onClose();
      setTags([]);
    }
  };

  useEffect(() => {
    getMerchantAvailableBalance();
    getMerchantList();
  }, []);

  useEffect(() => {
    if (isLoadedDataInit) {
      getMerchantAvailableBalance();
    }
  }, [page, limit]);

  useEffect(() => {
    if (isLoadedDataInit) {
      setPage(0);
      getMerchantAvailableBalance();
    }
  }, [queryMerchant]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Balance',
              href: '/main',
            },
            {
              label: 'Merchants',
              href: '/main/balance/merchant',
            },
          ]}
        />
        <Flex justify={'space-between'}>
          <Text fontSize={'1.9em'} fontWeight={900}>
            Merchant Balance
          </Text>
        </Flex>
        <Portal>
          {modalRefundBalance()}
          {modalRefundBalanceConfirm()}
          {modalRefundBalanceSuccessReview()}
        </Portal>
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
                    enabledDropdownFilter={true}
                    placeholder={'Search Merchant'}
                    options={optionsMerchant}
                    disabledDateFilter={true}
                    clearValue={queryMerchant === ''}
                  />
                </Flex>
              </Flex>
              <Flex gap={'12px'}>
                <AButton
                  isLoading={loading}
                  onClick={exportList}
                  bgColor={'white'}
                  color={'#2394E5'}
                  borderWidth={'1px'}
                  borderColor={'#2394E5'}
                >
                  Export
                </AButton>
              </Flex>
            </Flex>
            <Flex borderRadius={'12px'} bg={'#FFF'} direction={'column'} gap={'12px'}>
              <XTable
                loading={loading}
                data={{
                  header: [
                    {
                      label: 'No',
                      key: 'id',
                      renderValue(mtop: MerchantTopup) {
                        return mtop?.id;
                      },
                    },
                    {
                      label: 'Merchant Name',
                      key: 'merchant_name',
                      renderValue(mtop: MerchantTopup) {
                        return mtop?.merchant?.name;
                      },
                    },
                    {
                      label: 'Available Balance',
                      key: 'available_balance',
                      renderValue(mtop: MerchantTopup) {
                        return formatRupiah(mtop?.balance);
                      },
                    },
                    {
                      label: 'Balance Last Update',
                      key: 'balance_last_update',
                      renderValue(mtop: MerchantTopup) {
                        return moment(mtop?.balance_last_update).format('DD/MM/YYYY HH:mm');
                      },
                    },
                    {
                      label: 'Action',
                      key: 'action',
                      renderValue(mtop: MerchantTopup) {
                        return action(mtop);
                      },
                    },
                  ],
                  data: available_balance.data,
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
      <ModalExportLoading setOnModalReady={setModalExport} progressExport={progressExport} />
    </TemplateAuth>
  );

  function action(mtop: MerchantTopup) {
    return (
      <Popover variant={'responsive'}>
        <PopoverTrigger>
          <Text ml={1} cursor={'pointer'}>
            ...
          </Text>
        </PopoverTrigger>
        <Portal>
          <PopoverContent maxWidth="200px" maxHeight="300px">
            <PopoverBody>
              <Flex direction={'column'} gap={3} mr={2}>
                {props.admin?.role?.list_role_permission
                  .map((rp: any) => rp.permission?.label)
                  .includes('balance-history') && (
                  <Flex align={'center'} position={'relative'} cursor={'pointer'}>
                    <Link href={`/main/balance/history/${mtop.merchant.id}`}>
                      <Box position={'absolute'} zIndex={99}>
                        <Image
                          ml={1}
                          w={'20px'}
                          h={'20px'}
                          objectFit={'contain'}
                          src={'/icons/wallet-search.svg'}
                        />
                      </Box>
                      <Text ml={8}>History Balance</Text>
                    </Link>
                  </Flex>
                )}
                <Flex
                  align={'center'}
                  position={'relative'}
                  cursor={'pointer'}
                  onClick={() => {
                    console.log(mtop.id);
                  }}
                >
                  <Link href={`/main/balance/merchant/${mtop.merchant.id}`}>
                    <Box position={'absolute'} zIndex={99}>
                      <Image
                        ml={1}
                        w={'20px'}
                        h={'20px'}
                        objectFit={'contain'}
                        src={'/icons/receipt-edit.svg'}
                      />
                    </Box>
                    <Text ml={8}>Add Transfer</Text>
                  </Link>
                </Flex>
                {props.admin?.role?.list_role_permission
                  .map((rp: any) => rp.permission?.label)
                  .includes('cashback') && (
                  <Flex align={'center'} position={'relative'} cursor={'pointer'}>
                    <Link href={`/main/balance/merchant/cashback/${mtop.merchant.id}`}>
                      <Box position={'absolute'} zIndex={99}>
                        <Image
                          ml={1}
                          w={'20px'}
                          h={'20px'}
                          objectFit={'contain'}
                          src={'/icons/cashback-icon.svg'}
                        />
                      </Box>
                      <Text ml={8}>Cashback</Text>
                    </Link>
                  </Flex>
                )}
                {props.admin?.role?.list_role_permission
                  .map((rp: any) => rp.permission?.label)
                  .includes('void-refund') && (
                  <>
                    <Flex
                      align={'center'}
                      position={'relative'}
                      cursor={'pointer'}
                      onClick={() => {
                        console.log(mtop.id);
                      }}
                    >
                      <Link
                        onClick={(event) => {
                          setType('REFUND');
                          modalRefund.onOpen();
                        }}
                      >
                        <Box position={'absolute'} zIndex={99}>
                          <Image
                            ml={1}
                            w={'20px'}
                            h={'20px'}
                            objectFit={'contain'}
                            src={'/icons/icon-card-refresh.svg'}
                          />
                        </Box>
                        <Text ml={8}>Add Refund</Text>
                      </Link>
                    </Flex>

                    <Flex align={'center'} position={'relative'} cursor={'pointer'}>
                      <Link
                        onClick={(event) => {
                          setType('VOID');
                          modalRefund.onOpen();
                        }}
                      >
                        <Box position={'absolute'} zIndex={99}>
                          <Image
                            ml={1}
                            w={'20px'}
                            h={'20px'}
                            objectFit={'contain'}
                            src={'/icons/card-remove.svg'}
                          />
                        </Box>
                        <Text ml={8}>Add Void</Text>
                      </Link>
                    </Flex>
                  </>
                )}
              </Flex>
            </PopoverBody>
          </PopoverContent>
        </Portal>
      </Popover>
    );
  }

  function modalRefundBalance() {
    return (
      <Modal
        size="3xl"
        isOpen={modalRefund.isOpen}
        onClose={modalRefund.onClose}
        isCentered
        closeOnOverlayClick={false}
      >
        <ModalOverlay />
        <ModalContent>
          <Flex p={6}>
            <Text my={'auto'} fontWeight={'bold'} fontSize={'xl'}>
              Add {type}
            </Text>
          </Flex>
          <ModalBody pb={6}>
            <Flex
              align={'center'}
              gap={2}
              py={4}
              px={6}
              backgroundColor={'#FF69331A'}
              opacity={10}
              borderRadius={'lg'}
            >
              <Image
                w={'24px'}
                h={'24px'}
                objectFit={'contain'}
                src={'/icons/icon-warning-orange.svg'}
              />
              <Text color={'#FF6933'} fontWeight={700}>
                Please ensure that the partner reference you have entered is correct before
                proceeding with the {type}.
              </Text>
            </Flex>
            <FormControl mb={4}>
              <Flex align={'start'} gap={2} mb={1}>
                Type <Text color={'red'}>*</Text>
              </Flex>
              <XInputSelect
                type={'dropdown'}
                key={''}
                value={refundType}
                onChange={setRefundType}
                placeholder="EG. Transaction"
                options={optionsRefundType}
                clearValue={refundType === ''}
              />
              {typeError && (
                <Text color="red" fontSize="sm">
                  Type is required.
                </Text>
              )}
            </FormControl>
            <Box
              borderWidth="1px"
              borderRadius="md"
              minHeight="200px"
              onClick={() => inputRef.current?.focus()}
            >
              <Box
                p="2"
                display="flex"
                flexWrap="wrap"
                gap="2"
                alignItems="start"
                justifyItems="start"
                maxWidth={'max-content'}
              >
                {tags.map((tag, index) => (
                  <Tag key={index} size="md" borderRadius="md" variant="outline" colorScheme="gray">
                    <TagLabel>{tag}</TagLabel>
                    <TagCloseButton onClick={() => removeTag(index)} />
                  </Tag>
                ))}

                {/* Input Field */}
                <Input
                  ref={inputRef}
                  value={currentInput}
                  onChange={(e) => {
                    const valueWithoutSpaces = e.target.value.replace(/\s+/g, '');
                    setCurrentInput(valueWithoutSpaces);
                  }}
                  placeholder="Enter Partner Reff"
                  onKeyDown={handleKeyDown}
                  variant="unstyled"
                  flex="1"
                />
              </Box>
            </Box>
            {tagsError && (
              <Text color="red" fontSize="sm" mt={1}>
                At least one tag is required.
              </Text>
            )}
            <Text color={'gray'} fontSize={'13px'} mt={2}>
              You can enter Partner Reff by adding comma (,) or pressing TAB button.
            </Text>
          </ModalBody>

          <ModalFooter>
            <Button
              onClick={() => {
                resetRefundData();
                modalRefund.onClose();
              }}
              mr={3}
              bgColor={'white'}
              color={'#E70000'}
              border={'solid 1px #E70000'}
              borderRadius={'full'}
            >
              Cancel
            </Button>
            <Button
              borderRadius={'full'}
              bgColor={'#0085E4'}
              color={'white'}
              onClick={handleRefundSubmit}
            >
              {type}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  }

  function modalRefundBalanceConfirm() {
    return (
      <Modal
        size={'lg'}
        isOpen={modalRefundConfirm.isOpen}
        onClose={modalRefundConfirm.onClose}
        isCentered
        closeOnOverlayClick={false}
      >
        <ModalOverlay />
        <ModalContent>
          <Flex p={6}>
            <Text my={'auto'} fontWeight={'bold'} fontSize={'xl'}>
              Refund Transaction
            </Text>
          </Flex>
          <ModalBody pb={6}>
            <Flex>
              <Text>
                You are about to refund Ref id{' '}
                <Text as="span" fontWeight={600}>
                  {' '}
                  {tags.length > 0 ? tags.join(', ') : 'No tags added'}{' '}
                </Text>
                . Please ensure that the partner reference is correct. Are you sure you want to
                proceed?
              </Text>
            </Flex>
          </ModalBody>

          <ModalFooter>
            <Flex w={'full'} gap={6}>
              <Button
                w={'full'}
                onClick={() => {
                  modalRefundConfirm.onClose();
                  resetRefundData();
                }}
                borderRadius={'full'}
                bgColor={'#FF3355'}
                color={'white'}
              >
                Cancel
              </Button>
              <Button
                w={'full'}
                borderRadius={'full'}
                bgColor={'white'}
                color={'#7E8587'}
                border={'solid 1px #7E8587'}
                onClick={handleRefundSubmitConfirm}
              >
                Yes, {type}
              </Button>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  }

  function modalRefundBalanceSuccessReview() {
    const successMessages = resProcessRefund.filter((msg) => msg.startsWith('Success:'));
    const errorMessages = resProcessRefund.filter((msg) => msg.startsWith('Error:'));

    return (
      <Modal
        isOpen={modalRefundSuccessReview.isOpen}
        onClose={modalRefundSuccessReview.onClose}
        isCentered
        closeOnOverlayClick={false}
        size={'2xl'}
      >
        <ModalOverlay />
        <ModalContent>
          <Flex p={6}>
            <Text my={'auto'} fontWeight={'bold'} fontSize={'xl'}>
              Summary {type}
            </Text>
          </Flex>
          <ModalBody pb={6}>
            <Flex direction={'column'} gap={4}>
              {successMessages.length > 0 && (
                <Flex direction={'column'}>
                  <Text fontWeight={700} color={'#15C593'} mb={3}>
                    ✓ Successful Operations ({successMessages.length})
                  </Text>
                  <Flex direction={'column'} gap={2} fontWeight={400}>
                    {successMessages.map((item, index) => (
                      <Flex
                        key={index}
                        p={3}
                        bg={'#15C5931A'}
                        borderRadius={'md'}
                        align={'center'}
                        gap={2}
                      >
                        <Text color={'#15C593'}>✓</Text>
                        <Text color={'#15C593'}>{item.replace('Success: ', '')}</Text>
                      </Flex>
                    ))}
                  </Flex>
                </Flex>
              )}

              {errorMessages.length > 0 && (
                <Flex direction={'column'}>
                  <Text fontWeight={700} color={'#E70000'} mb={3}>
                    ✗ Failed Operations ({errorMessages.length})
                  </Text>
                  <Flex direction={'column'} gap={2} fontWeight={400}>
                    {errorMessages.map((item, index) => (
                      <Flex
                        key={index}
                        p={3}
                        bg={'#E700001A'}
                        borderRadius={'md'}
                        align={'center'}
                        gap={2}
                      >
                        <Text color={'#E70000'}>✗</Text>
                        <Text color={'#E70000'}>{item.replace('Error: ', '')}</Text>
                      </Flex>
                    ))}
                  </Flex>
                </Flex>
              )}

              {resProcessRefund.length === 0 && (
                <Text fontWeight={400} color={'#8F90A6'} textAlign={'center'}>
                  No transactions were processed.
                </Text>
              )}
            </Flex>
          </ModalBody>

          <ModalFooter>
            <Flex w={'full'} gap={6} justify={'center'}>
              <Button
                w={'fit-content'}
                onClick={() => {
                  modalRefundSuccessReview.onClose();
                  resetRefundData();
                }}
                borderRadius={'full'}
                bgColor={'#0085E4'}
                color={'white'}
              >
                Close
              </Button>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  }
}
