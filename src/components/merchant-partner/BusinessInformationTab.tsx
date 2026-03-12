import { XForm } from '@/components/form/XForm';
import { AButton } from '@/components/button/AButton';
import { Box, Flex, Text, Image, Divider } from '@chakra-ui/react';
import { MerchantPartnerTabProps } from './types';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { GeneralConstant, GeneralConstantType } from '../../../data-design/src/entity/GeneralConstant.entity';

// Address data interfaces
export interface DataProvinsi {
  id: number;
  value: string;
}

export interface DataKotaKab extends DataProvinsi {
  province_id: number;
}

export interface DataKecamatan extends DataKotaKab {
  regency_id: number;
}

export interface DataKelurahan extends DataKecamatan {
  district_id: number;
}

export function BusinessInformationTab({
  data,
  setData,
  businessType,
  setBusinessType,
  entityType,
  setEntityType,
  isApproved,
  merchantData,
  uploadFile
}: MerchantPartnerTabProps) {
  const [companyLogo, setCompanyLogo] = useState<string>('');
  const [loading_businessLogo, setLoadingBusinessLogo] = useState<boolean>(false);

  // API state variables
  const [list_entity_detail, setListEntityDetail] = useState<GeneralConstant[]>([]);
  const [list_business_line, setListBusinessLine] = useState<GeneralConstant[]>([]);
  const [list_number_of_employees, setListNumberOfEmployees] = useState<GeneralConstant[]>([]);
  const [list_transaction_size_monthly, setListTransactionSizeMonthly] = useState<GeneralConstant[]>([]);
  const [list_pic_role, setListPICRole] = useState<GeneralConstant[]>([]);

  // Address API state variables
  const [list_province, setListProvince] = useState<DataProvinsi[]>([]);
  const [list_city, setListCity] = useState<DataKotaKab[]>([]);
  const [list_district, setListDistrict] = useState<DataKecamatan[]>([]);
  const [list_subdistrict, setListSubdistrict] = useState<DataKelurahan[]>([]);

  // Address loading states
  const [loading_province, setLoadingProvince] = useState<boolean>(false);
  const [loading_city, setLoadingCity] = useState<boolean>(false);
  const [loading_district, setLoadingDistrict] = useState<boolean>(false);
  const [loading_subdistrict, setLoadingSubdistrict] = useState<boolean>(false);

  // Convert GeneralConstant to options format
  function convertToOptions(list_constant: GeneralConstant[]): { label: string; value: any }[] {
    return list_constant.map((gc: GeneralConstant) => ({
      label: gc.label,
      value: gc.id,
    }));
  }

  // Initialize company logo when data changes
  useEffect(() => {
    if (data.company.business_logo) {
      setCompanyLogo(data.company.business_logo);
    }
  }, [data.company.business_logo]);

  // Initialize entity type when data changes
  useEffect(() => {
    if (data.company.entity_detail_id) {
      setEntityType(String(data.company.entity_detail_id));
    }
  }, [data.company.entity_detail_id]);

  // Auto-populate address cascading dropdowns when data loads from API
  useEffect(() => {
    const autoPopulateAddress = async () => {
      if (data.company.province_id && !list_city.length) {
        await fetchCities(Number(data.company.province_id));
      }
      if (data.company.province_id && data.company.city_id && !list_district.length) {
        await fetchDistricts(Number(data.company.province_id), Number(data.company.city_id));
      }
      if (data.company.province_id && data.company.city_id && data.company.district_id && !list_subdistrict.length) {
        await fetchSubdistricts(Number(data.company.province_id), Number(data.company.city_id), Number(data.company.district_id));
      }
    };

    autoPopulateAddress();
  }, [data.company.province_id, data.company.city_id, data.company.district_id]);

  // Address cascading functions
  const fetchCities = async (province_id: number) => {
    setLoadingCity(true);
    try {
      const response = await axios.get(`/kyc/address-merchant/${province_id}`);
      setListCity(response.data);
      setListDistrict([]);
      setListSubdistrict([]);
    } catch (error) {
      console.error('Error fetching cities:', error);
    } finally {
      setLoadingCity(false);
    }
  };

  const fetchDistricts = async (province_id: number, city_id: number) => {
    setLoadingDistrict(true);
    try {
      const response = await axios.get(`/kyc/address-merchant/${province_id}/${city_id}`);
      setListDistrict(response.data);
      setListSubdistrict([]);
    } catch (error) {
      console.error('Error fetching districts:', error);
    } finally {
      setLoadingDistrict(false);
    }
  };

  const fetchSubdistricts = async (province_id: number, city_id: number, district_id: number) => {
    setLoadingSubdistrict(true);
    try {
      const response = await axios.get(`/kyc/address-merchant/${province_id}/${city_id}/${district_id}`);
      setListSubdistrict(response.data);
    } catch (error) {
      console.error('Error fetching subdistricts:', error);
    } finally {
      setLoadingSubdistrict(false);
    }
  };

  // Fetch API data on component mount
  useEffect(() => {
    const fetchConstantData = async () => {
      try {
        const [entityTypes, businessLines, employees, transactionSizes, picRoles, provinces] = await Promise.all([
          axios.get('/kyc/constant', { params: { type: GeneralConstantType.COMPANY_TYPE } }),
          axios.get('/kyc/constant', { params: { type: GeneralConstantType.LINE_OF_BUSINESS } }),
          axios.get('/kyc/constant', { params: { type: GeneralConstantType.NUMBER_OF_EMPLOYEES } }),
          axios.get('/kyc/constant', { params: { type: GeneralConstantType.TRANSACTION_SIZE_MONTHLY } }),
          axios.get('/kyc/constant', { params: { type: GeneralConstantType.PIC_ROLE } }),
          axios.get('/kyc/address-merchant/province')
        ]);

        setListEntityDetail(entityTypes.data);
        setListBusinessLine(businessLines.data);
        setListNumberOfEmployees(employees.data);
        setListTransactionSizeMonthly(transactionSizes.data);
        setListPICRole(picRoles.data);
        setListProvince(provinces.data);
      } catch (error) {
        console.error('Error fetching constant data:', error);
      }
    };

    fetchConstantData();
  }, []);

  return (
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
            Must be at least 300x300 px, smaller than 10 MB and jpg or jpeg or png format.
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
              overflow="hidden"
            >
              <Image
                  src={companyLogo || data.company.business_logo || '/onboarding-logo.png'}
                  alt="Business Logo"
                  boxSize="80px"
                  objectFit="cover"
                  borderRadius="full"
                  display={'block'}
              />
            </Box>
            {
              !isApproved && (
                <Box>
                  <XForm
                    forms={[
                      {
                        hint: 'Must be at least 300x300 px, smaller than 10 MB and jpg or jpeg or png format.',
                        key: 'business_logo',
                        image: companyLogo,
                        defaultImage: '/icons/icon-merchant.svg',
                        placeholder: 'Business Logo',
                        type: 'custom-file',
                        accept: 'image/png, image/gif, image/jpeg',
                        loading: loading_businessLogo,
                        value: data.company.business_logo,
                        disabled: isApproved,
                        async onChange(file: any) {
                          if (!file) {
                            setData({
                              ...data,
                              company: {
                                ...data.company,
                                business_logo: '',
                              },
                              personal: {
                                ...data.personal,
                                business_logo: '',
                              },
                            });
                            setCompanyLogo('');
                            return;
                          }
                          const business_logo: string = uploadFile ? (await uploadFile(
                            file,
                            setLoadingBusinessLogo,
                            true,
                          ))! : '';
                          setCompanyLogo(business_logo);
                          setData({
                            ...data,
                            company: {
                              ...data.company,
                              business_logo,
                            },
                            personal: {
                              ...data.personal,
                              business_logo,
                            },
                          });
                        }
                      }
                    ]}
                  />
                </Box>
              )
            }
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
                  options: convertToOptions(list_entity_detail),
                  value: entityType,
                  disabled: isApproved,
                  onChange: (value: any) => {
                    setEntityType(value);
                    // Also update the ID in the data
                    setData({
                      ...data,
                      company: {
                        ...data.company,
                        entity_detail_id: value,
                      },
                      personal: {
                        ...data.personal,
                        entity_detail_id: value,
                      },
                    });
                  }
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
                        placeholder: 'Business name',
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
                            personal: {
                              ...data.personal,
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
                        options: convertToOptions(list_pic_role),
                        value: data.company.pic_role_id ?? undefined,
                        disabled: isApproved,
                        onChange: (value: any) => {
                          setData({
                            ...data,
                            company: {
                              ...data.company,
                              role: value,
                              pic_role_id: value,
                            },
                            personal: {
                              ...data.personal,
                              role: value,
                              pic_role_id: value,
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
                            personal: {
                              ...data.personal,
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
                        key: 'pic_phone_number',
                        placeholder: '+62 888223456',
                        required: true,
                        type: 'text',
                        value: data.company.pic_phone_number,
                        disabled: isApproved,
                        onChange: (pic_phone_number: any) => {
                          setData({
                            ...data,
                            company: {
                              ...data.company,
                              pic_phone_number,
                            },
                            personal: {
                              ...data.personal,
                              pic_phone_number,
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
                            personal: {
                              ...data.personal,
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
                            personal: {
                              ...data.personal,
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
                            personal: {
                              ...data.personal,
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
                        options: convertToOptions(list_pic_role),
                        value: data.company.pic_role_id ?? undefined,
                        disabled: isApproved,
                        onChange: (value: any) => {
                          setData({
                            ...data,
                            company: {
                              ...data.company,
                              role: value,
                              pic_role_id: value,
                            },
                            personal: {
                              ...data.personal,
                              role: value,
                              pic_role_id: value,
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
                        value: data.company.pic_phone_number,
                        disabled: isApproved,
                        onChange: (pic_phone_number: any) => {
                          setData({
                            ...data,
                            company: {
                              ...data.company,
                              pic_phone_number,
                            },
                            personal: {
                              ...data.personal,
                              pic_phone_number,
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
                  options: convertToOptions(list_business_line),
                  value: data.company.business_line_id ?? undefined,
                  disabled: isApproved,
                  onChange: (value: any) => {
                    setData({
                      ...data,
                      company: {
                        ...data.company,
                        industry: value,
                        business_line_id: value,
                      },
                      personal: {
                        ...data.personal,
                        industry: value,
                        business_line_id: value,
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
                  options: convertToOptions(list_number_of_employees),
                  value: data.company.number_of_employees_id ?? undefined,
                  disabled: isApproved,
                  onChange: (value: any) => {
                    setData({
                      ...data,
                      company: {
                        ...data.company,
                        employee_count: value,
                        number_of_employees_id: value,
                      },
                      personal: {
                        ...data.personal,
                        employee_count: value,
                        number_of_employees_id: value,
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
                  options: convertToOptions(list_transaction_size_monthly),
                  value: data.company.transaction_size_monthly_id ?? undefined,
                  disabled: isApproved,
                  onChange: (value: any) => {
                    setData({
                      ...data,
                      company: {
                        ...data.company,
                        transaction_size: value,
                        transaction_size_monthly_id: value,
                      },
                      personal: {
                        ...data.personal,
                        transaction_size: value,
                        transaction_size_monthly_id: value,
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
          <Flex gap={'16px'}>
            {/* Province + City Row */}
            <XForm
              forms={[
                {
                  label: 'Provinsi',
                  key: 'province_id',
                  placeholder: 'Pilih',
                  required: true,
                  type: 'dropdown',
                  loading: loading_province,
                  options: list_province.map((p: DataProvinsi) => ({
                    label: p.value,
                    value: p.id,
                  })),
                  value: data.company.province_id ?? undefined,
                  disabled: isApproved,
                  onChange(province_id: any) {
                    const province_name = list_province.find(
                      (p: DataProvinsi) => p.id == province_id,
                    )?.value || '';
                    setData({
                      ...data,
                      company: {
                        ...data.company,
                        province_id,
                        province_name,
                        city_id: '',
                        city_name: '',
                        district_id: '',
                        district_name: '',
                        subdistrict_id: '',
                        subdistrict_name: '',
                      },
                      personal: {
                        ...data.personal,
                        province_id,
                        province_name,
                        city_id: '',
                        city_name: '',
                        district_id: '',
                        district_name: '',
                        subdistrict_id: '',
                        subdistrict_name: '',
                      },
                    });
                    fetchCities(province_id);
                  },
                },
                {
                  label: 'Kota/Kabupaten',
                  key: 'city_id',
                  placeholder: 'Pilih',
                  required: true,
                  type: 'dropdown',
                  loading: loading_city,
                  options: list_city.map((p: DataKotaKab) => ({
                    label: p.value,
                    value: p.id,
                  })),
                  value: data.company.city_id ?? undefined,
                  disabled: isApproved,
                  onChange(city_id: any) {
                    const city_name = list_city.find(
                      (p: DataKotaKab) => p.id == city_id,
                    )?.value || '';
                    setData({
                      ...data,
                      company: {
                        ...data.company,
                        city_id,
                        city_name,
                        district_id: '',
                        district_name: '',
                        subdistrict_id: '',
                        subdistrict_name: '',
                      },
                      personal: {
                        ...data.personal,
                        city_id,
                        city_name,
                        district_id: '',
                        district_name: '',
                        subdistrict_id: '',
                        subdistrict_name: '',
                      },
                    });
                    if (data.company.province_id) {
                      fetchDistricts(Number(data.company.province_id), city_id);
                    }
                  },
                }
              ]}
            />
            
            {/* District + Subdistrict Row */}
            <XForm
              forms={[
                {
                  label: 'Kecamatan',
                  key: 'district_id',
                  placeholder: 'Pilih',
                  required: true,
                  type: 'dropdown',
                  loading: loading_district,
                  options: list_district.map((p: DataKecamatan) => ({
                    label: p.value,
                    value: p.id,
                  })),
                  value: data.company.district_id ?? undefined,
                  disabled: isApproved,
                  onChange(district_id: any) {
                    const district_name = list_district.find(
                      (p: DataKecamatan) => p.id == district_id,
                    )?.value || '';
                    setData({
                      ...data,
                      company: {
                        ...data.company,
                        district_id,
                        district_name,
                        subdistrict_id: '',
                        subdistrict_name: '',
                      },
                      personal: {
                        ...data.personal,
                        district_id,
                        district_name,
                        subdistrict_id: '',
                        subdistrict_name: '',
                      },
                    });
                    if (data.company.province_id && data.company.city_id) {
                      fetchSubdistricts(Number(data.company.province_id), Number(data.company.city_id), district_id);
                    }
                  },
                },
                {
                  label: 'Kelurahan',
                  key: 'subdistrict_id',
                  placeholder: 'Pilih',
                  required: true,
                  type: 'dropdown',
                  loading: loading_subdistrict,
                  options: list_subdistrict.map((p: DataKelurahan) => ({
                    label: p.value,
                    value: p.id,
                  })),
                  value: data.company.subdistrict_id ?? undefined,
                  disabled: isApproved,
                  onChange(subdistrict_id: any) {
                    const subdistrict_name = list_subdistrict.find(
                      (p: DataKelurahan) => p.id == subdistrict_id,
                    )?.value || '';
                    setData({
                      ...data,
                      company: {
                        ...data.company,
                        subdistrict_id,
                        subdistrict_name,
                      },
                      personal: {
                        ...data.personal,
                        subdistrict_id,
                        subdistrict_name,
                      },
                    });
                  },
                }
              ]}
            />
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
                      personal: {
                        ...data.personal,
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
  );
}
