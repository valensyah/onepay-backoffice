import { XForm } from '@/components/form/XForm';
import { AButton } from '@/components/button/AButton';
import { Box, Flex, Text, Image, Divider } from '@chakra-ui/react';
import { MerchantPartnerTabProps } from './types';

export function BusinessInformationTab({
  data,
  setData,
  businessType,
  setBusinessType,
  entityType,
  setEntityType,
  isApproved,
  loading_province,
  loading_district,
  loading_city,
  loading_subdistrict,
  list_province,
  list_district,
  list_city,
  list_subdistrict
}: MerchantPartnerTabProps) {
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
  );
}