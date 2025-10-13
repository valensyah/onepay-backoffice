import { AButton } from '@/components/button/AButton';
import { PageStep } from '@/components/page-step/PageStep';
import { TemplateAuth } from '@/template-auth';
import {
  Divider,
  Flex,
  Text,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Spinner,
  Tag,
  TagCloseButton,
  TagLabel,
} from '@chakra-ui/react';
import Image from 'next/image';
import { generateGetServerSideProps, WithAdminPageProps } from 'cookies.util';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import SelectPg from '@/components/withdrawal/select-pg';
import AmountAndDestination from '@/components/withdrawal/amount-and-destination';
import Summary from '@/components/withdrawal/summary';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { formatRupiah } from '@/components/input-number';
import { useToast } from '@chakra-ui/react';
import { defaultErrorToastProps, defaultSuccessToastProps } from '@/util';
import { set } from 'lodash';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { Pagination } from '@/components/pagination/Pagination';
import { XInputRangeDate } from '@/components/form/input/XInputRangeDate';
import { XInputSelect } from '@/components/form/input/XInputSelect';
import pg from '../../balance/pg';
import { MasterPG } from 'data-design/src/entity/MasterPG.entity';
import { XInputNumber } from '@/components/form/input/XInputNumber';
import { WithdrawFeeInternal } from 'data-design/src/entity/WithdrawFeeInternal.entity';
import moment from 'moment';
import { useDebounce } from 'use-debounce';

export const getServerSideProps = generateGetServerSideProps('withdrawal');

