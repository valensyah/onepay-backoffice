import { AButton } from '@/components/button/AButton';
import { TemplateAuth } from '@/template-auth';
import { Box, Flex, Text, Tab, TabList, TabPanel, TabPanels, Tabs } from '@chakra-ui/react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../cookies.util';
import { Back } from '@/components/back/Back';
import { PageStep } from '@/components/page-step/PageStep';
import { 
  BusinessInformationTab, 
  PICDataTab, 
  DocumentsTab, 
  BankAccountTab 
} from '@/components/merchant-partner';

export const getServerSideProps = generateGetServerSideProps('merchant-verified');

export default function MerchantPartnerForm(props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState<boolean>(false);
  const [merchantData, setMerchantData] = useState<any>(null);
  const [isApproved, setIsApproved] = useState<boolean>(false);
  const [isDataLoading, setIsDataLoading] = useState<boolean>(true);
  const [loading_province, setLoadingProvince] = useState<boolean>(false);
  const [loading_district, setLoadingDistrict] = useState<boolean>(false);
  const [loading_city, setLoadingCity] = useState<boolean>(false);
  const [loading_subdistrict, setLoadingSubdistrict] = useState<boolean>(false);
  
  
  // Business type state
  const [businessType, setBusinessType] = useState<'LEGAL_ENTITY' | 'PERSONAL'>('LEGAL_ENTITY');
  const [entityType, setEntityType] = useState<string>('PT');

  // Form data state
  const [data, setData] = useState({
    company: {
      business_name: '',
      company_name: '',
      website: '',
      role: '',
      phone_number: '',
      industry: '',
      employee_count: '',
      transaction_size: '',
      province_id: '',
      province_name: '',
      district_id: '',
      district_name: '',
      city_id: '',
      city_name: '',
      subdistrict_id: '',
      subdistrict_name: '',
      address: '',
      akta_pendirian: '',
      surat_izin_operasional: '',
      nib_perusahaan: '',
      nib_number: '',
      npwp_perusahaan: '',
      npwp_company: '',
      surat_kuasa: '',
      akta_perubahan: '',
      identitas_komisaris: '',
      npwp_komisaris: '',
      nama_komisaris: '',
      ktp_komisaris: '',
      // Personal type documents
      nama_lengkap: '',
      nomor_ktp: '',
      foto_selfie_ktp: '',
      foto_ktp: '',
      akta_pendirian_pdf: '',
      nomor_pokok_wajib_pajak: '',
      npwp: ''
    },
    pic: {
      business_name: '',
      business_email: '',
      business_phone: '',
      technical_name: '',
      technical_email: '',
      technical_phone: '',
      finance_name: '',
      finance_email: '',
      finance_phone: ''
    }
  });
  
  // Dummy data for dropdowns
  const list_province = [
    { id: 'DKI_JAKARTA', value: 'DKI JAKARTA' },
    { id: 'JAWA_BARAT', value: 'JAWA BARAT' },
    { id: 'JAWA_TENGAH', value: 'JAWA TENGAH' },
    { id: 'JAWA_TIMUR', value: 'JAWA TIMUR' }
  ];
  
  const list_district = [
    { id: 'MENTENG', value: 'Menteng' },
    { id: 'TANAH_ABANG', value: 'Tanah Abang' },
    { id: 'GAMBIR', value: 'Gambir' },
    { id: 'SAWAH_BESAR', value: 'Sawah Besar' }
  ];
  
  const list_city = [
    { id: 'JAKARTA_PUSAT', value: 'Jakarta Pusat' },
    { id: 'JAKARTA_SELATAN', value: 'Jakarta Selatan' },
    { id: 'JAKARTA_BARAT', value: 'Jakarta Barat' },
    { id: 'JAKARTA_TIMUR', value: 'Jakarta Timur' }
  ];
  
  const list_subdistrict = [
    { id: 'MENTENG_SUB', value: 'Menteng' },
    { id: 'GONDANGDIA', value: 'Gondangdia' },
    { id: 'CIKINI', value: 'Cikini' },
    { id: 'PEGANGSAAN', value: 'Pegangsaan' }
  ];
  

  // Dummy API function to simulate fetching merchant data
  const fetchMerchantData = async (merchantId: string) => {
    setIsDataLoading(true);
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Dummy data - you can modify the status to test different scenarios
    const dummyMerchantData = {
      id: merchantId,
      business_name: 'System House',
      status: 'APPROVED', // Change to 'PENDING' or other status to test different scenarios
      // status: 'PENDING', // Change to 'PENDING' or other status to test different scenarios
      // business_type: 'PERSONAL',
      business_type: 'LEGAL_ENTITY',
      logo: '/default_merchant_logo.png',
      name: 'System House',
      email: 'admin@systemhouse.com',
      company_data: {
        business_name: 'System House',
        company_name: 'PT System Sistem Indonesia',
        website: 'www.systemhouse.com',
        role: 'Finance',
        phone_number: '+62 888223456',
        industry: 'Technology',
        employee_count: '51-100',
        transaction_size: 'IDR 150jt - 500jt',
        province_id: 'DKI_JAKARTA',
        province_name: 'DKI JAKARTA',
        district_id: 'MENTENG',
        district_name: 'Menteng',
        city_id: 'JAKARTA_PUSAT',
        city_name: 'Jakarta Pusat',
        subdistrict_id: 'MENTENG_SUB',
        subdistrict_name: 'Menteng',
        address: 'Jl. Menteng Raya No. 123'
      },
      pic_data: {
        business_name: 'Jane Smith',
        business_email: 'jane@systemhouse.com',
        business_phone: '+62 888252545',
        technical_name: 'Mike Johnson',
        technical_email: 'mike@systemhouse.com',
        technical_phone: '+62 888252546',
        finance_name: 'Sarah Wilson',
        finance_email: 'sarah@systemhouse.com',
        finance_phone: '+62 888252547'
      },
      documents: {
        // Legal Entity Documents
        akta_pendirian: 'Akta Pendirian.pdf',
        surat_izin_operasional: 'Surat Izin Operasional.pdf',
        nib_perusahaan: 'NIB Perusahaan.pdf',
        nib_number: '3030 3030 3030',
        npwp_perusahaan: 'NPWP Perusahaan.pdf',
        npwp_company: '90.123.456.7-890.123',
        surat_kuasa: 'Surat Kuasa.pdf',
        akta_perubahan: 'Akta Perubahan.pdf',
        nama_komisaris: 'Roland',
        ktp_komisaris: '3030 3030 3030',
        identitas_komisaris: 'Identitas Pribadi Komisaris.jpg',
        npwp_komisaris: 'NPWP Komisaris.jpg',
        // Personal Documents
        nama_lengkap: 'Budiman',
        nomor_ktp: '3030 3030 3030',
        nomor_pokok_wajib_pajak: '90.123.456.7-890.123',
        foto_selfie_ktp: 'NPWP Komisaris.jpg',
        foto_ktp: 'Akta Pendirian.pdf',
        npwp_personal: 'NPWP Komisaris.jpg'
      },
      bank_data: {
        account_name: 'System House',
        account_number: '9090 9090 9090',
        bank_name: 'Bank Mandiri'
      }
    };
    
    setMerchantData(dummyMerchantData);
    setIsApproved(dummyMerchantData.status === 'APPROVED');
    
    // Set business type from fetched data
    if (dummyMerchantData.business_type) {
      setBusinessType(dummyMerchantData.business_type as 'LEGAL_ENTITY' | 'PERSONAL');
    }
    
    // Pre-fill form data if merchant data exists
    if (dummyMerchantData.company_data) {
      setData(prevData => ({
        ...prevData,
        company: {
          ...prevData.company,
          ...dummyMerchantData.company_data,
          // Add document data if exists (for both Legal Entity and Personal)
          ...(dummyMerchantData.documents && {
            // Legal Entity Documents
            akta_pendirian: dummyMerchantData.documents.akta_pendirian || '',
            surat_izin_operasional: dummyMerchantData.documents.surat_izin_operasional || '',
            nib_perusahaan: dummyMerchantData.documents.nib_perusahaan || '',
            nib_number: dummyMerchantData.documents.nib_number || '',
            npwp_perusahaan: dummyMerchantData.documents.npwp_perusahaan || '',
            npwp_company: dummyMerchantData.documents.npwp_company || '',
            surat_kuasa: dummyMerchantData.documents.surat_kuasa || '',
            akta_perubahan: dummyMerchantData.documents.akta_perubahan || '',
            nama_komisaris: dummyMerchantData.documents.nama_komisaris || '',
            ktp_komisaris: dummyMerchantData.documents.ktp_komisaris || '',
            identitas_komisaris: dummyMerchantData.documents.identitas_komisaris || '',
            npwp_komisaris: dummyMerchantData.documents.npwp_komisaris || '',
            // Personal Documents
            nama_lengkap: dummyMerchantData.documents.nama_lengkap || '',
            nomor_ktp: dummyMerchantData.documents.nomor_ktp || '',
            nomor_pokok_wajib_pajak: dummyMerchantData.documents.nomor_pokok_wajib_pajak || '',
            foto_selfie_ktp: dummyMerchantData.documents.foto_selfie_ktp || '',
            foto_ktp: dummyMerchantData.documents.foto_ktp || '',
            npwp: dummyMerchantData.documents.npwp_personal || ''
          })
        },
        // Add PIC data if exists
        pic: {
          ...prevData.pic,
          ...(dummyMerchantData.pic_data && {
            business_name: dummyMerchantData.pic_data.business_name || '',
            business_email: dummyMerchantData.pic_data.business_email || '',
            business_phone: dummyMerchantData.pic_data.business_phone || '',
            technical_name: dummyMerchantData.pic_data.technical_name || '',
            technical_email: dummyMerchantData.pic_data.technical_email || '',
            technical_phone: dummyMerchantData.pic_data.technical_phone || '',
            finance_name: dummyMerchantData.pic_data.finance_name || '',
            finance_email: dummyMerchantData.pic_data.finance_email || '',
            finance_phone: dummyMerchantData.pic_data.finance_phone || ''
          })
        }
      }));
    }
    
    setIsDataLoading(false);
  };

  // useEffect to fetch merchant data on component mount
  useEffect(() => {
    if (id) {
      fetchMerchantData(id as string);
    }
  }, [id]);

  // Save Data handler
  const handleSaveData = () => {
    setLoading(true);
    console.log('Saving data...', data);
    setTimeout(() => {
      setLoading(false);
      alert('Data saved successfully!');
    }, 1000);
  };

  // Submit handler
  const handleSubmit = () => {
    setLoading(true);
    console.log('Submitting form...', data);
    setTimeout(() => {
      setLoading(false);
      alert('Form submitted successfully!');
    }, 1500);
  };

  // Loading state
  if (isDataLoading) {
    return (
      <TemplateAuth admin={props.admin}>
        <Flex direction={'column'} gap={'12px'} align="center" justify="center" minH="400px">
          <Text fontSize="lg">Loading merchant data...</Text>
        </Flex>
      </TemplateAuth>
    );
  }

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'12px'}>
        {/* Status Display */}
        {merchantData && (
          <Box bg={isApproved ? '#E8F5E8' : '#FFF3CD'} p={4} borderRadius="md" mb={4}>
            <Flex align="center" gap={2}>
              <Text fontSize="sm" fontWeight="bold" color={isApproved ? '#155724' : '#856404'}>
                Status: {merchantData.status}
              </Text>
              <Text fontSize="sm" color={isApproved ? '#155724' : '#856404'}>
                {isApproved 
                  ? '✅ This merchant is approved. Data is view-only.' 
                  : '⚠️ This merchant is not yet approved. You can edit the data.'}
              </Text>
            </Flex>
          </Box>
        )}

        <Flex direction={'column'} gap={'12px'}>
          <PageStep
            items={[
              { label: 'Merchant', href: '#' },
              { label: 'Verified Merchant', href: `/main/merchant-production` },
              { label: 'Detail' },
            ]}
          />

          <Flex justify="space-between" align="center">
            <Back />
            <Flex gap={4}>
              <AButton
                size="md"
                variant="outline"
                colorScheme="blue"
                onClick={handleSaveData}
                isLoading={loading}
                minW="120px"
                disabled={isApproved}
              >
                Save Data
              </AButton>
              <AButton
                size="md"
                colorScheme="blue"
                onClick={handleSubmit}
                isLoading={loading}
                minW="120px"
                disabled={isApproved}
              >
                Submit
              </AButton>
            </Flex>
          </Flex>
        </Flex>

        <Tabs orientation="vertical" size={"lg"} variant='unstyled'>
          <TabList>
            <Tab _selected={{ color: '#2394E5', bg: '#FFFFFF', boxShadow: 'inset 4px 0px 0px #2394E5' }} _focus={{ boxShadow: 'inset 4px 0px 0px #2394E5 !important' }} color={'#14142B'} bg={'#FFF'} style={{ justifyContent: 'left', margin: '1px' }} width={'300px'} fontSize={'1.2em'} fontWeight={700} lineHeight={'2.5em'}>
              {!isApproved && (
                <Box 
                    as="span" 
                    mr={3} 
                    w="30px" 
                    h="30px" 
                    bg="#F5F4F5" 
                    color="#8F90A6" 
                    borderRadius="full" 
                    display="inline-flex" 
                    alignItems="center" 
                    justifyContent="center" 
                    fontSize="14px"
                    fontWeight="bold"
                    sx={{
                    '.chakra-tabs__tab[aria-selected=true] &': {
                        bg: '#EDF6FF',
                        color: '#2394E5'
                    }
                    }}
                >
                    1
                </Box>
              )}
              Business Information
            </Tab>
            {businessType === 'LEGAL_ENTITY' && (
              <Tab _selected={{ color: '#2394E5', bg: '#FFFFFF', boxShadow: 'inset 4px 0px 0px #0F4F7F' }} _focus={{ boxShadow: 'inset 4px 0px 0px #2394E5 !important' }} color={'#14142B'} bg={'#FFF'} style={{ justifyContent: 'left', margin: '1px' }} width={'300px'} fontSize={'1.2em'} fontWeight={700} lineHeight={'2.5em'}>
                {!isApproved && (
                    <Box 
                        as="span" 
                        mr={3} 
                        w="30px" 
                        h="30px" 
                        bg="#F5F4F5" 
                        color="#8F90A6" 
                        borderRadius="full" 
                        display="inline-flex" 
                        alignItems="center" 
                        justifyContent="center" 
                        fontSize="14px"
                        fontWeight="bold"
                        sx={{
                            '.chakra-tabs__tab[aria-selected=true] &': {
                            bg: '#EDF6FF',
                            color: '#2394E5'
                            }
                        }}
                    >
                        2
                    </Box>
                )}
                PIC Data
              </Tab>
            )}
            <Tab _selected={{ color: '#2394E5', bg: '#FFFFFF', boxShadow: 'inset 4px 0px 0px #0F4F7F' }} _focus={{ boxShadow: 'inset 4px 0px 0px #2394E5 !important' }} color={'#14142B'} bg={'#FFF'} style={{ justifyContent: 'left', margin: '1px' }} width={'300px'} fontSize={'1.2em'} fontWeight={700} lineHeight={'2.5em'}>
              {!isApproved && (
                <Box 
                  as="span" 
                  mr={3} 
                  w="30px" 
                  h="30px" 
                  bg="#F5F4F5" 
                  color="#8F90A6" 
                  borderRadius="full" 
                  display="inline-flex" 
                  alignItems="center" 
                  justifyContent="center" 
                  fontSize="14px"
                  fontWeight="bold"
                  sx={{
                    '.chakra-tabs__tab[aria-selected=true] &': {
                      bg: '#EDF6FF',
                      color: '#2394E5'
                    }
                  }}
                >
                  {businessType === 'LEGAL_ENTITY' ? '3' : '2'}
                </Box>
              )}
              Documents
            </Tab>
            <Tab _selected={{ color: '#2394E5', bg: '#FFFFFF', boxShadow: 'inset 4px 0px 0px #0F4F7F' }} _focus={{ boxShadow: 'inset 4px 0px 0px #2394E5 !important' }} color={'#14142B'} bg={'#FFF'} style={{ justifyContent: 'left', margin: '1px' }} width={'300px'} fontSize={'1.2em'} fontWeight={700} lineHeight={'2.5em'}>
              {!isApproved && (
                <Box 
                  as="span" 
                  mr={3} 
                  w="30px" 
                  h="30px" 
                  bg="#F5F4F5" 
                  color="#8F90A6" 
                  borderRadius="full" 
                  display="inline-flex" 
                  alignItems="center" 
                  justifyContent="center" 
                  fontSize="14px"
                  fontWeight="bold"
                  sx={{
                    '.chakra-tabs__tab[aria-selected=true] &': {
                      bg: '#EDF6FF',
                      color: '#2394E5'
                    }
                  }}
                >
                  {businessType === 'LEGAL_ENTITY' ? '4' : '3'}
                </Box>
              )}
              Bank Account
            </Tab>
          </TabList>
          <TabPanels>
            <TabPanel bg={'#fff'} ml={'2px'}>
              <BusinessInformationTab
                data={data}
                setData={setData}
                businessType={businessType}
                setBusinessType={setBusinessType}
                entityType={entityType}
                setEntityType={setEntityType}
                isApproved={isApproved}
                merchantData={merchantData}
                loading_province={loading_province}
                loading_district={loading_district}
                loading_city={loading_city}
                loading_subdistrict={loading_subdistrict}
                list_province={list_province}
                list_district={list_district}
                list_city={list_city}
                list_subdistrict={list_subdistrict}
              />
            </TabPanel>
            {businessType === 'LEGAL_ENTITY' && (
              <TabPanel bg={'#fff'} ml={'2px'}>
                <PICDataTab
                  data={data}
                  setData={setData}
                  isApproved={isApproved}
                />
              </TabPanel>
            )}
            <TabPanel bg={'#fff'} ml={'2px'}>
              <DocumentsTab
                businessType={businessType}
                isApproved={isApproved}
                merchantData={merchantData}
                data={data}
                setData={setData}
              />
            </TabPanel>
            <TabPanel bg={'#fff'} ml={'2px'}>
              <BankAccountTab
                isApproved={isApproved}
                merchantData={merchantData}
              />
            </TabPanel>
          </TabPanels>
        </Tabs>
      </Flex>
    </TemplateAuth>
  );
}
