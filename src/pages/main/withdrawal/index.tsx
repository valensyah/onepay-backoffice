import { AButton } from "@/components/button/AButton";
import { PageStep } from "@/components/page-step/PageStep";
import { TemplateAuth } from "@/template-auth";
import { Divider, Flex, Text, Modal, ModalOverlay, ModalContent, ModalHeader, ModalCloseButton, ModalBody, ModalFooter } from "@chakra-ui/react";
import Image from "next/image";
import { generateGetServerSideProps, WithAdminPageProps } from "cookies.util";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import SelectPg from "@/components/withdrawal/select-pg";
import AmountAndDestination from "@/components/withdrawal/amount-and-destination";
import Summary from "@/components/withdrawal/summary";
import Link from "next/link";
import { useRouter } from "next/navigation";

export const getServerSideProps = generateGetServerSideProps('whitelist-ip');

export default function Withdrawal(props: WithAdminPageProps) {
  const params = useSearchParams();
  const router = useRouter();
  const [selectedPgCode, setSelectedPgCode] = useState<string>('');
  const [selectedChannel, setSelectedChannel] = useState<string>('');
  const [acc_number, setAccNumber] = useState<number>(0);
  const [amount, setAmount] = useState<number>(0);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isVerified, setIsVerified] = useState<boolean>(false);

  async function handleConfirmTransfer() {
    setIsModalOpen(false);
    router.replace(`/main/withdrawal`);
  }

  return (
    <TemplateAuth admin={props.admin}>
        <Flex direction={'column'} gap={'15px'}>
            <PageStep 
                items={[{
                label: 'Withdrawal'
            }]} />
            <Flex justify={'space-between'} mb={'38px'}>
                <Text fontSize={'1.9em'} fontWeight={900}>
                    Withdrawal
                </Text>
                <AButton bg={'#0085E4'} py={'8px'} px={'16px'} rounded={'full'} color={'white'}>
                    <Flex gap={'8px'}>
                        <Image
                            src={'/icons/find-transaction.svg'}
                            alt={'find transaction'}
                            width={18}
                            height={18}
                            objectFit="contain"
                        />
                        <Text fontWeight={400}>
                            Track Withdrawal
                        </Text>
                    </Flex>
                </AButton>
            </Flex>
            <Flex direction={'column'} gap={'16px'} pt={'16px'} pb={'40px'} px={'20px'} rounded={'lg'} bg={'white'}>
                {
                    !isVerified ? <>
                        <Flex w={'100%'} justify={'center'} gap={'8px'} py={'16px'} alignItems={'center'}>
                            <Text color={'#0085E4'}>Select PG</Text>
                            <Divider w={'15px'} />
                            <Text color={ params && (params.get('pg_code') || params.get('token')) ? '#0085E4' : '#555770' }>Amount & Destination</Text>
                            <Divider w={'15px'} />
                            <Text color={ params && params.get('token') ? '#0085E4' : '#555770' }>Summary</Text>
                        </Flex>
                        {
                            (!params.get('pg_code') && 
                            !params.get('token')) && 
                            <SelectPg 
                                selectedPgCode={selectedPgCode} 
                                setSelectedPgCode={setSelectedPgCode} 
                            />
                        }
                        {
                            params.get('pg_code') && <AmountAndDestination 
                                selectedChannel={selectedChannel} 
                                setSelectedChannel={setSelectedChannel} 
                                acc_number={acc_number}
                                setAccNumber={setAccNumber}
                                amount={amount}
                                setAmount={setAmount}
                            />
                        }
                        {
                            params.get('token') && <Summary confirm={setIsModalOpen} />
                        }
                    </> : <>
                        <Flex direction={'column'} w={'100%'} justify={'center'} gap={'8px'} alignItems={'center'} pt={'14px'}>
                            <Image src={'/icons/transaction-process.svg'} objectFit="containe" width={94} height={82} alt={""} />
                            <Text color={'#252525'} fontSize={'22px'} fontWeight={'semibold'}>Transfer Is Being Processed</Text>
                        </Flex>
                        <Flex direction={'column'} gap={'10px'} py={'16px'} px={'20px'} rounded={'lg'} border={'0.5px'} shadow={'sm'} borderColor={'#7E8587'} bg={'#F5F4F5'}>
                            <Flex direction={'column'} gap={'4px'}>
                                <Flex gap={'10px'} alignItems={'center'}>
                                    <Text color={'#252525'} fontSize={'22px'} fontWeight={'semibold'}>126312716232</Text>
                                    <AButton border={'1px'} borderColor={'#0085E4'} rounded={'full'} bg={'#EDF6FF'} color={'#0085E4'} px={'17px'} py={'4px'}>
                                        Copy
                                    </AButton>
                                </Flex>
                                <Flex direction={'row'} gap={'8px'} alignItems={'center'}>
                                    <Image src={'/icons/icon-info-blue.svg'} width={18} height={18} alt={'icon info blue'} />
                                    <Text color={'#555770'} fontWeight={'semibold'} fontSize={'12px'}>Important: Save this Withdrawal ID to track the status of your withdrawal.</Text>
                                </Flex>
                            </Flex>
                            <Flex direction={'column'} gap={'16px'} w={'100%'}>
                                <Flex direction={'row'} alignItems={'center'} justify={'space-between'} w={'100%'}>
                                    <Text color={'#7E8587'} fontSize={'15px'} fontWeight={400}>Amount</Text>
                                    <Text color={'#555770'} fontSize={'18px'} fontWeight={600}>Rp. 50.000.000</Text>
                                </Flex>
                                <Flex direction={'row'} alignItems={'center'} justify={'space-between'} w={'100%'}>
                                    <Text color={'#7E8587'} fontSize={'15px'} fontWeight={400}>Fee</Text>
                                    <Text color={'#555770'} fontSize={'18px'} fontWeight={600}>Rp. 2.000</Text>
                                </Flex>
                                <Flex direction={'row'} alignItems={'center'} justify={'space-between'} w={'100%'}>
                                    <Text color={'#7E8587'} fontSize={'15px'} fontWeight={400}>Status</Text>
                                    <AButton bg={'#FE6A321A'} rounded={'lg'} color={'#FE6A32'} py={'8px'} px={'10.5px'} fontSize={'14px'}>
                                        On Process
                                    </AButton>
                                </Flex>
                            </Flex>
                        </Flex>
                        <Flex direction={'column'} gap={'10px'} py={'16px'} px={'20px'} rounded={'lg'} border={'0.5px'} shadow={'sm'} borderColor={'#7E8587'} bg={'#F5F4F5'}>
                            <Flex direction={'column'} gap={'16px'} w={'100%'}>
                                <Flex direction={'row'} alignItems={'center'} justify={'space-between'} w={'100%'}>
                                    <Text color={'#7E8587'} fontSize={'15px'} fontWeight={400}>Payment Gateway</Text>
                                    <Text color={'#555770'} fontSize={'18px'} fontWeight={600}>#Paylabs 2</Text>
                                </Flex>
                                <Flex direction={'row'} alignItems={'center'} justify={'space-between'} w={'100%'}>
                                    <Text color={'#7E8587'} fontSize={'15px'} fontWeight={400}>Channel Bank</Text>
                                    <Text color={'#555770'} fontSize={'18px'} fontWeight={600}>Bank Central Asia</Text>
                                </Flex>
                                <Flex direction={'row'} alignItems={'center'} justify={'space-between'} w={'100%'}>
                                    <Text color={'#7E8587'} fontSize={'15px'} fontWeight={400}>Account Number</Text>
                                    <Text color={'#555770'} fontSize={'18px'} fontWeight={600}>1123453445</Text>
                                </Flex>
                                <Flex direction={'row'} alignItems={'center'} justify={'space-between'} w={'100%'}>
                                    <Text color={'#7E8587'} fontSize={'15px'} fontWeight={400}>Account Name</Text>
                                    <Text color={'#555770'} fontSize={'18px'} fontWeight={600}>PT Teknik Indo Mekar</Text>
                                </Flex>
                            </Flex>
                        </Flex>
                        <Flex w={'100%'} justify={'center'} pt={'24px'}>
                            <AButton 
                                border={'1px'} 
                                borderColor={'#7E8587'} 
                                bg={'transparent'} 
                                rounded={'full'} 
                                color={'#7E8587'} 
                                py={'13px'} 
                                px={'59px'}
                                onClick={() => {setIsVerified(false)}}
                            >
                                <Link href={'/main/withdrawal'} passHref>
                                    <Text w={'100%'} h={'100%'}>Close</Text>
                                </Link>
                            </AButton>
                        </Flex>
                    </>
                }
            </Flex>
        </Flex>
        <Modal isOpen={isModalOpen} onClose={() => {setIsModalOpen(false)}}>
            <ModalOverlay />
            <ModalContent>
                <ModalHeader p={'24px'} borderBottom={'1px'} borderColor={'#D9DBE9'} color={'#6E7191'} fontSize={'16px'}>Confirm Transfer</ModalHeader>
                <ModalBody py={'20px'}>
                    <Text px={'20px'} pb={'20px'}>Are you sure want to proceed with this Transfer? you can review the details before Transfer</Text>
                </ModalBody>
                <ModalFooter w={'100%'} pb={'40px'}>
                    <AButton w={'50%'} py={'13px'} color={'#0085E4'} bg={'#FFFFFF'} border={'1px'} borderColor={'#0085E4'} rounded={'full'} onClick={() => {setIsModalOpen(false)}}>Review Detail</AButton>
                    <AButton w={'50%'} py={'13px'} ml={'24px'} color={'#FFFFFF'} bg={'#0085E4'} rounded={'full'} onClick={() => handleConfirmTransfer()}>Confirm Transfer</AButton>
                </ModalFooter>
            </ModalContent>
        </Modal>
    </TemplateAuth>
  );
}