export default function SetupFee(props: WithAdminPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  const [biller_code, setBillerCode] = useState<string | undefined>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [pgList, setPGList] = useState<{ label: string; value: string }[]>([]);
  const [fee, setFee] = useState<number>(0);
  const [additional_fee, setAdditional] = useState<string>();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [list_fee, setListFee] = useState({
    data: [] as WithdrawFeeInternal[],
    total: 0
  });
  const [id, setId] = useState<number>(0);
  const [queryBiller, setQueryBiller] = useState<string>('');
  const [debounceQueryBiller] = useDebounce(queryBiller, 500);

  async function getListPG() {
    try {
        const response = await axios.get('/master-pg/filter', {
            params: {
            limit: 9999,
            offset: 0,
            },
        });

        const options = response?.data;

        setPGList(
            Array.from(
            new Set(
                options.data.map((masterpg: MasterPG) => ({
                label: masterpg.pg_code,
                value: masterpg.pg_code,
                }))
            )
            )
        );
        if (response.data.length === 0) {
            toast({
            description: 'Data list PG tidak ditemukan atau tidak ada transaksi',
            ...defaultErrorToastProps,
            });
        }
        } catch (err: any) {
        console.log(err);
        toast({
            description: err.response.data.toString(),
            ...defaultErrorToastProps,
        });
        }
    }

    const setupFee = async () => {
        try {
            setLoading(true);
            if (!biller_code) {
                toast({
                    description: 'Biller code harus diisi!',
                    ...defaultErrorToastProps,
                });
                return;
            }
            if (id !== 0) {
                const response = await axios.put(`/withdrawal-fee-internal/${id}`, {
                    pg_code: biller_code,
                    pg_fee: Number(fee) ?? 0,
                    pg_additional_fee: Number(additional_fee) ?? 0,
                });
                toast({
                    description: response.data.message,
                    ...defaultSuccessToastProps,
                });
                await getListFee();
                return;
            }
            const response = await axios.post('/withdrawal-fee-internal', {
                pg_code: biller_code,
                pg_fee: Number(fee) ?? 0,
                pg_additional_fee: Number(additional_fee) ?? 0,
            });
            setIsOpen(false);
            toast({
                description: response.data.message,
                ...defaultSuccessToastProps,
            });
            await getListFee();
        } catch (err: any) {
            toast({
                description: err.response.data.toString(),
                ...defaultErrorToastProps,
            });
        } finally {
            setLoading(false)
            setId(0)
            setIsOpen(false)
        }
    }

    const getListFee = async () => {
        try {
            setLoading(true);
            const response = (await axios.get('/withdrawal-fee-intenal', {
                params: {
                    limit: 10,
                    offset: 0,
                    pg_code: queryBiller,
                }
            })).data;
            setListFee({
                data: response.data,
                total: response.total,
            })
        } catch (err: any) {
            toast({
                description: err.response.data.toString(),
                ...defaultErrorToastProps,
            });
        } finally {
            setLoading(false)
        }
    }

    const handleEdit = (item: WithdrawFeeInternal) => {
        setId(item.id);
        setBillerCode(item.pg_code);
        setFee(Number(item.pg_fee));
        setAdditional(Number(item.pg_additional_fee).toString());
        setIsOpen(true);
    }

    useEffect(() => {
        getListPG();
        getListFee();
    }, [])
    console.log(list_fee)

    useEffect(() => {
        getListFee();
    }, [debounceQueryBiller])

  return (
    <TemplateAuth admin={props.admin}>
        <Flex direction={'column'} gap={'15px'}>
            <PageStep
                items={[
                {
                    label: 'Withdrawal',
                    href: '/main/withdrawal'
                },
                {
                    label: 'Setup Fee',
                },
                ]}
            />
            <Flex justify={'space-between'}>
                <Text fontSize={'1.9em'} fontWeight={900}>
                Withdrawal
                </Text>
                <AButton
                bg={'#0085E4'}
                py={'8px'}
                px={'16px'}
                rounded={'full'}
                color={'white'}
                onClick={() => setIsOpen(true)}
                isDisabled={false}
                >
                    <Flex gap={'8px'}>
                        <Image
                        src={'/icons/icon-add2.svg'}
                        alt={'setup fee'}
                        width={18}
                        height={18}
                        objectFit="contain"
                        />
                        <Text fontWeight={400}>Setup Fee</Text>
                    </Flex>
                </AButton>
            </Flex>
            <Flex direction={'column'} rounded={'lg'} bg={'white'}>
                <Flex px={'16px'} py={'24px'}>
                    <TableSearchFilter
                        query={queryBiller}
                        onQueryChange={setQueryBiller}
                        enabledDropdownFilter={false}
                        placeholder={'Search biller code...'}
                        disabledDateFilter={true}
                        clearValue={biller_code === ''}
                    />
                </Flex>
                <XTable
                    loading={loading}
                    data={{
                        header: [
                            {
                                label: 'Created at',
                                key: 'created_at',
                                renderValue: (value: WithdrawFeeInternal) => {
                                    return <Flex w={'full'} h={'full'} align={'center'} py={'11px'}>{moment(value.created_at).format("D MMM YYYY HH:mm")}</Flex>
                                }
                            },
                            {
                                label: 'PG Code',
                                key: 'pg_code',
                                renderValue: (value: WithdrawFeeInternal) => {
                                    return <Flex w={'full'} h={'full'} align={'center'} py={'11px'}>{value.pg_code}</Flex>
                                }
                            },
                            {
                                label: 'Created by',
                                key: 'admin.name',
                                renderValue: (value: WithdrawFeeInternal) => {
                                    return <Flex w={'full'} h={'full'} align={'center'} py={'11px'}>{value.admin.name}</Flex>
                                }
                            },
                            {
                                label: 'Fee (Rp)',
                                key: 'pg_fee',
                                renderValue: (value: WithdrawFeeInternal) => {
                                    return <Flex w={'full'} h={'full'} align={'center'} py={'11px'}>{formatRupiah(value.pg_fee)}</Flex>
                                }
                            },
                            {
                                label: 'Additional fee (%)',
                                key: 'additional_fee',
                                renderValue: (value: WithdrawFeeInternal) => {
                                    return <Flex w={'full'} h={'full'} align={'center'} py={'11px'}>{(Number(value.pg_additional_fee).toLocaleString('en-US'))}</Flex>
                                }
                            },
                            {
                                label: 'Action',
                                key: 'action',
                                renderValue: (value: WithdrawFeeInternal) => {
                                    return <Flex w={'full'} h={'full'} align={'center'} py={'11px'}>
                                        <AButton
                                            bg={'transparent'}
                                            rounded={'full'}
                                            color={'#0085E4'}
                                            onClick={() => handleEdit(value)}
                                            isDisabled={false}
                                            p={'0px'}
                                            px={'0px'}
                                            h={'fit-content'}
                                            w={'fit-content'}
                                        >
                                            Edit
                                        </AButton>
                                    </Flex>
                                }
                            },
                        ],
                        data: list_fee.data || [],
                    }}
                />
                <Flex p={'12px 18px'}>
                    <Pagination
                        page={1}
                        numberOfPages={1}
                        limit={10}
                        onLimitChange={() => 10}
                        onPageChange={() => 1}
                    />
                </Flex>
            </Flex>
        </Flex>
        {modalAdvanceFilter({
            additional_fee,
            setAdditional,
            optionsPg: pgList,
            isOpen,
            setIsOpen,
            pgCode: biller_code,
            setPgCode: setBillerCode,
            fee,
            setFee,
            setupFee,
            setId
        })}
    </TemplateAuth>
  )
}

