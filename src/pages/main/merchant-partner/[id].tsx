import { AButton } from '@/components/button/AButton';
import { TemplateAuth } from '@/template-auth';
import { Box, Flex, Text, Tab, TabList, TabPanel, TabPanels, Tabs, Toast, useToast } from '@chakra-ui/react';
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
import { TemplateAuthPartner } from '@/template-auth-partner';
import { WithPartnerPageProps, generatePartnerGetServerSideProps } from 'cookies-partner.util';
import axios from 'axios';
import { defaultErrorToastProps } from '@/util';

export const getServerSideProps = generatePartnerGetServerSideProps();

export default function MerchantPartnerForm(props: WithPartnerPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState<boolean>(false);
  const [merchantData, setMerchantData] = useState<any>(null);
  const [isApproved, setIsApproved] = useState<boolean>(false);
  const [isDataLoading, setIsDataLoading] = useState<boolean>(true);
  const toast = useToast();
  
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
      pic_phone_number: '',
      industry: '',
      employee_count: '',
      transaction_size: '',
      entity_detail_id: null as number | null,
      business_line_id: null as number | null,
      number_of_employees_id: null as number | null,
      transaction_size_monthly_id: null as number | null,
      pic_role_id: null as number | null,
      province_id: '',
      province_name: '',
      district_id: '',
      district_name: '',
      city_id: '',
      city_name: '',
      subdistrict_id: '',
      subdistrict_name: '',
      address: '',
      business_logo: '',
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
      nama_lengkap: '',
      nomor_ktp: '',
      foto_selfie_ktp: '',
      foto_ktp: '',
      akta_pendirian_pdf: '',
      nomor_pokok_wajib_pajak: '',
      npwp: '',
      bank_account: '',
      bank_account_name: '',
      bank_name: '',
      bank_name_id: ''
    },
    personal: {
      business_name: '',
      website: '',
      role: '',
      pic_phone_number: '',
      industry: '',
      employee_count: '',
      transaction_size: '',
      entity_detail_id: null as number | null,
      business_line_id: null as number | null,
      number_of_employees_id: null as number | null,
      transaction_size_monthly_id: null as number | null,
      pic_role_id: null as number | null,
      province_id: '',
      province_name: '',
      district_id: '',
      district_name: '',
      city_id: '',
      city_name: '',
      subdistrict_id: '',
      subdistrict_name: '',
      address: '',
      business_logo: '',
      nama_lengkap: '',
      nomor_ktp: '',
      foto_selfie_ktp: '',
      foto_ktp: '',
      nomor_pokok_wajib_pajak: '',
      npwp: '',
      bank_account: '',
      bank_account_name: '',
      bank_name: '',
      bank_name_id: ''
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
      finance_phone: '',
      bank_account: '',
      bank_account_name: '',
      bank_name: '',
      bank_name_id: ''
    }
  });
  
  // API function to fetch merchant data
  const fetchMerchantData = async (merchantId: string) => {
    try {
      setIsDataLoading(true);
      const response = await axios.get(`/kyc/merchant/${merchantId}`);
      const responseMerchantData = response.data;
      console.log('API response for merchant data:', responseMerchantData);
      
      setMerchantData(responseMerchantData);
      setIsApproved(responseMerchantData.status === 'VERIFIED');

      // Set business type from fetched data
      if (responseMerchantData.business_type) {
        setBusinessType(responseMerchantData.business_type as 'LEGAL_ENTITY' | 'PERSONAL');
      }

      // Get detail based on business type
      const detail = responseMerchantData.business_type === 'LEGAL_ENTITY' ? 
        responseMerchantData.merchant_legal_entity_detail[0] :
        responseMerchantData.merchant_personal_detail[0];
      
      // Set entity type from fetched data
      if (detail?.entity_detail?.id) {
        setEntityType(detail.entity_detail.id.toString());
      }
      
      console.log('Determined business type:', responseMerchantData.business_type);
      console.log('Entity detail:', detail?.entity_detail);

      console.log('Detail data:', detail);

      // Get address data from business_address array
      const addressData = responseMerchantData.business_address && responseMerchantData.business_address[0] ? 
        responseMerchantData.business_address[0] : {};

      console.log('Address data:', addressData);
      
      // Get bank account data
      const bankData = responseMerchantData.list_bank_account && responseMerchantData.list_bank_account[0] ? 
        responseMerchantData.list_bank_account[0] : {};
      
      // Get PIC data for LEGAL_ENTITY from list_legal_entity_pic array
      const picData = responseMerchantData.business_type === 'LEGAL_ENTITY' 
        ? {
            business_name: responseMerchantData.list_legal_entity_pic?.find(pic => pic.type === 'BUSINESS')?.name || '',
            business_email: responseMerchantData.list_legal_entity_pic?.find(pic => pic.type === 'BUSINESS')?.email || '',
            business_phone: responseMerchantData.list_legal_entity_pic?.find(pic => pic.type === 'BUSINESS')?.phone_number || '',
            technical_name: responseMerchantData.list_legal_entity_pic?.find(pic => pic.type === 'TECHNICAL')?.name || '',
            technical_email: responseMerchantData.list_legal_entity_pic?.find(pic => pic.type === 'TECHNICAL')?.email || '',
            technical_phone: responseMerchantData.list_legal_entity_pic?.find(pic => pic.type === 'TECHNICAL')?.phone_number || '',
            finance_name: responseMerchantData.list_legal_entity_pic?.find(pic => pic.type === 'FINANCE')?.name || '',
            finance_email: responseMerchantData.list_legal_entity_pic?.find(pic => pic.type === 'FINANCE')?.email || '',
            finance_phone: responseMerchantData.list_legal_entity_pic?.find(pic => pic.type === 'FINANCE')?.phone_number || ''
          }
        : responseMerchantData.pic_data || {};
      
      // Get documents data from correct arrays
      const personalDocuments = responseMerchantData.personal_document && responseMerchantData.personal_document[0] ? 
        responseMerchantData.personal_document[0] : {};
      const legalEntityDocuments = responseMerchantData.business_type === 'LEGAL_ENTITY' && responseMerchantData.legal_entity_document && responseMerchantData.legal_entity_document[0] ?
        responseMerchantData.legal_entity_document[0] : {};
      const merchantLegalEntityDetail = responseMerchantData.business_type === 'LEGAL_ENTITY' && responseMerchantData.merchant_legal_entity_detail && responseMerchantData.merchant_legal_entity_detail[0] ?
        responseMerchantData.merchant_legal_entity_detail[0] : {};
      
      console.log('Personal documents:', personalDocuments);
      console.log('Legal entity documents:', legalEntityDocuments);
      console.log('Business type:', responseMerchantData.business_type);
      
      // Map entity detail IDs from nested objects
      const entityMapping = {
        entity_detail_id: detail?.entity_detail?.id || detail?.entity_detail_id || null,
        business_line_id: detail?.business_line?.id || detail?.business_line_id || null,
        number_of_employees_id: detail?.number_of_employees?.id || detail?.number_of_employees_id || null,
        transaction_size_monthly_id: detail?.transaction_size_monthly?.id || detail?.transaction_size_monthly_id || null,
        pic_role_id: detail?.pic_role?.id || detail?.pic_role_id || null
      };

      if (detail) {
        // Prepare common fields for both business types
        const commonData = {
          business_name: detail.business_name || '',
          website: detail.website || '',
          role: detail.role || '',
          pic_phone_number: detail.pic_phone_number || '',
          industry: detail.business_line?.label || detail.industry || '',
          employee_count: detail.number_of_employees?.label || detail.employee_count || '',
          transaction_size: detail.transaction_size_monthly?.label || detail.transaction_size || '',
          ...entityMapping,
          // Address data from business_address[0]
          province_id: addressData.province_id || '',
          province_name: addressData.province_name || '',
          district_id: addressData.district_id || '',
          district_name: addressData.district_name || '',
          city_id: addressData.city_id || '',
          city_name: addressData.city_name || '',
          subdistrict_id: addressData.subdistrict_id || '',
          subdistrict_name: addressData.subdistrict_name || '',
          address: addressData.address || '',
          // Business logo
          business_logo: responseMerchantData.logo || '',
          // Bank account data  
          bank_account: bankData.bank_account_number || '',
          bank_account_name: bankData.bank_account_name || '',
          bank_name: bankData.bank_name || '',
          bank_name_id: bankData.bank_code || ''
        };

        console.log('Common data for both business types:', commonData);

        if (responseMerchantData.business_type === 'LEGAL_ENTITY') {
          // Legal Entity specific data
          setData(prevData => ({
            ...prevData,
            company: {
              ...prevData.company,
              ...commonData,
              company_name: detail.company_name || '',
              // Legal Entity Documents from legal_entity_document[0]
              akta_pendirian: legalEntityDocuments.akta_pendirian || '',
              surat_izin_operasional: legalEntityDocuments.surat_izin_operasional || '',
              nib_perusahaan: legalEntityDocuments.nib_perusahaan || '',
              nomor_nib_tdp_siup: legalEntityDocuments.nomor_nib_tdp_siup || merchantLegalEntityDetail.nomor_nib_tdp_siup || '',
              npwp_perusahaan: legalEntityDocuments.npwp_perusahaan || '',
              nomor_npwp_perusahaan: merchantLegalEntityDetail.nomor_npwp_perusahaan || '',
              surat_kuasa: legalEntityDocuments.surat_kuasa || '',
              akta_perubahan: legalEntityDocuments.akta_perubahan || '',
              nama_komisaris: merchantLegalEntityDetail.nama_komisaris || '',
              ktp_komisaris: merchantLegalEntityDetail.ktp_komisaris || '',
              identitas_pribadi_komisaris_direksi: legalEntityDocuments.identitas_pribadi_komisaris_direksi || '',
              npwp_komisaris_direksi: legalEntityDocuments.npwp_komisaris_direksi || '',
              // Personal fields for director/owner from legal_entity_document
              nama_lengkap: legalEntityDocuments.nama_lengkap || '',
              nik: legalEntityDocuments.nik || '',
              foto_selfie_ktp: personalDocuments.ktp_selfie || '',
              foto_ktp: personalDocuments.ktp || '',
              akta_pendirian_pdf: legalEntityDocuments.akta_pendirian || '',
              nomor_pokok_wajib_pajak: merchantLegalEntityDetail.nomor_npwp_perusahaan || '',
              npwp: merchantLegalEntityDetail.nomor_npwp_perusahaan || ''
            },
            personal: {
              ...prevData.personal,
              ...commonData,
              // Personal Documents from personal_document[0]
              nama_lengkap: personalDocuments.nama_lengkap || '',
              nomor_ktp: personalDocuments.nik || '',
              foto_selfie_ktp: personalDocuments.ktp_selfie || '',
              foto_ktp: personalDocuments.ktp || '',
              nomor_pokok_wajib_pajak: personalDocuments.nomor_npwp || '',
              npwp: personalDocuments.npwp || ''
            },
            pic: {
              ...prevData.pic,
              business_name: picData.business_name || '',
              business_email: picData.business_email || '',
              business_phone: picData.business_phone || '',
              technical_name: picData.technical_name || '',
              technical_email: picData.technical_email || '',
              technical_phone: picData.technical_phone || '',
              finance_name: picData.finance_name || '',
              finance_email: picData.finance_email || '',
              finance_phone: picData.finance_phone || '',
              // Sync bank account data
              bank_account: bankData.bank_account_number || '',
              bank_account_name: bankData.bank_account_name || '',
              bank_name: bankData.bank_name || '',
              bank_name_id: bankData.bank_code || ''
            }
          }));
        } else {
          // Personal business type
          setData(prevData => ({
            ...prevData,
            company: {
              ...prevData.company,
              ...commonData,
              // Personal Documents from personal_document[0]
              nama_lengkap: personalDocuments.nama_lengkap || '',
              nomor_ktp: personalDocuments.nik || '',
              foto_selfie_ktp: personalDocuments.ktp_selfie || '',
              foto_ktp: personalDocuments.ktp || '',
              akta_pendirian_pdf: personalDocuments.akta_pendirian_pdf || '',
              nomor_pokok_wajib_pajak: personalDocuments.nomor_npwp || '',
              npwp: personalDocuments.npwp || ''
            },
            personal: {
              ...prevData.personal,
              ...commonData,
              // Personal Documents from personal_document[0]
              nama_lengkap: personalDocuments.nama_lengkap || '',
              nomor_ktp: personalDocuments.nik || '',
              foto_selfie_ktp: personalDocuments.ktp_selfie || '',
              foto_ktp: personalDocuments.ktp || '',
              nomor_pokok_wajib_pajak: personalDocuments.nomor_npwp || '',
              npwp: personalDocuments.npwp || ''
            },
            pic: {
              ...prevData.pic,
              business_name: picData.business_name || '',
              business_email: picData.business_email || '',
              business_phone: picData.business_phone || '',
              technical_name: picData.technical_name || '',
              technical_email: picData.technical_email || '',
              technical_phone: picData.technical_phone || '',
              finance_name: picData.finance_name || '',
              finance_email: picData.finance_email || '',
              finance_phone: picData.finance_phone || '',
              // Sync bank account data
              bank_account: bankData.bank_account_number || '',
              bank_account_name: bankData.bank_account_name || '',
              bank_name: bankData.bank_name || '',
              bank_name_id: bankData.bank_code || ''
            }
          }));
        }
      }
    } catch (error) {
      console.error('Error fetching merchant data:', error);
      toast({
        description: 'Failed to fetch merchant data',
        ...defaultErrorToastProps
      });
    } finally {
      setIsDataLoading(false);
    }
  };

  async function uploadFile(
    file: any,
    _setLoading: (_: boolean) => void,
    notSecure: boolean = false,
  ) {
    _setLoading(true);
    try {
      if (file.type.includes("pdf")) throw { response: { data: 'only accept jpg or jpeg or png format.' } };

      const form_data = new FormData();

      form_data.append('file', file);
      if (notSecure) {
        form_data.append('NotSecure', 'true');
      }

      const filename: string = (await axios.post('/kyc/upload', form_data, { headers: { 'Content-Type': 'multipart/form-data' } })).data;
      // console.log('filename...', filename);
      return filename;
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps
      });
      return;
    } finally {
      _setLoading(false);
    }
  }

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
      <TemplateAuthPartner partner={props.partner}>
        <Flex direction={'column'} gap={'12px'} align="center" justify="center" minH="400px">
          <Text fontSize="lg">Loading merchant data...</Text>
        </Flex>
      </TemplateAuthPartner>
    );
  }

  return (
    <TemplateAuthPartner partner={props.partner}>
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

        <Text fontSize="sm" color={isApproved ? '#155724' : '#856404'}>
          Business Type: {businessType} - 
          {businessType === 'LEGAL_ENTITY' ? data.company.business_name : data.personal.business_name}
        </Text>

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
                uploadFile={uploadFile}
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
                uploadFile={uploadFile}
              />
            </TabPanel>
            <TabPanel bg={'#fff'} ml={'2px'}>
              <BankAccountTab
                isApproved={isApproved}
                merchantData={merchantData}
                data={data}
                setData={setData}
                businessType={businessType}
              />
            </TabPanel>
          </TabPanels>
        </Tabs>
      </Flex>
    </TemplateAuthPartner>
  );
}
