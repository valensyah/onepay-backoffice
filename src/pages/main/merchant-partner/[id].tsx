import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { TemplateAuth } from '@/template-auth';
import { Box, Flex, Text, Image, Tab, TabList, TabPanel, TabPanels, Tabs, Table, TableContainer, Tbody, Td, Th, Thead, Tr, Divider, Alert, AlertIcon, AlertTitle, AlertDescription, CloseButton, useDisclosure } from '@chakra-ui/react';
import { useState } from 'react';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../cookies.util';
import { Back } from '@/components/back/Back';
import { PageStep } from '@/components/page-step/PageStep';

export const getServerSideProps = generateGetServerSideProps('merchant-verified');

export default function MerchantPartnerForm(props: WithAdminPageProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [loading_province, setLoadingProvince] = useState<boolean>(false);
  const [loading_district, setLoadingDistrict] = useState<boolean>(false);
  const [loading_city, setLoadingCity] = useState<boolean>(false);
  const [loading_subdistrict, setLoadingSubdistrict] = useState<boolean>(false);
  
  // Document upload loading states
  const [loading_akta_pendirian, setLoadingAktaPendirian] = useState<boolean>(false);
  const [loading_surat_izin_operasional, setLoadingSuratIzinOperasional] = useState<boolean>(false);
  const [loading_nib_perusahaan, setLoadingNibPerusahaan] = useState<boolean>(false);
  const [loading_npwp_perusahaan, setLoadingNpwpPerusahaan] = useState<boolean>(false);
  const [loading_surat_kuasa, setLoadingSuratKuasa] = useState<boolean>(false);
  const [loading_akta_perubahan, setLoadingAktaPerubahan] = useState<boolean>(false);
  const [loading_identitas_komisaris, setLoadingIdentitasKomisaris] = useState<boolean>(false);
  const [loading_npwp_komisaris, setLoadingNpwpKomisaris] = useState<boolean>(false);
  
  // Personal document loading states
  const [loading_foto_selfie_ktp, setLoadingFotoSelfieKtp] = useState<boolean>(false);
  const [loading_foto_ktp, setLoadingFotoKtp] = useState<boolean>(false);
  const [loading_akta_pendirian_pdf, setLoadingAktaPendirianPdf] = useState<boolean>(false);
  const [loading_npwp_personal, setLoadingNpwpPersonal] = useState<boolean>(false);
  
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
  
  // Form errors state
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  
  // Alert state
  const [alertMessages, setAlertMessages] = useState<string[]>([]);
  const { isOpen: isAlertOpen, onOpen: onAlertOpen, onClose: onAlertClose } = useDisclosure();
  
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
  
  // Validation function
  const validatePhoneNumberChange = (value: string, field: string) => {
    if (value && !value.startsWith('+62')) {
      setErrors({ ...errors, [field]: 'Phone number must start with +62' });
    } else {
      const newErrors = { ...errors };
      delete newErrors[field];
      setErrors(newErrors);
    }
  };

  // Dummy data for the merchant profile
  const profile_data = {
    status: 'VERIFIED',
    business_type: 'LEGAL_ENTITY',
    logo: '/default_merchant_logo.png',
    name: 'System House',
    email: 'admin@systemhouse.com',
    list_user: [
      {
        role: 'ADMIN',
        name: 'John Doe'
      }
    ],
    merchant_legal_entity_detail: [
      {
        business_name: 'System House',
        company_name: 'PT System Sistem Indonesia',
        business_line: { label: 'Finance' },
        number_of_employees: { label: '50-100 employees' },
        transaction_size_monthly: { label: 'Rp 100M - 500M' }
      }
    ],
    list_legal_entity_pic: [
      {
        type: 'BUSINESS',
        name: 'Jane Smith',
        phone_number: '+62 888252545',
        email: 'jane@systemhouse.com'
      },
      {
        type: 'TECHNICAL',
        name: 'Mike Johnson',
        phone_number: '+62 888252546',
        email: 'mike@systemhouse.com'
      },
      {
        type: 'FINANCE',
        name: 'Sarah Wilson',
        phone_number: '+62 888252547',
        email: 'sarah@systemhouse.com'
      }
    ],
    list_bank_account: [
      {
        bank_name: 'Bank BCA',
        bank_account_number: '1234567890',
        bank_account_name: 'PT System Sistem Indonesia'
      }
    ]
  };

  // Enums for comparison
  const MerchantStatus = {
    PENDING: 'PENDING',
    VERIFIED: 'VERIFIED'
  };

  const BusinessType = {
    PERSONAL: 'PERSONAL',
    LEGAL_ENTITY: 'LEGAL_ENTITY'
  };

  const MerchantUserRole = {
    ADMIN: 'ADMIN'
  };

  const LegalEntityPICDataType = {
    BUSINESS: 'BUSINESS',
    TECHNICAL: 'TECHNICAL',
    FINANCE: 'FINANCE'
  };

  const upgradeAccount = () => {
    setLoading(true);
    console.log('Upgrading account...');
    setTimeout(() => {
      setLoading(false);
      alert('Account upgraded successfully!');
    }, 1000);
  };

  // Validation function
  const validateFormData = () => {
    const validationErrors: string[] = [];
    
    // Business Information validation
    if (!data.company.business_name.trim()) {
      validationErrors.push('Business name cannot be empty');
    }
    
    if (businessType === 'LEGAL_ENTITY' && !data.company.company_name.trim()) {
      validationErrors.push('Company name cannot be empty');
    }
    
    if (!data.company.role.trim()) {
      validationErrors.push('Role cannot be empty');
    }
    
    if (!data.company.phone_number.trim()) {
      validationErrors.push('Mobile number cannot be empty');
    } else if (!data.company.phone_number.startsWith('+62')) {
      validationErrors.push('Mobile number must start with +62');
    }
    
    // Business Detail validation
    if (!data.company.industry.trim()) {
      validationErrors.push('Industry cannot be empty');
    }
    
    if (!data.company.employee_count.trim()) {
      validationErrors.push('Employee count cannot be empty');
    }
    
    if (!data.company.transaction_size.trim()) {
      validationErrors.push('Transaction size cannot be empty');
    }
    
    // Address validation
    if (!data.company.province_id.trim()) {
      validationErrors.push('Province cannot be empty');
    }
    
    if (!data.company.district_id.trim()) {
      validationErrors.push('District cannot be empty');
    }
    
    if (!data.company.city_id.trim()) {
      validationErrors.push('City cannot be empty');
    }
    
    if (!data.company.subdistrict_id.trim()) {
      validationErrors.push('Subdistrict cannot be empty');
    }
    
    if (!data.company.address.trim()) {
      validationErrors.push('Address cannot be empty');
    }
    
    // Document validation based on business type
    if (businessType === 'LEGAL_ENTITY') {
      // PIC validation for Legal Entity
      if (!data.pic.business_name.trim()) {
        validationErrors.push('Business PIC name cannot be empty');
      }
      
      if (!data.pic.business_email.trim()) {
        validationErrors.push('Business PIC email cannot be empty');
      } else if (!/\S+@\S+\.\S+/.test(data.pic.business_email)) {
        validationErrors.push('Business PIC email is invalid');
      }
      
      if (!data.pic.business_phone.trim()) {
        validationErrors.push('Business PIC phone cannot be empty');
      } else if (!data.pic.business_phone.startsWith('+62')) {
        validationErrors.push('Business PIC phone must start with +62');
      }
      
      // Legal Entity Documents validation
      if (!data.company.akta_pendirian) {
        validationErrors.push('Akta Pendirian document is required');
      }
      if (!data.company.surat_izin_operasional) {
        validationErrors.push('Surat Izin Operasional document is required');
      }
      if (!data.company.nib_perusahaan) {
        validationErrors.push('NIB Perusahaan document is required');
      }
      if (!data.company.nib_number.trim()) {
        validationErrors.push('NIB number cannot be empty');
      }
      if (!data.company.npwp_perusahaan) {
        validationErrors.push('NPWP Perusahaan document is required');
      }
      if (!data.company.npwp_company.trim()) {
        validationErrors.push('NPWP company number cannot be empty');
      }
      if (!data.company.surat_kuasa) {
        validationErrors.push('Surat Kuasa document is required');
      }
      if (!data.company.nama_komisaris.trim()) {
        validationErrors.push('Commissioner/Director name cannot be empty');
      }
      if (!data.company.ktp_komisaris.trim()) {
        validationErrors.push('Commissioner/Director KTP number cannot be empty');
      }
      if (!data.company.identitas_komisaris) {
        validationErrors.push('Commissioner/Director identity document is required');
      }
      if (!data.company.npwp_komisaris) {
        validationErrors.push('Commissioner/Director NPWP document is required');
      }
    } else {
      // Personal Documents validation
      if (!data.company.nama_lengkap.trim()) {
        validationErrors.push('Full name cannot be empty');
      }
      if (!data.company.nomor_ktp.trim()) {
        validationErrors.push('KTP number cannot be empty');
      }
      if (!data.company.nomor_pokok_wajib_pajak.trim()) {
        validationErrors.push('NPWP number cannot be empty');
      }
      if (!data.company.foto_selfie_ktp) {
        validationErrors.push('Selfie with KTP photo is required');
      }
      if (!data.company.foto_ktp) {
        validationErrors.push('KTP photo is required');
      }
      if (!data.company.npwp) {
        validationErrors.push('NPWP document is required');
      }
    }
    
    return validationErrors;
  };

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
    const validationErrors = validateFormData();
    
    if (validationErrors.length > 0) {
      setAlertMessages(validationErrors);
      onAlertOpen();
      return;
    }
    
    setLoading(true);
    console.log('Submitting form...', data);
    setTimeout(() => {
      setLoading(false);
      alert('Form submitted successfully!');
    }, 1500);
  };

  // Mock upload file function
  const uploadFile = async (file: any, setLoading: (loading: boolean) => void): Promise<string> => {
    setLoading(true);
    // Simulate file upload
    await new Promise(resolve => setTimeout(resolve, 2000));
    setLoading(false);
    return `uploaded-${file.name}`;
  };


  // Dummy component placeholders
  const LegalEntityDocuments = ({ merchant }: { merchant: any }) => (
    <Box>
      <Text fontSize="md" mb={4}>Legal Entity Documents (Dummy Component)</Text>
      <Text fontSize="sm" color="gray.600">
        - Company Registration Certificate<br/>
        - Tax Registration Certificate<br/>
        - Business License<br/>
        - Director's ID Card
      </Text>
    </Box>
  );

  const PersonalEntityDocuments = ({ merchant }: { merchant: any }) => (
    <Box>
      <Text fontSize="md" mb={4}>Personal Entity Documents (Dummy Component)</Text>
      <Text fontSize="sm" color="gray.600">
        - Personal ID Card<br/>
        - Tax Registration Number<br/>
        - Business Registration Certificate
      </Text>
    </Box>
  );

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'12px'}>
        <Flex direction={'column'} gap={'12px'}>
          <PageStep
            items={[
              { label: 'Merchant', href: '#' },
              { label: 'Verified Merchant', href: `/main/merchant-production` },
              { label: 'Detail' },
            ]}
          />

        {/* Alert Modal - positioned above buttons */}
        {isAlertOpen && (
          <Box
            mb={4}
            w="100%"
          >
            <Alert status="error" borderRadius="md" boxShadow="lg">
              <Flex direction="row" gap={4} position="relative">
                <AlertIcon />
                <Box flex="1" color={'#E04D51'}>
                  <AlertTitle fontSize="lg">Modal Window</AlertTitle>
                  <AlertDescription>
                    <Text fontWeight="bold" mb={2}>Tabs Business Information</Text>
                    <Box>
                      {alertMessages.map((message, index) => (
                        <div key={index}>• {message}</div>
                      ))}
                    </Box>
                    {businessType === 'LEGAL_ENTITY' && alertMessages.some(msg => 
                      msg.includes('document') || msg.includes('NPWP') || msg.includes('Commissioner')
                    ) && (
                      <>
                        <Text fontWeight="bold" mt={3} mb={2}>Tabs Documents</Text>
                        <Box>
                          <div>• NPWP cannot be empty</div>
                        </Box>
                      </>
                    )}
                  </AlertDescription>
                </Box>
              </Flex>
              <CloseButton
                position="absolute"
                right="8px"
                top="8px"
                onClick={onAlertClose}
              />
            </Alert>
          </Box>
        )}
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
              >
                Save Data
              </AButton>
              <AButton
                size="md"
                colorScheme="blue"
                onClick={handleSubmit}
                isLoading={loading}
                minW="120px"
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
                        onClick={() => setBusinessType('LEGAL_ENTITY')}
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
                        onClick={() => setBusinessType('PERSONAL')}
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
                        label_color="#2394E5"
                        forms={[
                          {
                            label: 'Please choose your entity Type',
                            key: 'entity_type',
                            error: errors['entity_type'],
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
                                  error: errors['business_name'],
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
                                  error: errors['role'],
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
                                  error: errors['website'],
                                  placeholder: 'www.systemhouse.com',
                                  required: false,
                                  type: 'text',
                                  value: data.company.website,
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
                                  error: errors['phone_number'],
                                  placeholder: '+62 888223456',
                                  required: true,
                                  type: 'text',
                                  value: data.company.phone_number,
                                  onChange: (phone_number: any) => {
                                    setData({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        phone_number,
                                      },
                                    });
                                    validatePhoneNumberChange(phone_number, 'phone_number')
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
                                  error: errors['business_name'],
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
                                  error: errors['company_name'],
                                  placeholder: 'Your legal company name',
                                  required: true,
                                  type: 'text',
                                  value: data.company.company_name,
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
                                  error: errors['website'],
                                  placeholder: 'Enter website URL',
                                  required: false,
                                  type: 'text',
                                  value: data.company.website,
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
                                  error: errors['role'],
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
                                  error: errors['phone_number'],
                                  placeholder: 'Enter your mobile number',
                                  required: true,
                                  type: 'text',
                                  value: data.company.phone_number,
                                  onChange: (phone_number: any) => {
                                    setData({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        phone_number,
                                      },
                                    });
                                    validatePhoneNumberChange(phone_number, 'phone_number')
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
                            error: errors['industry'],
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
                            error: errors['employee_count'],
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
                            error: errors['transaction_size'],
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
                          label_color="#2394E5"
                          forms={[
                            {
                              label: 'Provinsi',
                              key: 'province_id',
                              error: errors['province_id'],
                              placeholder: 'Pilih',
                              required: true,
                              type: 'dropdown',
                              loading: loading_province,
                              options: list_province.map((p) => ({
                                label: p.value,
                                value: p.id,
                              })),
                              value: data.company.province_id,
                              onChange(province_id: any) {
                                const province_name = list_province.find(
                                  (p) => p.id == province_id,
                                )?.value;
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
                          label_color="#2394E5"
                          forms={[
                            {
                              label: 'Kecamatan',
                              key: 'district_id',
                              error: errors['district_id'],
                              placeholder: 'Pilih',
                              required: true,
                              type: 'dropdown',
                              loading: loading_district,
                              options: list_district.map((p) => ({
                                label: p.value,
                                value: p.id,
                              })),
                              value: data.company.district_id,
                              onChange(district_id: any) {
                                const district_name = list_district.find(
                                  (p) => p.id == district_id,
                                )?.value;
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
                          label_color="#2394E5"
                          forms={[
                            {
                              label: 'Kota/Kabupaten',
                              key: 'city_id',
                              error: errors['city_id'],
                              placeholder: 'Pilih',
                              required: true,
                              type: 'dropdown',
                              loading: loading_city,
                              options: list_city.map((p) => ({
                                label: p.value,
                                value: p.id,
                              })),
                              value: data.company.city_id,
                              onChange(city_id: any) {
                                const city_name = list_city.find(
                                  (p) => p.id == city_id,
                                )?.value;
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
                          label_color="#2394E5"
                          forms={[
                            {
                              label: 'Kelurahan',
                              key: 'subdistrict_id',
                              error: errors['subdistrict_id'],
                              placeholder: 'Pilih',
                              required: true,
                              type: 'dropdown',
                              loading: loading_subdistrict,
                              options: list_subdistrict.map((p) => ({
                                label: p.value,
                                value: p.id,
                              })),
                              value: data.company.subdistrict_id,
                              onChange(subdistrict_id: any) {
                                const subdistrict_name = list_subdistrict.find(
                                  (p) => p.id == subdistrict_id,
                                )?.value;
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
                        label_color="#2394E5"
                        forms={[
                          {
                            label: 'Alamat',
                            key: 'address',
                            error: errors['address'],
                            placeholder: 'Enter your business address',
                            required: true,
                            type: 'textarea',
                            value: data.company.address,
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
                          label_color="#2394E5"
                          forms={[
                            {
                              label: 'Name',
                              key: 'business_pic_name',
                              error: errors['business_pic_name'],
                              placeholder: 'Enter name',
                              required: true,
                              type: 'text',
                              value: data.pic.business_name,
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
                              error: errors['business_pic_phone'],
                              placeholder: 'Enter mobile number',
                              required: true,
                              type: 'text',
                              value: data.pic.business_phone,
                              onChange: (value: any) => {
                                setData({
                                  ...data,
                                  pic: {
                                    ...data.pic,
                                    business_phone: value,
                                  },
                                });
                                validatePhoneNumberChange(value, 'business_pic_phone');
                              }
                            }
                          ]}
                        />
                        <XForm
                          label_color="#2394E5"
                          forms={[
                            {
                              label: 'Email',
                              key: 'business_pic_email',
                              error: errors['business_pic_email'],
                              placeholder: 'Enter email',
                              required: true,
                              type: 'text',
                              value: data.pic.business_email,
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
                                value: profile_data?.list_legal_entity_pic.find(x => x.type === LegalEntityPICDataType.TECHNICAL)?.name || 'Sigit Dito',
                                onChange: () => {}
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
                                value: profile_data?.list_legal_entity_pic.find(x => x.type === LegalEntityPICDataType.TECHNICAL)?.email || 'sigit@gmail.com',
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
                              label: 'Mobile Number',
                              key: 'technical_pic_phone',
                              placeholder: 'Enter mobile number',
                              required: true,
                              type: 'text',
                              value: profile_data?.list_legal_entity_pic.find(x => x.type === LegalEntityPICDataType.TECHNICAL)?.phone_number || '+61812345679',
                              onChange: () => {}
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
                                value: profile_data?.list_legal_entity_pic.find(x => x.type === LegalEntityPICDataType.FINANCE)?.name || 'Gita Bunawan',
                                onChange: () => {}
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
                                value: profile_data?.list_legal_entity_pic.find(x => x.type === LegalEntityPICDataType.FINANCE)?.email || 'gita@gmail.com',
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
                              label: 'Mobile Number',
                              key: 'finance_pic_phone',
                              placeholder: 'Enter mobile number',
                              required: true,
                              type: 'text',
                              value: profile_data?.list_legal_entity_pic.find(x => x.type === LegalEntityPICDataType.FINANCE)?.phone_number || '+61812345679',
                              onChange: () => {}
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
                    <Flex gap={'48px'} mb={8} align="flex-start">
                      <Box w="230px" flex="0 0 auto">
                        <Text 
                          fontSize={'20px'}
                          fontWeight={700}
                          mb={2}
                        >
                          Your Business Documents
                        </Text>
                      </Box>
                      
                      <Box flex={1}>
                        <Flex gap={'24px'}>
                          <XForm
                            label_color="#2394E5"
                            forms={[
                              {
                                label: 'Akta Pendirian',
                                hint: 'Must be smaller than 10 MB and only accept pdf, jpg or jpeg or png.',
                                key: 'akta_pendirian',
                                error: errors['akta_pendirian'],
                                placeholder: 'Akta Pendirian',
                                type: 'file',
                                accept: 'application/pdf',
                                loading: loading_akta_pendirian,
                                value: data.company.akta_pendirian,
                                async onChange(file: any) {
                                  if (!file) {
                                    setData({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        akta_pendirian: '',
                                      },
                                    });
                                    return;
                                  }
                                  const akta_pendirian: string = (await uploadFile(
                                    file,
                                    setLoadingAktaPendirian,
                                  ))!;
                                  setData({
                                    ...data,
                                    company: {
                                      ...data.company,
                                      akta_pendirian,
                                    },
                                  });
                                },
                              },
                              {
                                label: 'NIB Perusahaan',
                                hint: 'Must be smaller than 10 MB and only accept pdf, jpg or jpeg or png.',
                                key: 'nib_perusahaan',
                                error: errors['nib_perusahaan'],
                                placeholder: 'NIB Perusahaan',
                                type: 'file',
                                accept: 'application/pdf',
                                loading: loading_nib_perusahaan,
                                value: data.company.nib_perusahaan,
                                async onChange(file: any) {
                                  if (!file) {
                                    setData({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        nib_perusahaan: '',
                                      },
                                    });
                                    return;
                                  }
                                  const nib_perusahaan: string = (await uploadFile(
                                    file,
                                    setLoadingNibPerusahaan,
                                  ))!;
                                  setData({
                                    ...data,
                                    company: {
                                      ...data.company,
                                      nib_perusahaan,
                                    },
                                  });
                                },
                              },
                              {
                                label: 'Nomor NIB/TDB/SIUP',
                                key: 'nib_number',
                                placeholder: 'Enter your NIB/TDB/SIUP number',
                                required: true,
                                type: 'text',
                                value: data.company.nib_number,
                                onChange: (value: any) => {
                                    setData({
                                    ...data,
                                    company: {
                                        ...data.company,
                                        nib_number: value,
                                    },
                                    });
                                }
                              },
                              {
                                label: 'Surat Kuasa',
                                hint: 'Must be smaller than 10 MB and only accept pdf, jpg or jpeg or png.',
                                key: 'surat_kuasa',
                                error: errors['surat_kuasa'],
                                placeholder: 'Surat Kuasa',
                                type: 'file',
                                accept: 'application/pdf',
                                loading: loading_surat_kuasa,
                                value: data.company.surat_kuasa,
                                async onChange(file: any) {
                                  if (!file) {
                                    setData({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        surat_kuasa: '',
                                      },
                                    });
                                    return;
                                  }
                                  const surat_kuasa: string = (await uploadFile(
                                    file,
                                    setLoadingSuratKuasa,
                                  ))!;
                                  setData({
                                    ...data,
                                    company: {
                                      ...data.company,
                                      surat_kuasa,
                                    },
                                  });
                                },
                              }
                            ]}
                          />
                          <XForm
                            label_color="#2394E5"
                            forms={[
                              {
                                label: 'Surat Izin Operasional',
                                hint: 'Must be smaller than 10 MB and only accept pdf, jpg or jpeg or png.',
                                key: 'surat_izin_operasional',
                                error: errors['surat_izin_operasional'],
                                placeholder: 'Surat Izin Operasional',
                                type: 'file',
                                accept: 'application/pdf',
                                loading: loading_surat_izin_operasional,
                                value: data.company.surat_izin_operasional,
                                async onChange(file: any) {
                                  if (!file) {
                                    setData({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        surat_izin_operasional: '',
                                      },
                                    });
                                    return;
                                  }
                                  const surat_izin_operasional: string = (await uploadFile(
                                    file,
                                    setLoadingSuratIzinOperasional,
                                  ))!;
                                  setData({
                                    ...data,
                                    company: {
                                      ...data.company,
                                      surat_izin_operasional,
                                    },
                                  });
                                },
                              },
                              {
                                label: 'NPWP Perusahaan',
                                hint: 'Must be smaller than 10 MB and only accept pdf, jpg or jpeg or png.',
                                key: 'npwp_perusahaan',
                                error: errors['npwp_perusahaan'],
                                placeholder: 'NPWP Perusahaan',
                                type: 'file',
                                accept: 'application/pdf',
                                loading: loading_npwp_perusahaan,
                                value: data.company.npwp_perusahaan,
                                async onChange(file: any) {
                                  if (!file) {
                                    setData({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        npwp_perusahaan: '',
                                      },
                                    });
                                    return;
                                  }
                                  const npwp_perusahaan: string = (await uploadFile(
                                    file,
                                    setLoadingNpwpPerusahaan,
                                  ))!;
                                  setData({
                                    ...data,
                                    company: {
                                      ...data.company,
                                      npwp_perusahaan,
                                    },
                                  });
                                },
                              },
                              {
                                label: 'Nomor Pokok Wajib Pajak Perusahaan',
                                key: 'npwp_company',
                                placeholder: 'Enter your NPWP number',
                                required: true,
                                type: 'text',
                                value: data.company.npwp_company,
                                onChange: (value: any) => {
                                    setData({
                                    ...data,
                                    company: {
                                        ...data.company,
                                        npwp_company: value,
                                    },
                                    });
                                }
                              },
                              {
                                label: 'Akta Perubahan (Optional)',
                                hint: 'Must be smaller than 10 MB and only accept pdf, jpg or jpeg or png.',
                                key: 'akta_perubahan',
                                error: errors['akta_perubahan'],
                                placeholder: 'Akta Perubahan',
                                required: false,
                                type: 'file',
                                accept: 'application/pdf',
                                loading: loading_akta_perubahan,
                                value: data.company.akta_perubahan,
                                async onChange(file: any) {
                                  if (!file) {
                                    setData({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        akta_perubahan: '',
                                      },
                                    });
                                    return;
                                  }
                                  const akta_perubahan: string = (await uploadFile(
                                    file,
                                    setLoadingAktaPerubahan,
                                  ))!;
                                  setData({
                                    ...data,
                                    company: {
                                      ...data.company,
                                      akta_perubahan,
                                    },
                                  });
                                },
                              }
                            ]}
                          />
                        </Flex>
                      </Box>
                    </Flex>

                    <Divider color={'#DBD7D7'} />

                    {/* Data Komisaris/Direksi Section */}
                    <Flex gap={'48px'} mt={'48px'} mb={'120px'} align="flex-start">
                      <Box w="230px" flex="0 0 auto">
                        <Text 
                          fontSize={'20px'}
                          fontWeight={700}
                          mb={2}
                        >
                          Data Komisaris/Direksi
                        </Text>
                      </Box>
                      
                      <Box flex={1}>
                        <Flex gap={'24px'}>
                            <XForm
                            forms={[
                                {
                                    label: 'Nama Lengkap',
                                    key: 'nama_komisaris',
                                    placeholder: 'Enter name of commissioner/director',
                                    required: true,
                                    type: 'text',
                                    value: data.company.nama_komisaris,
                                    style: { height: '54px' },
                                    onChange: (value: any) => {
                                        setData({
                                        ...data,
                                        company: {
                                            ...data.company,
                                            nama_komisaris: value,
                                        },
                                        });
                                    }
                                },
                                {
                                    label: 'Nomor KTP',
                                    key: 'ktp_komisaris',
                                    placeholder: 'Enter NPWP of commissioner/director',
                                    required: true,
                                    type: 'text',
                                    value: data.company.ktp_komisaris,
                                    style: { height: '54px' },
                                    onChange: (value: any) => {
                                        setData({
                                        ...data,
                                        company: {
                                            ...data.company,
                                            ktp_komisaris: value,
                                        },
                                        });
                                        validatePhoneNumberChange(value, 'ktp_komisaris');
                                    }
                                }
                            ]}
                            />
                            <XForm
                            label_color="#2394E5"
                            forms={[
                                {
                                label: 'Identitas Pribadi Komisaris/Direksi',
                                hint: 'Must be smaller than 10 MB and only accept pdf, jpg or jpeg or png.',
                                key: 'identitas_komisaris',
                                error: errors['identitas_komisaris'],
                                placeholder: 'Identitas Pribadi Komisaris/Direksi',
                                type: 'file',
                                accept: 'application/pdf',
                                loading: loading_identitas_komisaris,
                                value: data.company.identitas_komisaris,
                                async onChange(file: any) {
                                    if (!file) {
                                    setData({
                                        ...data,
                                        company: {
                                        ...data.company,
                                        identitas_komisaris: '',
                                        },
                                    });
                                    return;
                                    }
                                    const identitas_komisaris: string = (await uploadFile(
                                    file,
                                    setLoadingIdentitasKomisaris,
                                    ))!;
                                    setData({
                                    ...data,
                                    company: {
                                        ...data.company,
                                        identitas_komisaris,
                                    },
                                    });
                                },
                                },
                                {
                                label: 'NPWP Komisaris/Direksi',
                                hint: 'Must be smaller than 10 MB and only accept pdf, jpg or jpeg or png.',
                                key: 'npwp_komisaris',
                                error: errors['npwp_komisaris'],
                                placeholder: 'NPWP Komisaris/Direksi',
                                type: 'file',
                                accept: 'application/pdf',
                                loading: loading_npwp_komisaris,
                                value: data.company.npwp_komisaris,
                                async onChange(file: any) {
                                    if (!file) {
                                    setData({
                                        ...data,
                                        company: {
                                        ...data.company,
                                        npwp_komisaris: '',
                                        },
                                    });
                                    return;
                                    }
                                    const npwp_komisaris: string = (await uploadFile(
                                    file,
                                    setLoadingNpwpKomisaris,
                                    ))!;
                                    setData({
                                    ...data,
                                    company: {
                                        ...data.company,
                                        npwp_komisaris,
                                    },
                                    });
                                },
                                }
                            ]}
                            />
                        </Flex>
                      </Box>
                    </Flex>
                  </>
                ) : (
                  // Personal Documents
                  <>
                    {/* Personal Business Documents Section */}
                    <Flex gap={'48px'} mb={'120px'} align="flex-start">
                      <Box w="230px" flex="0 0 auto">
                        <Text 
                          fontSize={'20px'}
                          fontWeight={700}
                          mb={2}
                        >
                          Your Business Documents
                        </Text>
                      </Box>
                      
                      <Box flex={1}>
                        <Flex gap={'24px'}>
                          <XForm
                            label_color="#2394E5"
                            forms={[
                              {
                                label: 'Nama Lengkap',
                                key: 'nama_lengkap',
                                placeholder: 'Budiman',
                                required: true,
                                type: 'text',
                                value: data.company.nama_lengkap,
                                style: { height: '54px' },
                                onChange: (value: any) => {
                                  setData({
                                    ...data,
                                    company: {
                                      ...data.company,
                                      nama_lengkap: value,
                                    },
                                  });
                                }
                              },
                              {
                                label: 'Nomor KTP',
                                key: 'nomor_ktp',
                                placeholder: '3250 3030 5050',
                                required: true,
                                type: 'text',
                                value: data.company.nomor_ktp,
                                style: { height: '54px' },
                                onChange: (value: any) => {
                                  setData({
                                    ...data,
                                    company: {
                                      ...data.company,
                                      nomor_ktp: value,
                                    },
                                  });
                                }
                              },
                              {
                                label: 'Nomor Pokok Wajib Pajak',
                                key: 'nomor_pokok_wajib_pajak',
                                placeholder: '90 125 456 7 300 123',
                                required: true,
                                type: 'text',
                                value: data.company.nomor_pokok_wajib_pajak,
                                style: { height: '54px' },
                                onChange: (value: any) => {
                                  setData({
                                    ...data,
                                    company: {
                                      ...data.company,
                                      nomor_pokok_wajib_pajak: value,
                                    },
                                  });
                                }
                              }
                            ]}
                          />
                          <XForm
                            label_color="#2394E5"
                            forms={[
                              {
                                label: 'Foto Selfie dengan KTP',
                                hint: 'Must be smaller than 10 MB and only accept pdf, jpg or jpeg or png.',
                                key: 'foto_selfie_ktp',
                                error: errors['foto_selfie_ktp'],
                                placeholder: 'Foto Selfie dengan KTP',
                                type: 'file',
                                accept: 'image/*',
                                loading: loading_foto_selfie_ktp,
                                value: data.company.foto_selfie_ktp,
                                async onChange(file: any) {
                                  if (!file) {
                                    setData({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        foto_selfie_ktp: '',
                                      },
                                    });
                                    return;
                                  }
                                  const foto_selfie_ktp: string = (await uploadFile(
                                    file,
                                    setLoadingFotoSelfieKtp,
                                  ))!;
                                  setData({
                                    ...data,
                                    company: {
                                      ...data.company,
                                      foto_selfie_ktp,
                                    },
                                  });
                                },
                              },
                              {
                                label: 'foto ktp',
                                hint: 'must be smaller than 10 mb and only accept pdf, jpg or jpeg or png.',
                                key: 'foto_ktp',
                                error: errors['foto_ktp'],
                                placeholder: 'foto ktp',
                                type: 'file',
                                accept: 'image/*',
                                loading: loading_foto_ktp,
                                value: data.company.foto_ktp,
                                async onchange(file: any) {
                                  if (!file) {
                                    setdata({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        foto_ktp: '',
                                      },
                                    });
                                    return;
                                  }
                                  const foto_ktp: string = (await uploadfile(
                                    file,
                                    setloadingfotoktp,
                                  ))!;
                                  setdata({
                                    ...data,
                                    company: {
                                      ...data.company,
                                      foto_ktp,
                                    },
                                  });
                                },
                              },
                              {
                                label: 'NPWP',
                                hint: 'Must be smaller than 10 MB and only accept pdf, jpg or jpeg or png.',
                                key: 'npwp',
                                error: errors['npwp'],
                                placeholder: 'NPWP',
                                type: 'file',
                                accept: 'application/pdf,image/*',
                                loading: loading_npwp_personal,
                                value: data.company.npwp,
                                async onChange(file: any) {
                                  if (!file) {
                                    setData({
                                      ...data,
                                      company: {
                                        ...data.company,
                                        npwp: '',
                                      },
                                    });
                                    return;
                                  }
                                  const npwp: string = (await uploadFile(
                                    file,
                                    setLoadingNpwpPersonal,
                                  ))!;
                                  setData({
                                    ...data,
                                    company: {
                                      ...data.company,
                                      npwp,
                                    },
                                  });
                                },
                              }
                            ]}
                          />
                        </Flex>
                      </Box>
                    </Flex>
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
                              value: profile_data?.list_bank_account[0]?.bank_account_name || 'System House',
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
                              value: profile_data?.list_bank_account[0]?.bank_account_number || '9090 9090 9090',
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
                            value: profile_data?.list_bank_account[0]?.bank_name || 'Bank Mandiri',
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