function modalAdvanceFilter(props: {
    additional_fee: any;
    setAdditional(e: any): void;
    optionsPg: any,
    isOpen: boolean, 
    setIsOpen: any,
    pgCode: string | undefined,
    setPgCode(e: any): void,
    fee: number,
    setFee(e: any): void,
    setupFee(): void;
    setId(id: number): void;
}) {
    return (
      <Modal isOpen={props.isOpen} onClose={() => {
        props.setIsOpen(false);
        props.setPgCode('');
        props.setFee(0);
        props.setAdditional(0);
        props.setId(0);
      }}>
        <ModalOverlay></ModalOverlay>
        <ModalContent>
          <ModalHeader borderBottom={'1px'} borderColor={'#D9DBE9'} fontSize={'16px'} fontWeight={700} color={'#6E7191'}>Advance Filter</ModalHeader>
          <ModalBody py={'20px'} px={'24px'}>
            <Flex direction={'column'} gap={'8px'}>
              <Flex direction={'column'} gap={'4px'}>
                <Text fontSize={'14px'} fontWeight={'semibold'} color={'#7A7575'}>Select PG</Text>
                <XInputSelect key={''} type={'dropdown'} value={props.pgCode} options={props.optionsPg} onChange={(e) => {
                  props.setPgCode(e);
                }}/>
                { !props.pgCode && <Text color={'#E70000'} fontSize={'14px'} fontWeight={'light'}>Biller code harus diisi!</Text> }
              </Flex>
              <Flex direction={'column'} gap={'4px'}>
                <Text fontSize={'14px'} fontWeight={'semibold'} color={'#7A7575'}>Fee (Rp)</Text>
                <XInputNumber key={''} type={'number'} value={props.fee} onChange={(e) => props.setFee(e)}/>
              </Flex>
              <Flex direction={'column'} gap={'4px'}>
                <Text fontSize={'14px'} fontWeight={'semibold'} color={'#7A7575'}>Additional (%)</Text>
                <XInputNumber key={''} type={'number'} value={props.additional_fee} onChange={(e) => props.setAdditional(e)}/>
              </Flex>
            </Flex>
          </ModalBody>
          <ModalFooter w={'full'}>
            <Flex direction={'row'} w={'full'} gap={'10px'}>
              <AButton
                bg={'transparent'}
                color={'#7E8587'}
                border={'1px'}
                borderColor={'#7E8587'}
                w={'full'}
                maxW={'50%'}
                _hover={{
                  color: '#FFFF',
                  bg: '#555770'
                }}
                onClick={() => {
                  props.setIsOpen(false);
                  props.setPgCode('');
                  props.setFee(0);
                  props.setAdditional(0);
                  props.setId(0);
                }}
              >Cancel</AButton>
              <AButton
                bg={'#0085E4'}
                color={'#FFFF'}
                border={'1px'}
                borderColor={'transparent'}
                w={'full'}
                maxW={'50%'}
                _hover={{
                  color: '#0085E4',
                  bg: '#FFFF',
                  border: '1px',
                  borderColor: '#0085E4'
                }}
                onClick={() => props.setupFee()}
              >Set up</AButton>
            </Flex>
          </ModalFooter>
        </ModalContent>
      </Modal>
    )
  }
