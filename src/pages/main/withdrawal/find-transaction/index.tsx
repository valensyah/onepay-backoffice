import { AButton } from '@/components/button/AButton';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination } from '@/util';
import { Flex, Image, Text } from '@chakra-ui/react';
import axios from 'axios';
import { GeneralConstant } from 'data-design/src/entity/GeneralConstant.entity';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../../cookies.util';

export const getServerSideProps = generateGetServerSideProps('constants');

export default function (props: WithAdminPageProps) {
    const [loading, setLoading] = useState<boolean>(false);
    const [list_general_constant, setListGeneralConstant] = useState<IPagination<GeneralConstant>>({
        total: 0,
        data: []
    });
    const [page, setPage] = useState<number>(0);
    const [limit, setLimit] = useState<number>(10);
    const total_page = Math.ceil(list_general_constant.total / limit);


    useEffect(() => {
    }, [page, limit]);

    return (
        <TemplateAuth
            admin={props.admin}>
            <Flex
                direction={'column'}
                gap={'20px'}>
                <PageStep
                    items={[
                        {
                            label: 'Wthdrawal',
                            href: '/main/withdrawal',
                        },
                        {
                            label: 'Find Transaction',
                        },
                    ]}
                />
                <Flex
                    justify={'space-between'}>
                    <Text
                        fontSize={'1.9em'}
                        fontWeight={900}>
                        Find Withdrawal
                    </Text>

                </Flex>
                <Flex
                    borderRadius={'12px'}
                    bg={'#FFF'}
                    direction={'column'}
                    align="center"
                    minH="400px"
                    position="relative"
                    overflow="hidden"
                    paddingTop={"40px"}
                >
                    <Text
                        as="h2"
                        fontSize="24px"
                        fontWeight="bold"
                        mb="20px">
                        Find Withdrawal
                    </Text>
                    <Flex gap="16px" w="100%" maxW="800px">
                        <input
                            style={{
                                width: '100%',
                                padding: '12px 24px',
                                border: '1px solid #E2E8F0',
                                borderRadius: '12px',
                                fontSize: '16px'
                            }}
                            placeholder="Type Partner Reff ..."
                        />
                        <AButton
                            size="lg"
                            borderRadius={12}
                            bg="#0095FF"
                            color="white"
                            px="32px"
                            _hover={{ bg: '#0077CC' }}>
                            Find Withdrawal
                        </AButton>
                    </Flex>
                    <Flex
                        direction="column"
                        w="100%"
                        maxW="800px"
                        mt="40px"
                        gap="16px">
                        <Flex
                            direction="column"
                            bg="gray.100"
                            borderRadius="12px"
                            p="24px"
                            gap="16px">
                            <Flex justify="space-between" align="center">
                                <Text color="gray.600">Partner Ref#</Text>
                                <Text fontWeight="600">126312716232</Text>
                            </Flex>
                            <Flex justify="space-between" align="center">
                                <Text color="gray.600">Amount</Text>
                                <Text fontWeight="600">Rp. 50.000.000</Text>
                            </Flex>
                            <Flex justify="space-between" align="center">
                                <Text color="gray.600">Fee</Text>
                                <Text fontWeight="600">Rp. 2.000</Text>
                            </Flex>
                            <Flex justify="space-between" align="center">
                                <Text color="gray.600">Status</Text>
                                <Text color="orange.500" fontWeight="500">On Process</Text>
                            </Flex>
                        </Flex>

                        <Flex
                            direction="column"
                            bg="gray.100"
                            borderRadius="12px"
                            p="24px"
                            gap="16px"
                            mt="8px">
                            <Flex justify="space-between" align="center">
                                <Text color="gray.600">Payment Gateway</Text>
                                <Text fontWeight="600">#Paylabs 2</Text>
                            </Flex>
                            <Flex justify="space-between" align="center">
                                <Text color="gray.600">Channel Bank</Text>
                                <Text fontWeight="600">Bank Central Asia</Text>
                            </Flex>
                            <Flex justify="space-between" align="center">
                                <Text color="gray.600">Account Number</Text>
                                <Text fontWeight="600">1123453445</Text>
                            </Flex>
                            <Flex justify="space-between" align="center">
                                <Text color="gray.600">Account Name</Text>
                                <Text fontWeight="600">PT Teknik INdo Mekar</Text>
                            </Flex>
                        </Flex>

                        <Flex justify="center" w="100%" mb="40px">
                            <AButton
                                size="lg"
                                width={"250px"}
                                borderRadius={12}
                                bg="#0095FF"
                                color="white"
                                mt="16px"
                                _hover={{ bg: '#0077CC' }}>
                                Check Status
                            </AButton>
                        </Flex>
                    </Flex>
                </Flex>
            </Flex>
        </TemplateAuth>
    );
}
