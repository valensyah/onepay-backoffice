import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { TemplateAuth } from '@/template-auth';
import { Box, Flex, Text, Image, Tab, TabList, TabPanel, TabPanels, Tabs, Divider } from '@chakra-ui/react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../cookies.util';
import { Back } from '@/components/back/Back';
import { PageStep } from '@/components/page-step/PageStep';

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
      // status: 'APPROVED', // Change to 'PENDING' or other status to test different scenarios
      business_type: 'PERSONAL',
      // business_type: 'LEGAL_ENTITY',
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
              Business Information
            </Tab>
            {businessType === 'LEGAL_ENTITY' && (
              <Tab _selected={{ color: '#2394E5', bg: '#FFFFFF', boxShadow: 'inset 4px 0px 0px #0F4F7F' }} _focus={{ boxShadow: 'inset 4px 0px 0px #2394E5 !important' }} color={'#14142B'} bg={'#FFF'} style={{ justifyContent: 'left', margin: '1px' }} width={'300px'} fontSize={'1.2em'} fontWeight={700} lineHeight={'2.5em'}>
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
                PIC Data
              </Tab>
            )}
            <Tab _selected={{ color: '#2394E5', bg: '#FFFFFF', boxShadow: 'inset 4px 0px 0px #0F4F7F' }} _focus={{ boxShadow: 'inset 4px 0px 0px #2394E5 !important' }} color={'#14142B'} bg={'#FFF'} style={{ justifyContent: 'left', margin: '1px' }} width={'300px'} fontSize={'1.2em'} fontWeight={700} lineHeight={'2.5em'}>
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
              Documents
            </Tab>
            <Tab _selected={{ color: '#2394E5', bg: '#FFFFFF', boxShadow: 'inset 4px 0px 0px #0F4F7F' }} _focus={{ boxShadow: 'inset 4px 0px 0px #2394E5 !important' }} color={'#14142B'} bg={'#FFF'} style={{ justifyContent: 'left', margin: '1px' }} width={'300px'} fontSize={'1.2em'} fontWeight={700} lineHeight={'2.5em'}>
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
              Bank Account
            </Tab>
          </TabList>
          <TabPanels>
            <TabPanel bg={'#fff'} ml={'2px'}>
              <Box p={4}>
                {/* Your Business Logo Section */}
                <Flex gap={'48px'} mb={8} align="flex-start">
                  <Box w="230px" flex="0 0 auto">
                    <Text 
                      fontSize={'20px'}
                      fontWeight={700}
                      mb={2}
                    >
                      Your Business Logo
                    </Text>
                    <Text fontSize="sm" color="#8F90A6">
                      Must be at least 300x300 px, smaller than 1 MB and png format.
                    </Text>
                  </Box>
                  
                  <Box flex={1}>
                    <Flex align="center" gap={4}>
                      <Box
                        w={20}
                        h={20}
                        bg="#E3F2FD"
                        borderRadius="full"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                      >
                        <Image
                            src={'/onboarding-logo.png'}
                            alt="Business Logo"
                            boxSize="80px"
                            objectFit="cover"
                            borderRadius="full"
                            display={'block'}
                        />
                      </Box>
                      <AButton
                        size="sm"
                        variant="outline"
                        colorScheme="blue"
                        onClick={() => console.log('Upload logo clicked')}
                        disabled={isApproved}
                      >
                        Upload Logo
                      </AButton>
                    </Flex>
                  </Box>
                </Flex>

                <Divider color={'#DBD7D7'} />
                
                {/* What is your Business Type Section */}
                <Flex gap={'48px'} mt={'48px'} mb={8} align="flex-start">
                  <Box w="230px" flex="0 0 auto">
                    <Text 
                      fontSize={'20px'}
                      fontWeight={700}
                      mb={2}
                    >
                      What is your Business Type?
                    </Text>
                  </Box>
                  
                  <Box flex={1}>
                    <Flex gap={4} mb={4}>
                      <Flex 
                        align="center" 
                        gap={2}
                        cursor="pointer"
                        onClick={() => !isApproved && setBusinessType('LEGAL_ENTITY')}
                        style={{ opacity: isApproved ? 0.5 : 1, pointerEvents: isApproved ? 'none' : 'auto' }}
                      >
                        <Box
                          w={4}
                          h={4}
                          borderRadius="full"
                          bg={businessType === 'LEGAL_ENTITY' ? "#2394E5" : "transparent"}
                          border={businessType === 'LEGAL_ENTITY' ? "4px solid #E3F2FD" : "2px solid #C7C9D9"}
                        />
                        <Text 
                          fontWeight="semibold" 
                          color={businessType === 'LEGAL_ENTITY' ? "#2394E5" : "#8F90A6"}
                        >
                          Legal Entity
                        </Text>
                      </Flex>
                      <Flex 
                        align="center" 
                        gap={2}
                        cursor="pointer"
                        onClick={() => !isApproved && setBusinessType('PERSONAL')}
                        style={{ opacity: isApproved ? 0.5 : 1, pointerEvents: isApproved ? 'none' : 'auto' }}
                      >
                        <Box
                          w={4}
                          h={4}
                          borderRadius="full"
                          bg={businessType === 'PERSONAL' ? "#2394E5" : "transparent"}
                          border={businessType === 'PERSONAL' ? "4px solid #E3F2FD" : "2px solid #C7C9D9"}
                        />
                        <Text 
                          fontWeight="semibold" 
                          color={businessType === 'PERSONAL' ? "#2394E5" : "#8F90A6"}
                        >
                          Personal
                        </Text>
                      </Flex>
                    </Flex>
                    
                    {businessType === 'LEGAL_ENTITY' && (
                      <XForm
                        forms={[
                          {
                            label: 'Please choose your entity Type',
                            key: 'entity_type',
                            placeholder: 'PT',
                            required: true,
                            type: 'dropdown',
                            options: [
                              { label: 'PT', value: 'PT' },
                              { label: 'CV', value: 'CV' },
                              { label: 'UD', value: 'UD' },
                              { label: 'Individual', value: 'Individual' }
                            ],
                            value: entityType,
                            disabled: isApproved,
                            onChange: (value: any) => setEntityType(value)
                          }
                        ]}
                      />
                    )}
                  </Box>
                </Flex>
                
                <br />
                <Divider color={'#DBD7D7'} />
                
                {/* Your Business Information Section */}
                <Flex gap={'48px'} mt={'48px'} mb={8} align="flex-start">
                  <Box w="230px" flex="0 0 auto">
                    <Text 
                      fontSize={'20px'}
                      fontWeight={700}
                      mb={2}
                    >
                      Your Business Information
                    </Text>
                  </Box>
                  
                  <Box flex={1}>
                    {businessType === 'PERSONAL' ? (
                      // Personal Business Information Layout
                      <>
                        <Flex gap={'24px'} mb={4}>
                          <Box flex={1}>
                            <XForm
                              forms={[
                                {
                                  label: 'Business Name',
                                  key: 'business_name',
                                  placeholder: 'System House',
                                  required: true,
                                  type: 'text',
                                  value: data.company.business_name,
                                  disabled: true,
                                  onChange: (value: any) => {
                                    setData({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        business_name: value,
                                      },
                                    });
                                  }
                                }
                              ]}
                            />
                            <Text fontSize="sm" color="#8F90A6">This name will show on onepay platform</Text>
                          </Box>
                          <Box flex={1}>
                            <XForm
                              forms={[
                                {
                                  label: 'What is your role?',
                                  key: 'role',
                                  placeholder: 'Finance',
                                  required: true,
                                  type: 'dropdown',
                                  options: [
                                    { label: 'Finance', value: 'Finance' },
                                    { label: 'CEO', value: 'CEO' },
                                    { label: 'CTO', value: 'CTO' },
                                    { label: 'Manager', value: 'Manager' },
                                    { label: 'Other', value: 'Other' }
                                  ],
                                  value: data.company.role,
                                  disabled: isApproved,
                                  onChange: (value: any) => {
                                    setData({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        role: value,
                                      },
                                    });
                                  }
                                }
                              ]}
                            />
                          </Box>
                        </Flex>
                        
                        <Flex gap={'24px'} mb={4}>
                          <Box flex={1}>
                            <XForm
                              forms={[
                                {
                                  label: 'Your Website (Optional)',
                                  key: 'website',
                                  placeholder: 'www.systemhouse.com',
                                  required: false,
                                  type: 'text',
                                  value: data.company.website,
                                  disabled: isApproved,
                                  onChange: (value: any) => {
                                    setData({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        website: value,
                                      },
                                    });
                                  }
                                }
                              ]}
                            />
                          </Box>
                          <Box flex={1}>
                            <XForm
                              forms={[
                                {
                                  label: 'Please enter your mobile number',
                                  key: 'phone_number',
                                  placeholder: '+62 888223456',
                                  required: true,
                                  type: 'text',
                                  value: data.company.phone_number,
                                  disabled: isApproved,
                                  onChange: (phone_number: any) => {
                                    setData({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        phone_number,
                                      },
                                    });
                                  },
                                }
                              ]}
                            />
                          </Box>
                        </Flex>
                      </>
                    ) : (
                      // Legal Entity Business Information Layout (original)
                      <>
                        <Flex gap={'24px'} mb={4}>
                          <Box flex={1}>
                            <XForm
                              forms={[
                                {
                                  label: 'Business Name',
                                  key: 'business_name',
                                  placeholder: 'Enter business name',
                                  required: true,
                                  type: 'text',
                                  value: data.company.business_name,
                                  disabled: true,
                                  onChange: (value: any) => {
                                    setData({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        business_name: value,
                                      },
                                    });
                                  }
                                }
                              ]}
                            />
                            <Text fontSize="sm" color="#8F90A6">This name will show on onepay platform</Text>
                          </Box>
                          <Box flex={1}>
                            <XForm
                              forms={[
                                {
                                  label: 'Company Name',
                                  key: 'company_name',
                                  placeholder: 'Your legal company name',
                                  required: true,
                                  type: 'text',
                                  value: data.company.company_name,
                                  disabled: isApproved,
                                  onChange: (value: any) => {
                                    setData({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        company_name: value,
                                      },
                                    });
                                  }
                                }
                              ]}
                            />
                            <Text fontSize="sm" color="#8F90A6">Your legal company name</Text>
                          </Box>
                        </Flex>
                        
                        <Flex gap={'24px'} mb={4}>
                          <Box flex={1}>
                            <XForm
                              forms={[
                                {
                                  label: 'Your Website (Optional)',
                                  key: 'website',
                                  placeholder: 'Enter website URL',
                                  required: false,
                                  type: 'text',
                                  value: data.company.website,
                                  disabled: isApproved,
                                  onChange: (value: any) => {
                                    setData({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        website: value,
                                      },
                                    });
                                  }
                                }
                              ]}
                            />
                          </Box>
                          <Box flex={1}>
                            <XForm
                              forms={[
                                {
                                  label: 'What is your role?',
                                  key: 'role',
                                  placeholder: 'Finance',
                                  required: true,
                                  type: 'dropdown',
                                  options: [
                                    { label: 'Finance', value: 'Finance' },
                                    { label: 'CEO', value: 'CEO' },
                                    { label: 'CTO', value: 'CTO' },
                                    { label: 'Manager', value: 'Manager' },
                                    { label: 'Other', value: 'Other' }
                                  ],
                                  value: data.company.role,
                                  disabled: isApproved,
                                  onChange: (value: any) => {
                                    setData({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        role: value,
                                      },
                                    });
                                  }
                                }
                              ]}
                            />
                          </Box>
                        </Flex>
                        
                        <Flex gap={'24px'} mb={4}>
                          <Box flex={1} />
                          <Box flex={1}>
                            <XForm
                              forms={[
                                {
                                  label: 'Please enter your mobile number',
                                  key: 'phone_number',
                                  placeholder: 'Enter your mobile number',
                                  required: true,
                                  type: 'text',
                                  value: data.company.phone_number,
                                  disabled: isApproved,
                                  onChange: (phone_number: any) => {
                                    setData({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        phone_number,
                                      },
                                    });
                                  },
                                }
                              ]}
                            />
                          </Box>
                        </Flex>
                      </>
                    )}
                  </Box>
                </Flex>

                <br />
                <Divider color={'#DBD7D7'} />
                
                {/* Your Business Detail Section */}
                <Flex gap={'48px'} mt={'48px'} mb={8} align="flex-start">
                  <Box w="230px" flex="0 0 auto">
                    <Text 
                      fontSize={'20px'}
                      fontWeight={700}
                      mb={2}
                    >
                      Your Business Detail
                    </Text>
                  </Box>
                  
                  <Box flex={1} mb={4}>
                    <Box flex={1} mb={4}>
                      <XForm
                        forms={[
                          {
                            label: 'Which industry your business in?',
                            key: 'industry',
                            placeholder: 'Services',
                            required: true,
                            type: 'dropdown',
                            options: [
                              { label: 'Services', value: 'Services' },
                              { label: 'Technology', value: 'Technology' },
                              { label: 'Finance', value: 'Finance' },
                              { label: 'Healthcare', value: 'Healthcare' },
                              { label: 'Education', value: 'Education' },
                              { label: 'Retail', value: 'Retail' }
                            ],
                            value: data.company.industry,
                            disabled: isApproved,
                            onChange: (value: any) => {
                              setData({
                                ...data,
                                company: {
                                  ...data.company,
                                  industry: value,
                                },
                              });
                            }
                          }
                        ]}
                      />
                    </Box>
                    
                    <Box flex={1} mb={4}>
                    <XForm
                        forms={[
                        {
                            label: 'How many employees are there in your company?',
                            key: 'employee_count',
                            placeholder: '1-10',
                            required: true,
                            type: 'dropdown',
                            options: [
                            { label: '1-10', value: '1-10' },
                            { label: '11-50', value: '11-50' },
                            { label: '51-100', value: '51-100' },
                            { label: '101-500', value: '101-500' },
                            { label: '500+', value: '500+' }
                            ],
                            value: data.company.employee_count,
                            disabled: isApproved,
                            onChange: (value: any) => {
                            setData({
                                ...data,
                                company: {
                                ...data.company,
                                employee_count: value,
                                },
                            });
                            }
                        }
                        ]}
                    />
                    </Box>
                    <Box flex={1} mb={4}>
                    <XForm
                        forms={[
                        {
                            label: 'What is your average transaction size per Month?',
                            key: 'transaction_size',
                            placeholder: '<IDR 150jt',
                            required: true,
                            type: 'dropdown',
                            options: [
                            { label: '<IDR 150jt', value: '<IDR 150jt' },
                            { label: 'IDR 150jt - 500jt', value: 'IDR 150jt - 500jt' },
                            { label: 'IDR 500jt - 1M', value: 'IDR 500jt - 1M' },
                            { label: '>IDR 1M', value: '>IDR 1M' }
                            ],
                            value: data.company.transaction_size,
                            disabled: isApproved,
                            onChange: (value: any) => {
                            setData({
                                ...data,
                                company: {
                                ...data.company,
                                transaction_size: value,
                                },
                            });
                            }
                        }
                        ]}
                    />
                    </Box>
                  </Box>
                </Flex>

                <br />
                <Divider color={'#DBD7D7'} />
                
                {/* Your Business Address Section */}
                <Flex gap={'48px'} mt={'48px'} mb={'120px'} align="flex-start">
                  <Box w="230px" flex="0 0 auto">
                    <Text 
                      fontSize={'20px'}
                      fontWeight={700}
                      mb={2}
                    >
                      Your Business Address
                    </Text>
                  </Box>
                  
                  <Box flex={1}>
                    <Flex gap={'24px'} mb={4}>
                      <Box flex={1}>
                        <XForm
                          forms={[
                            {
                              label: 'Provinsi',
                              key: 'province_id',
                              placeholder: 'Pilih',
                              required: true,
                              type: 'dropdown',
                              loading: loading_province,
                              options: list_province.map((p) => ({
                                label: p.value,
                                value: p.id,
                              })),
                              value: data.company.province_id,
                              disabled: isApproved,
                              onChange(province_id: any) {
                                const province_name = list_province.find(
                                  (p) => p.id == province_id,
                                )?.value || '';
                                setData({
                                  ...data,
                                  company: {
                                    ...data.company,
                                    province_id,
                                    province_name,
                                  },
                                });
                              },
                            }
                          ]}
                        />
                      </Box>
                      <Box flex={1}>
                        <XForm
                          forms={[
                            {
                              label: 'Kecamatan',
                              key: 'district_id',
                              placeholder: 'Pilih',
                              required: true,
                              type: 'dropdown',
                              loading: loading_district,
                              options: list_district.map((p) => ({
                                label: p.value,
                                value: p.id,
                              })),
                              value: data.company.district_id,
                              disabled: isApproved,
                              onChange(district_id: any) {
                                const district_name = list_district.find(
                                  (p) => p.id == district_id,
                                )?.value || '';
                                setData({
                                  ...data,
                                  company: {
                                    ...data.company,
                                    district_id,
                                    district_name,
                                  },
                                });
                              },
                            }
                          ]}
                        />
                      </Box>
                    </Flex>
                    
                    <Flex gap={'24px'} mb={4}>
                      <Box flex={1}>
                        <XForm
                          forms={[
                            {
                              label: 'Kota/Kabupaten',
                              key: 'city_id',
                              placeholder: 'Pilih',
                              required: true,
                              type: 'dropdown',
                              loading: loading_city,
                              options: list_city.map((p) => ({
                                label: p.value,
                                value: p.id,
                              })),
                              value: data.company.city_id,
                              disabled: isApproved,
                              onChange(city_id: any) {
                                const city_name = list_city.find(
                                  (p) => p.id == city_id,
                                )?.value || '';
                                setData({
                                  ...data,
                                  company: {
                                    ...data.company,
                                    city_id,
                                    city_name,
                                  },
                                });
                              },
                            }
                          ]}
                        />
                      </Box>
                      <Box flex={1}>
                        <XForm
                          forms={[
                            {
                              label: 'Kelurahan',
                              key: 'subdistrict_id',
                              placeholder: 'Pilih',
                              required: true,
                              type: 'dropdown',
                              loading: loading_subdistrict,
                              options: list_subdistrict.map((p) => ({
                                label: p.value,
                                value: p.id,
                              })),
                              value: data.company.subdistrict_id,
                              disabled: isApproved,
                              onChange(subdistrict_id: any) {
                                const subdistrict_name = list_subdistrict.find(
                                  (p) => p.id == subdistrict_id,
                                )?.value || '';
                                setData({
                                  ...data,
                                  company: {
                                    ...data.company,
                                    subdistrict_id,
                                    subdistrict_name,
                                  },
                                });
                              },
                            }
                          ]}
                        />
                      </Box>
                    </Flex>
                    
                    <Box>
                      <XForm
                        forms={[
                          {
                            label: 'Alamat',
                            key: 'address',
                            placeholder: 'Enter your business address',
                            required: true,
                            type: 'textarea',
                            value: data.company.address,
                            disabled: isApproved,
                            onChange: (value: any) => {
                              setData({
                                ...data,
                                company: {
                                  ...data.company,
                                  address: value,
                                },
                              });
                            }
                          }
                        ]}
                      />
                    </Box>
                  </Box>
                </Flex>
              </Box>
            </TabPanel>
            {businessType === 'LEGAL_ENTITY' && (
              <TabPanel bg={'#fff'} ml={'2px'}>
                <Box p={4}>
                  {/* PIC Business Section */}
                  <Flex gap={'48px'} mb={8} align="flex-start">
                    <Box w="230px" flex="0 0 auto">
                      <Text 
                        fontSize={'20px'}
                        fontWeight={700}
                        mb={2}
                      >
                        PIC Business
                      </Text>
                    </Box>
                    
                    <Box flex={1}>
                      <Flex gap={'24px'}>
                        <XForm
                          forms={[
                            {
                              label: 'Name',
                              key: 'business_pic_name',
                              placeholder: 'Enter name',
                              required: true,
                              type: 'text',
                              value: data.pic.business_name,
                              disabled: isApproved,
                              onChange: (value: any) => {
                                setData({
                                  ...data,
                                  pic: {
                                    ...data.pic,
                                    business_name: value,
                                  },
                                });
                              }
                            },
                            {
                              label: 'Mobile Number',
                              key: 'business_pic_phone',
                              placeholder: 'Enter mobile number',
                              required: true,
                              type: 'text',
                              value: data.pic.business_phone,
                              disabled: isApproved,
                              onChange: (value: any) => {
                                setData({
                                  ...data,
                                  pic: {
                                    ...data.pic,
                                    business_phone: value,
                                  },
                                });
                              }
                            }
                          ]}
                        />
                        <XForm
                          forms={[
                            {
                              label: 'Email',
                              key: 'business_pic_email',
                              placeholder: 'Enter email',
                              required: true,
                              type: 'text',
                              value: data.pic.business_email,
                              disabled: isApproved,
                              onChange: (value: any) => {
                                setData({
                                  ...data,
                                  pic: {
                                    ...data.pic,
                                    business_email: value,
                                  },
                                });
                              }
                            }
                          ]}
                        />
                      </Flex>
                    </Box>
                  </Flex>

                  <Divider color={'#DBD7D7'} />

                  {/* PIC Technical Section */}
                  <Flex gap={'48px'} mt={'48px'} mb={8} align="flex-start">
                    <Box w="230px" flex="0 0 auto">
                      <Text 
                        fontSize={'20px'}
                        fontWeight={700}
                        mb={2}
                      >
                        PIC Technical
                      </Text>
                    </Box>
                    
                    <Box flex={1}>
                      <Flex gap={'24px'} mb={4}>
                        <Box flex={1}>
                          <XForm
                            forms={[
                              {
                                label: 'Name',
                                key: 'technical_pic_name',
                                placeholder: 'Enter name',
                                required: true,
                                type: 'text',
                                value: data.pic.technical_name,
                                disabled: isApproved,
                                onChange: (value: any) => {
                                  setData({
                                    ...data,
                                    pic: {
                                      ...data.pic,
                                      technical_name: value,
                                    },
                                  });
                                }
                              }
                            ]}
                          />
                        </Box>
                        <Box flex={1}>
                          <XForm
                            forms={[
                              {
                                label: 'Email',
                                key: 'technical_pic_email',
                                placeholder: 'Enter email',
                                required: true,
                                type: 'text',
                                value: data.pic.technical_email,
                                disabled: isApproved,
                                onChange: (value: any) => {
                                  setData({
                                    ...data,
                                    pic: {
                                      ...data.pic,
                                      technical_email: value,
                                    },
                                  });
                                }
                              }
                            ]}
                          />
                        </Box>
                      </Flex>
                      
                      <Box>
                        <XForm
                          forms={[
                            {
                              label: 'Mobile Number',
                              key: 'technical_pic_phone',
                              placeholder: 'Enter mobile number',
                              required: true,
                              type: 'text',
                              value: data.pic.technical_phone,
                              disabled: isApproved,
                              onChange: (value: any) => {
                                setData({
                                  ...data,
                                  pic: {
                                    ...data.pic,
                                    technical_phone: value,
                                  },
                                });
                              }
                            }
                          ]}
                        />
                      </Box>
                    </Box>
                  </Flex>

                  <Divider color={'#DBD7D7'} />

                  {/* PIC Finance Section */}
                  <Flex gap={'48px'} mt={'48px'} mb={'120px'} align="flex-start">
                    <Box w="230px" flex="0 0 auto">
                      <Text 
                        fontSize={'20px'}
                        fontWeight={700}
                        mb={2}
                      >
                        PIC Finance
                      </Text>
                    </Box>
                    
                    <Box flex={1}>
                      <Flex gap={'24px'} mb={4}>
                        <Box flex={1}>
                          <XForm
                            forms={[
                              {
                                label: 'Name',
                                key: 'finance_pic_name',
                                placeholder: 'Enter name',
                                required: true,
                                type: 'text',
                                value: data.pic.finance_name,
                                disabled: isApproved,
                                onChange: (value: any) => {
                                  setData({
                                    ...data,
                                    pic: {
                                      ...data.pic,
                                      finance_name: value,
                                    },
                                  });
                                }
                              }
                            ]}
                          />
                        </Box>
                        <Box flex={1}>
                          <XForm
                            forms={[
                              {
                                label: 'Email',
                                key: 'finance_pic_email',
                                placeholder: 'Enter email',
                                required: true,
                                type: 'text',
                                value: data.pic.finance_email,
                                disabled: isApproved,
                                onChange: (value: any) => {
                                  setData({
                                    ...data,
                                    pic: {
                                      ...data.pic,
                                      finance_email: value,
                                    },
                                  });
                                }
                              }
                            ]}
                          />
                        </Box>
                      </Flex>
                      
                      <Box>
                        <XForm
                          forms={[
                            {
                              label: 'Mobile Number',
                              key: 'finance_pic_phone',
                              placeholder: 'Enter mobile number',
                              required: true,
                              type: 'text',
                              value: data.pic.finance_phone,
                              disabled: isApproved,
                              onChange: (value: any) => {
                                setData({
                                  ...data,
                                  pic: {
                                    ...data.pic,
                                    finance_phone: value,
                                  },
                                });
                              }
                            }
                          ]}
                        />
                      </Box>
                    </Box>
                  </Flex>
                </Box>
              </TabPanel>
            )}
            <TabPanel bg={'#fff'} ml={'2px'}>
              <Box p={4}>
                {businessType === 'LEGAL_ENTITY' ? (
                  // Legal Entity Documents
                  <>
                    {/* Your Business Documents Section */}
                    <Box mb={12}>
                      <Text 
                        fontSize={'18px'}
                        fontWeight={600}
                        mb={6}
                        color="#333"
                      >
                        Your Business Documents
                      </Text>
                      
                      {/* Documents Grid */}
                      <Box 
                        display="grid" 
                        gridTemplateColumns="repeat(2, 1fr)" 
                        gap={6}
                        bg="#F8F9FA"
                        p={6}
                        borderRadius="md"
                        border="1px solid #E9ECEF"
                      >
                        {/* Akta Pendirian */}
                        <Box>
                          <Text fontSize="sm" fontWeight="500" color="#6C757D" mb={2}>
                            Akta Pendirian
                          </Text>
                          <Box 
                            bg="#E3F2FD" 
                            p={3} 
                            borderRadius="md" 
                            border="1px solid #BBDEFB"
                            textAlign="center"
                            cursor={isApproved ? 'not-allowed' : 'pointer'}
                            opacity={isApproved ? 0.6 : 1}
                          >
                            <Text fontSize="sm" color="#1976D2">{merchantData?.documents?.akta_pendirian || 'Akta Pendirian.pdf'}</Text>
                          </Box>
                        </Box>

                        {/* Surat Izin Operasional */}
                        <Box>
                          <Text fontSize="sm" fontWeight="500" color="#6C757D" mb={2}>
                            Surat Izin Operasional
                          </Text>
                          <Box 
                            bg="#E3F2FD" 
                            p={3} 
                            borderRadius="md" 
                            border="1px solid #BBDEFB"
                            textAlign="center"
                            cursor={isApproved ? 'not-allowed' : 'pointer'}
                            opacity={isApproved ? 0.6 : 1}
                          >
                            <Text fontSize="sm" color="#1976D2">{merchantData?.documents?.surat_izin_operasional || 'Surat Izin Operasional.pdf'}</Text>
                          </Box>
                        </Box>

                        {/* NIB Perusahaan */}
                        <Box>
                          <Text fontSize="sm" fontWeight="500" color="#6C757D" mb={2}>
                            NIB Perusahaan
                          </Text>
                          <Box 
                            bg="#E3F2FD" 
                            p={3} 
                            borderRadius="md" 
                            border="1px solid #BBDEFB"
                            textAlign="center"
                            cursor={isApproved ? 'not-allowed' : 'pointer'}
                            opacity={isApproved ? 0.6 : 1}
                          >
                            <Text fontSize="sm" color="#1976D2">{merchantData?.documents?.nib_perusahaan || 'NIB Perusahaan.pdf'}</Text>
                          </Box>
                        </Box>

                        {/* NPWP Perusahaan */}
                        <Box>
                          <Text fontSize="sm" fontWeight="500" color="#6C757D" mb={2}>
                            NPWP Perusahaan
                          </Text>
                          <Box 
                            bg="#E3F2FD" 
                            p={3} 
                            borderRadius="md" 
                            border="1px solid #BBDEFB"
                            textAlign="center"
                            cursor={isApproved ? 'not-allowed' : 'pointer'}
                            opacity={isApproved ? 0.6 : 1}
                          >
                            <Text fontSize="sm" color="#1976D2">{merchantData?.documents?.npwp_perusahaan || 'NPWP Perusahaan.pdf'}</Text>
                          </Box>
                        </Box>

                        {/* Nomor NIB/TDP/SIUP */}
                        <Box>
                          <Text fontSize="sm" fontWeight="500" color="#6C757D" mb={2}>
                            Nomor NIB/TDP/SIUP
                          </Text>
                          <Box 
                            bg="#F8F9FA" 
                            p={3} 
                            borderRadius="md" 
                            border="1px solid #DEE2E6"
                          >
                            <Text fontSize="sm" color="#495057">{merchantData?.documents?.nib_number || '3030 3030 3030'}</Text>
                          </Box>
                        </Box>

                        {/* Nomor Pokok Wajib Pajak Perusahaan */}
                        <Box>
                          <Text fontSize="sm" fontWeight="500" color="#6C757D" mb={2}>
                            Nomor Pokok Wajib Pajak Perusahaan
                          </Text>
                          <Box 
                            bg="#F8F9FA" 
                            p={3} 
                            borderRadius="md" 
                            border="1px solid #DEE2E6"
                          >
                            <Text fontSize="sm" color="#495057">{merchantData?.documents?.npwp_company || '90.123.456.7-890.123'}</Text>
                          </Box>
                        </Box>

                        {/* Surat Kuasa */}
                        <Box>
                          <Text fontSize="sm" fontWeight="500" color="#6C757D" mb={2}>
                            Surat Kuasa
                          </Text>
                          <Box 
                            bg="#E3F2FD" 
                            p={3} 
                            borderRadius="md" 
                            border="1px solid #BBDEFB"
                            textAlign="center"
                            cursor={isApproved ? 'not-allowed' : 'pointer'}
                            opacity={isApproved ? 0.6 : 1}
                          >
                            <Text fontSize="sm" color="#1976D2">{merchantData?.documents?.surat_kuasa || 'Surat Kuasa.pdf'}</Text>
                          </Box>
                        </Box>

                        {/* Akta Perubahan (Optional) */}
                        <Box>
                          <Text fontSize="sm" fontWeight="500" color="#6C757D" mb={2}>
                            Akta Perubahan <Text as="span" color="#6C757D">(Optional)</Text>
                          </Text>
                          <Box 
                            bg="#E3F2FD" 
                            p={3} 
                            borderRadius="md" 
                            border="1px solid #BBDEFB"
                            textAlign="center"
                            cursor={isApproved ? 'not-allowed' : 'pointer'}
                            opacity={isApproved ? 0.6 : 1}
                          >
                            <Text fontSize="sm" color="#1976D2">{merchantData?.documents?.akta_perubahan || 'Akta Perubahan.pdf'}</Text>
                          </Box>
                        </Box>
                      </Box>
                    </Box>

                    {/* Data Komesiaris/Direksi Section */}
                    <Box>
                      <Text 
                        fontSize={'18px'}
                        fontWeight={600}
                        mb={6}
                        color="#333"
                      >
                        Data Komesiaris/Direksi
                      </Text>
                      
                      {/* Komisaris Grid */}
                      <Box 
                        display="grid" 
                        gridTemplateColumns="repeat(2, 1fr)" 
                        gap={6}
                        bg="#F8F9FA"
                        p={6}
                        borderRadius="md"
                        border="1px solid #E9ECEF"
                      >
                        {/* Nama Lengkap */}
                        <Box>
                          <Text fontSize="sm" fontWeight="500" color="#6C757D" mb={2}>
                            Nama Lengkap
                          </Text>
                          <Box 
                            bg="#F8F9FA" 
                            p={3} 
                            borderRadius="md" 
                            border="1px solid #DEE2E6"
                          >
                            <Text fontSize="sm" color="#495057">{merchantData?.documents?.nama_komisaris || 'Roland'}</Text>
                          </Box>
                        </Box>

                        {/* NPWP Komisaris/Direksi */}
                        <Box>
                          <Text fontSize="sm" fontWeight="500" color="#6C757D" mb={2}>
                            NPWP Komisaris/Direksi
                          </Text>
                          <Box 
                            bg="#E3F2FD" 
                            p={3} 
                            borderRadius="md" 
                            border="1px solid #BBDEFB"
                            textAlign="center"
                            cursor={isApproved ? 'not-allowed' : 'pointer'}
                            opacity={isApproved ? 0.6 : 1}
                          >
                            <Text fontSize="sm" color="#1976D2">{merchantData?.documents?.npwp_komisaris || 'NPWP Komisaris.jpg'}</Text>
                          </Box>
                        </Box>

                        {/* Nomor KTP */}
                        <Box>
                          <Text fontSize="sm" fontWeight="500" color="#6C757D" mb={2}>
                            Nomor KTP
                          </Text>
                          <Box 
                            bg="#F8F9FA" 
                            p={3} 
                            borderRadius="md" 
                            border="1px solid #DEE2E6"
                          >
                            <Text fontSize="sm" color="#495057">{merchantData?.documents?.ktp_komisaris || '3030 3030 3030'}</Text>
                          </Box>
                        </Box>

                        {/* Identitas Pribadi Komisaris/Direksi */}
                        <Box>
                          <Text fontSize="sm" fontWeight="500" color="#6C757D" mb={2}>
                            Identitas Pribadi Komisaris/Direksi
                          </Text>
                          <Box 
                            bg="#E3F2FD" 
                            p={3} 
                            borderRadius="md" 
                            border="1px solid #BBDEFB"
                            textAlign="center"
                            cursor={isApproved ? 'not-allowed' : 'pointer'}
                            opacity={isApproved ? 0.6 : 1}
                          >
                            <Text fontSize="sm" color="#1976D2">{merchantData?.documents?.identitas_komisaris || 'Identitas Pribadi Komisaris.jpg'}</Text>
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                  </>
                ) : (
                  // Personal Documents
                  <>
                    {/* Personal Business Documents Section */}
                    <Box>
                      <Text 
                        fontSize={'18px'}
                        fontWeight={600}
                        mb={6}
                        color="#333"
                      >
                        Your Business Documents
                      </Text>
                      
                      {/* Personal Documents Grid */}
                      <Box 
                        display="grid" 
                        gridTemplateColumns="repeat(2, 1fr)" 
                        gap={6}
                        bg="#F8F9FA"
                        p={6}
                        borderRadius="md"
                        border="1px solid #E9ECEF"
                      >
                        {/* Nama Lengkap */}
                        <Box>
                          <Text fontSize="sm" fontWeight="500" color="#6C757D" mb={2}>
                            Nama Lengkap <Text as="span" color="#E74C3C">*</Text>
                          </Text>
                          <Box 
                            bg="#F8F9FA" 
                            p={3} 
                            borderRadius="md" 
                            border="1px solid #DEE2E6"
                          >
                            <Text fontSize="sm" color="#495057">{merchantData?.documents?.nama_lengkap || 'Budiman'}</Text>
                          </Box>
                        </Box>

                        {/* Foto Selfie dengan KTP */}
                        <Box>
                          <Text fontSize="sm" fontWeight="500" color="#6C757D" mb={2}>
                            Foto Selfie dengan KTP <Text as="span" color="#E74C3C">*</Text>
                          </Text>
                          <Box 
                            bg="#E3F2FD" 
                            p={3} 
                            borderRadius="md" 
                            border="1px solid #BBDEFB"
                            textAlign="center"
                            cursor={isApproved ? 'not-allowed' : 'pointer'}
                            opacity={isApproved ? 0.6 : 1}
                          >
                            <Text fontSize="sm" color="#1976D2">{merchantData?.documents?.foto_selfie_ktp || 'NPWP Komisaris.jpg'}</Text>
                          </Box>
                        </Box>

                        {/* Nomor KTP */}
                        <Box>
                          <Text fontSize="sm" fontWeight="500" color="#6C757D" mb={2}>
                            Nomor KTP <Text as="span" color="#E74C3C">*</Text>
                          </Text>
                          <Box 
                            bg="#F8F9FA" 
                            p={3} 
                            borderRadius="md" 
                            border="1px solid #DEE2E6"
                          >
                            <Text fontSize="sm" color="#495057">{merchantData?.documents?.nomor_ktp || '3030 3030 3030'}</Text>
                          </Box>
                        </Box>

                        {/* Foto KTP */}
                        <Box>
                          <Text fontSize="sm" fontWeight="500" color="#6C757D" mb={2}>
                            Foto KTP <Text as="span" color="#E74C3C">*</Text>
                          </Text>
                          <Box 
                            bg="#E3F2FD" 
                            p={3} 
                            borderRadius="md" 
                            border="1px solid #BBDEFB"
                            textAlign="center"
                            cursor={isApproved ? 'not-allowed' : 'pointer'}
                            opacity={isApproved ? 0.6 : 1}
                          >
                            <Text fontSize="sm" color="#1976D2">{merchantData?.documents?.foto_ktp || 'Akta Pendirian.pdf'}</Text>
                          </Box>
                        </Box>

                        {/* Nomor Pokok Wajib Pajak */}
                        <Box>
                          <Text fontSize="sm" fontWeight="500" color="#6C757D" mb={2}>
                            Nomor Pokok Wajib Pajak <Text as="span" color="#E74C3C">*</Text>
                          </Text>
                          <Box 
                            bg="#F8F9FA" 
                            p={3} 
                            borderRadius="md" 
                            border="1px solid #DEE2E6"
                          >
                            <Text fontSize="sm" color="#495057">{merchantData?.documents?.nomor_pokok_wajib_pajak || '90.123.456.7-890.123'}</Text>
                          </Box>
                        </Box>

                        {/* NPWP */}
                        <Box>
                          <Text fontSize="sm" fontWeight="500" color="#6C757D" mb={2}>
                            NPWP
                          </Text>
                          <Box 
                            bg="#E3F2FD" 
                            p={3} 
                            borderRadius="md" 
                            border="1px solid #BBDEFB"
                            textAlign="center"
                            cursor={isApproved ? 'not-allowed' : 'pointer'}
                            opacity={isApproved ? 0.6 : 1}
                          >
                            <Text fontSize="sm" color="#1976D2">{merchantData?.documents?.npwp_personal || 'NPWP Komisaris.jpg'}</Text>
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                  </>
                )}
              </Box>
            </TabPanel>
            <TabPanel bg={'#fff'} ml={'2px'}>
              <Box p={4}>
                {/* Bank Account Section */}
                <Flex gap={'48px'} mb={'20px'} align="flex-start">
                  <Box w="230px" flex="0 0 auto">
                    <Text 
                      fontSize={'20px'}
                      fontWeight={700}
                      mb={2}
                    >
                      Bank Account
                    </Text>
                  </Box>
                  
                  <Box flex={1}>
                    <Flex gap={'24px'} mb={4}>
                      <Box flex={1}>
                        <XForm
                          forms={[
                            {
                              label: 'Account Name',
                              key: 'account_name',
                              placeholder: 'Enter account name',
                              required: true,
                              type: 'text',
                              value: merchantData?.bank_data?.account_name || 'System House',
                              disabled: isApproved,
                              onChange: () => {}
                            }
                          ]}
                        />
                      </Box>
                      <Box flex={1}>
                        <XForm
                          forms={[
                            {
                              label: 'Account Number',
                              key: 'account_number',
                              placeholder: 'Enter account number',
                              required: true,
                              type: 'text',
                              value: merchantData?.bank_data?.account_number || '9090 9090 9090',
                              disabled: isApproved,
                              onChange: () => {}
                            }
                          ]}
                        />
                      </Box>
                    </Flex>
                    
                    <Box>
                      <XForm
                        forms={[
                          {
                            label: 'Bank',
                            key: 'bank',
                            placeholder: 'Bank Mandiri',
                            required: true,
                            type: 'dropdown',
                            options: [
                              { label: 'Bank Mandiri', value: 'Bank Mandiri' },
                              { label: 'Bank BCA', value: 'Bank BCA' },
                              { label: 'Bank BNI', value: 'Bank BNI' },
                              { label: 'Bank BRI', value: 'Bank BRI' },
                              { label: 'Bank CIMB Niaga', value: 'Bank CIMB Niaga' }
                            ],
                            value: merchantData?.bank_data?.bank_name || 'Bank Mandiri',
                            disabled: isApproved,
                            onChange: () => {}
                          }
                        ]}
                      />
                    </Box>
                  </Box>
                </Flex>
              </Box>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </Flex>
    </TemplateAuth>
  );
}
