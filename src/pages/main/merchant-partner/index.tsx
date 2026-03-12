import { AButton } from '@/components/button/AButton';
import { numberFormatter } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { Box, Flex, Image, Tab, TabList, TabPanel, TabPanels, Tabs, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { MerchantTable } from '@/components/table/MerchantPartnerTable';
import axios from 'axios';
import { generatePartnerGetServerSideProps, WithPartnerPageProps } from 'cookies-partner.util';
import { TemplateAuthPartner } from '@/template-auth-partner';

export const getServerSideProps = generatePartnerGetServerSideProps();

export default function (props: WithPartnerPageProps) {
    const [loading, setLoading] = useState<boolean>(false);
    const [loading_download, setLoadingDownload] = useState<boolean>(false);

    interface SummaryMerchant {
        verified: number
        basic: number
        inactive: number
        waiting_for_approval?: number
    }
    const [summary, setSummary] = useState<SummaryMerchant>({
        verified: 0,
        basic: 0,
        inactive: 0,
        waiting_for_approval: 0
    });

    async function init() {
        setLoading(true);
        try {
            setSummary((await axios.get('/merchant-partner-summary')).data);
        } catch (err: any) {
            alert(err.response.data.toString());
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        init();
    }, []);


    return (
        <TemplateAuthPartner
            partner={props.partner}>
            <Flex
                direction={'column'}
                gap={'20px'}>
                <PageStep
                    items={[{
                        label: 'Merchant Binaan',
                        href: '#',
                    }]} />
                <Flex
                    justify={'space-between'}>
                    <Text
                        fontSize={'1.9em'}
                        fontWeight={900}>
                        Merchant Binaan
                    </Text>
                    <Flex gap={'12px'}>
                        <AButton
                            onClick={() => window.location.href = '/main/merchant-partner/create'}
                            isLoading={loading_download}
                            leftIcon={<Image src={'/icons/icon-add2.svg'} />}>
                            Create Merchant
                        </AButton>
                    </Flex>
                </Flex>
                <ShadowContainer p={'20px'}>
                    <Flex direction="column" gap={'20px'} w="100%">
                        <Flex align="center" gap={'10px'}>
                            <Image src='/icons/layout-grid.svg' w='10px' h='10px' alt='icon' />
                            <Text color="#6B7280" fontSize="16px" fontWeight="600">Total Merchant</Text>
                            <Text color="#2394E5" fontSize="20px" fontWeight="bold">
                                {numberFormatter.format(summary.basic + summary.verified + summary.inactive + (summary.waiting_for_approval || 0))}
                            </Text>
                        </Flex>
                        <Flex align="center" justify="space-between" w="100%" flex={1}>
                            <Flex direction="column" align="center" flex={1}>
                                <Text color="#9CA3AF" fontSize="14px">Basic</Text>
                                <Text color="#374151" fontSize="20px" fontWeight="bold" mt={"8px"}>
                                    {numberFormatter.format(summary.basic)}
                                </Text>
                            </Flex>
                            <Box w="1px" h="40px" bg="#E5E7EB" />
                            <Flex direction="column" align="center" flex={1}>
                                <Text color="#9CA3AF" fontSize="14px">Waiting Approval</Text>
                                <Text color="#374151" fontSize="20px" fontWeight="bold" mt={"8px"}>
                                    {numberFormatter.format(summary.waiting_for_approval || 0)}
                                </Text>
                            </Flex>
                            <Box w="1px" h="40px" bg="#E5E7EB" />
                            <Flex direction="column" align="center" flex={1}>
                                <Text color="#9CA3AF" fontSize="14px">Verified</Text>
                                <Text color="#374151" fontSize="20px" fontWeight="bold" mt={"8px"}>
                                    {numberFormatter.format(summary.verified)}
                                </Text>
                            </Flex>
                            <Box w="1px" h="40px" bg="#E5E7EB" />
                            <Flex direction="column" align="center" flex={1}>
                                <Text color="#9CA3AF" fontSize="14px">Inactive</Text>
                                <Text color="#374151" fontSize="20px" fontWeight="bold" mt={"8px"}>
                                    {numberFormatter.format(summary.inactive)}
                                </Text>
                            </Flex>
                        </Flex>
                    </Flex>
                </ShadowContainer>
                <ShadowContainer p={'0px'}>
                    <Tabs w={'100%'}>
                        <TabList borderBottom="none">
                            <Tab py={3} px={5} _selected={{ color: '#2394E5', borderColor: '#2394E5' }}>Basic</Tab>
                            <Tab py={3} px={5} _selected={{ color: '#2394E5', borderColor: '#2394E5' }}>Verified</Tab>
                        </TabList>
                        <TabPanels>
                            <TabPanel>
                                <MerchantTable
                                    onlyBasic={true}
                                />
                            </TabPanel>
                            <TabPanel>
                                <MerchantTable
                                    onlyBasic={false}
                                />
                            </TabPanel>
                        </TabPanels>
                    </Tabs>
                </ShadowContainer>
            </Flex>
        </TemplateAuthPartner>
    );
}
