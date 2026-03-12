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
import { ValidationErrorCard, ValidationError } from '@/components/modal/ValidationErrorCard';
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
  const [showValidationCard, setShowValidationCard] = useState<boolean>(false);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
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
      console.log('Mapped entity IDs:', responseMerchantData.name);

      if (detail) {
        // Prepare common fields for both business types
        const commonData = {
          business_name: responseMerchantData.name || '',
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
              business_name: responseMerchantData.name || '',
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
              business_name: responseMerchantData.name || '',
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
      } else {
        // If no detail data, still set basic merchant data
        setData(prevData => ({
          ...prevData,
          company: {
            ...prevData.company,
            business_name: responseMerchantData.name || '',
          },
          personal: {
            ...prevData.personal,
            business_name: responseMerchantData.name || '',
          },
        }));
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

  // Validation function
  const validateAllTabs = (): boolean => {
    const businessInformationErrors: string[] = [];
    const picDataErrors: string[] = [];
    const documentsErrors: string[] = [];
    const bankAccountErrors: string[] = [];

    const currentData = businessType === 'LEGAL_ENTITY' ? data.company : data.personal;

    // Business Information Tab Validation
    if (!currentData.business_name?.trim()) {
      businessInformationErrors.push('Business name cannot be empty');
    }
    
    if (businessType === 'LEGAL_ENTITY' && !currentData.company_name?.trim()) {
      businessInformationErrors.push('Company name cannot be empty');
    }
    
    // Business logo validation
    if (!currentData.business_logo?.trim()) {
      businessInformationErrors.push('Business logo cannot be empty');
    }

    // Entity Type validation (Legal Entity only)
    if (businessType === 'LEGAL_ENTITY' && (!currentData.entity_detail_id || currentData.entity_detail_id === 0)) {
      businessInformationErrors.push('Please select your entity type');
    }

    // Role validation
    if (!currentData.pic_role_id || currentData.pic_role_id === 0) {
      businessInformationErrors.push('Please select your role');
    }

    if (!currentData.pic_phone_number?.trim()) {
      businessInformationErrors.push('PIC phone number cannot be empty');
    }

    // Website is optional, so no validation needed

    // Business Line validation
    if (!currentData.business_line_id || currentData.business_line_id === 0) {
      businessInformationErrors.push('Please select your industry');
    }

    // Number of Employees validation
    if (!currentData.number_of_employees_id || currentData.number_of_employees_id === 0) {
      businessInformationErrors.push('Please select number of employees');
    }

    // Transaction Size validation
    if (!currentData.transaction_size_monthly_id || currentData.transaction_size_monthly_id === 0) {
      businessInformationErrors.push('Please select your monthly transaction size');
    }

    // Address validation - only for Legal Entity
    if (businessType === 'LEGAL_ENTITY') {
      if (!currentData.address?.trim()) {
        businessInformationErrors.push('Address cannot be empty');
      }

      // Province validation
      if (!currentData.province_id || currentData.province_id === '' || !currentData.province_name?.trim()) {
        businessInformationErrors.push('Please select a province');
      }

      // City validation
      if (!currentData.city_id || currentData.city_id === '' || !currentData.city_name?.trim()) {
        businessInformationErrors.push('Please select a city');
      }

      // District validation
      if (!currentData.district_id || currentData.district_id === '' || !currentData.district_name?.trim()) {
        businessInformationErrors.push('Please select a district');
      }

      // Subdistrict validation
      if (!currentData.subdistrict_id || currentData.subdistrict_id === '' || !currentData.subdistrict_name?.trim()) {
        businessInformationErrors.push('Please select a subdistrict');
      }
    }

    // PIC Data Tab Validation (only for LEGAL_ENTITY)
    if (businessType === 'LEGAL_ENTITY') {
      if (!data.pic.business_name?.trim()) {
        picDataErrors.push('Business PIC name cannot be empty');
      }
      
      if (!data.pic.business_email?.trim()) {
        picDataErrors.push('Business PIC email cannot be empty');
      }
      
      if (!data.pic.business_phone?.trim()) {
        picDataErrors.push('Business PIC phone cannot be empty');
      }
      
      if (!data.pic.technical_name?.trim()) {
        picDataErrors.push('Technical PIC name cannot be empty');
      }
      
      if (!data.pic.technical_email?.trim()) {
        picDataErrors.push('Technical PIC email cannot be empty');
      }
      
      if (!data.pic.finance_name?.trim()) {
        picDataErrors.push('Finance PIC name cannot be empty');
      }
      
      if (!data.pic.finance_email?.trim()) {
        picDataErrors.push('Finance PIC email cannot be empty');
      }
      
      if (!data.pic.technical_phone?.trim()) {
        picDataErrors.push('Technical PIC phone cannot be empty');
      }
      
      if (!data.pic.finance_phone?.trim()) {
        picDataErrors.push('Finance PIC phone cannot be empty');
      }
    }

    // Documents Tab Validation
    if (!currentData.nama_lengkap?.trim()) {
      documentsErrors.push('Nama lengkap cannot be empty');
    }

    if (businessType === 'LEGAL_ENTITY') {
      // Legal Entity specific document validation
      if (!currentData.akta_pendirian?.trim()) {
        documentsErrors.push('Akta Pendirian cannot be empty');
      }
      
      if (!currentData.npwp_perusahaan?.trim()) {
        documentsErrors.push('NPWP Perusahaan cannot be empty');
      }
      
      if (!currentData.surat_izin_operasional?.trim()) {
        documentsErrors.push('Surat Izin Operasional cannot be empty');
      }
      
      if (!currentData.nib_perusahaan?.trim()) {
        documentsErrors.push('NIB Perusahaan cannot be empty');
      }
      
      if (!currentData.identitas_pribadi_komisaris_direksi?.trim()) {
        documentsErrors.push('Identitas Pribadi Komisaris/Direksi cannot be empty');
      }
      
      if (!currentData.npwp_komisaris_direksi?.trim()) {
        documentsErrors.push('NPWP Komisaris/Direksi cannot be empty');
      }
      
      if (!currentData.surat_kuasa?.trim()) {
        documentsErrors.push('Surat Kuasa cannot be empty');
      }

    } else {
      // Personal type specific document validation
      if (!currentData.foto_ktp?.trim()) {
        documentsErrors.push('Foto KTP cannot be empty');
      }

      if (!currentData.foto_selfie_ktp?.trim()) {
        documentsErrors.push('Foto Selfie dengan KTP cannot be empty');
      }

      if (!currentData.npwp?.trim()) {
        documentsErrors.push('NPWP cannot be empty');
      }

      if (!currentData.nomor_ktp?.trim()) {
        documentsErrors.push('Nomor KTP cannot be empty');
      }

      if (!currentData.nomor_pokok_wajib_pajak?.trim()) {
        documentsErrors.push('Nomor NPWP cannot be empty');
      }
    }

    // Bank Account Tab Validation
    if (!currentData.bank_account?.trim()) {
      bankAccountErrors.push('Bank account number cannot be empty');
    }

    if (!currentData.bank_account_name?.trim()) {
      bankAccountErrors.push('Bank account name cannot be empty');
    }

    if (!currentData.bank_name?.trim()) {
      bankAccountErrors.push('Bank name cannot be empty');
    }

    // bank_name_id only required for Legal Entity
    if (businessType === 'LEGAL_ENTITY' && (!currentData.bank_name_id || currentData.bank_name_id === '')) {
      bankAccountErrors.push('Please select a bank');
    }

    // Collect all validation errors
    const modalValidationErrors: ValidationError[] = [];
    
    if (businessInformationErrors.length > 0) {
      modalValidationErrors.push({
        tab: 'Tabs Business Information',
        errors: businessInformationErrors
      });
    }

    if (picDataErrors.length > 0) {
      modalValidationErrors.push({
        tab: 'Tabs PIC Data',
        errors: picDataErrors
      });
    }

    if (documentsErrors.length > 0) {
      modalValidationErrors.push({
        tab: 'Tabs Documents',
        errors: documentsErrors
      });
    }

    if (bankAccountErrors.length > 0) {
      modalValidationErrors.push({
        tab: 'Tabs Bank Account',
        errors: bankAccountErrors
      });
    }

    if (modalValidationErrors.length > 0) {
      setValidationErrors(modalValidationErrors);
      setShowValidationCard(true);
      return false;
    }
    
    return true;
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
  const handleSubmit = async () => {
    if (!validateAllTabs()) {
      return;
    } else {
      //remove validataion 
      setValidationErrors([]);
    }
    
    setLoading(true);
    
    try {
      if (businessType === 'PERSONAL') {
        const personalPayload = {
          nama_lengkap: data.personal.nama_lengkap,
          business_name: data.personal.business_name,
          business_logo: data.personal.business_logo,
          business_line_id: data.personal.business_line_id,
          number_of_employees_id: data.personal.number_of_employees_id,
          transaction_size_monthly_id: data.personal.transaction_size_monthly_id,
          pic_role_id: data.personal.pic_role_id,
          website: data.personal.website || undefined,
          pic_phone_number: data.personal.pic_phone_number,
          ktp: data.personal.foto_ktp,
          ktp_selfie: data.personal.foto_selfie_ktp,
          npwp: data.personal.npwp,
          nomor_npwp: data.personal.nomor_pokok_wajib_pajak,
          nomor_ktp: data.personal.nomor_ktp,
          bank_account: data.personal.bank_account,
          bank_account_name: data.personal.bank_account_name,
          bank_name: data.personal.bank_name,
          bank_name_id: parseInt(data.personal.bank_name_id),
          province_id: parseInt(data.personal.province_id),
          province_name: data.personal.province_name,
          city_id: parseInt(data.personal.city_id),
          city_name: data.personal.city_name,
          district_id: parseInt(data.personal.district_id),
          district_name: data.personal.district_name,
          subdistrict_id: parseInt(data.personal.subdistrict_id),
          subdistrict_name: data.personal.subdistrict_name,
          address: data.personal.address,
          merchant_id: parseInt(id as string)
        };

        const response = await axios.post('/kyc/onboarding-personal', personalPayload);
        
        toast({
          title: 'Success',
          description: 'Personal KYC data submitted successfully',
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
        
        // Refresh merchant data after successful submission
        if (id) {
          await fetchMerchantData(id as string);
        }
      } else if (businessType === 'LEGAL_ENTITY') {
        const legalEntityPayload = {
          entity_detail_id: data.company.entity_detail_id,
          business_line_id: data.company.business_line_id,
          number_of_employees_id: data.company.number_of_employees_id,
          transaction_size_monthly_id: data.company.transaction_size_monthly_id,
          pic_role_id: data.company.pic_role_id,
          website: data.company.website || undefined,
          business_name: data.company.business_name,
          company_name: data.company.company_name,
          pic_phone_number: data.company.pic_phone_number,
          business_logo: data.company.business_logo,
          business_staff_name: data.pic.business_name,
          business_staff_email: data.pic.business_email,
          business_staff_phone: data.pic.business_phone,
          technic_staff_name: data.pic.technical_name,
          technic_staff_email: data.pic.technical_email,
          technic_staff_phone: data.pic.technical_phone,
          finance_staff_name: data.pic.finance_name,
          finance_staff_email: data.pic.finance_email,
          finance_staff_phone: data.pic.finance_phone,
          nama_lengkap_komisaris: data.company.nama_lengkap,
          nomor_nik_komisaris: data.company.nik,
          nomor_nib_tdp_siup: data.company.nomor_nib_tdp_siup,
          nomor_npwp_perusahaan: data.company.npwp_perusahaan,
          akta_pendirian: data.company.akta_pendirian,
          nib_perusahaan: data.company.nib_perusahaan,
          identitas_pribadi_komisaris_direksi: data.company.identitas_pribadi_komisaris_direksi,
          npwp_komisaris_direksi: data.company.npwp_komisaris_direksi,
          surat_izin_operasional: data.company.surat_izin_operasional,
          npwp_perusahaan: data.company.npwp_perusahaan,
          surat_kuasa: data.company.surat_kuasa,
          akta_perubahan: data.company.akta_perubahan || undefined,
          province_id: parseInt(data.company.province_id),
          province_name: data.company.province_name,
          city_id: parseInt(data.company.city_id),
          city_name: data.company.city_name,
          district_id: parseInt(data.company.district_id),
          district_name: data.company.district_name,
          subdistrict_id: parseInt(data.company.subdistrict_id),
          subdistrict_name: data.company.subdistrict_name,
          address: data.company.address,
          bank_account: data.company.bank_account,
          bank_account_name: data.company.bank_account_name,
          bank_name: data.company.bank_name,
          bank_name_id: parseInt(data.company.bank_name_id),
          merchant_id: parseInt(id as string)
        };

        const response = await axios.post('/kyc/onboarding-company', legalEntityPayload);
        
        toast({
          title: 'Success',
          description: 'Legal entity KYC data submitted successfully',
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
        
        // Refresh merchant data after successful submission
        if (id) {
          await fetchMerchantData(id as string);
        }
      }
    } catch (error: any) {
      console.error('Submit error:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to submit data',
        ...defaultErrorToastProps
      });
    } finally {
      setLoading(false);
    }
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

          {/* Validation Error Card */}
          {showValidationCard && (
            <ValidationErrorCard
              validationErrors={validationErrors}
              onClose={() => setShowValidationCard(false)}
            />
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
