import { XForm } from '@/components/form/XForm';
import { Box, Flex, Text, Divider } from '@chakra-ui/react';
import { MerchantPartnerTabProps } from './types';

export function PICDataTab({
  data,
  setData,
  isApproved
}: Pick<MerchantPartnerTabProps, 'data' | 'setData' | 'isApproved'>) {
  return (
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
                  value: data.pic.business_staff_name,
                  disabled: isApproved,
                  onChange: (value: any) => {
                    setData({
                      ...data,
                      pic: {
                        ...data.pic,
                        business_staff_name: value,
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
                  value: data.pic.business_staff_phone,
                  disabled: isApproved,
                  onChange: (value: any) => {
                    setData({
                      ...data,
                      pic: {
                        ...data.pic,
                        business_staff_phone: value,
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
                  value: data.pic.business_staff_email,
                  disabled: isApproved,
                  onChange: (value: any) => {
                    setData({
                      ...data,
                      pic: {
                        ...data.pic,
                        business_staff_email: value,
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
                    value: data.pic.technical_staff_name,
                    disabled: isApproved,
                    onChange: (value: any) => {
                      setData({
                        ...data,
                        pic: {
                          ...data.pic,
                          technical_staff_name: value,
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
                    value: data.pic.technical_staff_email,
                    disabled: isApproved,
                    onChange: (value: any) => {
                      setData({
                        ...data,
                        pic: {
                          ...data.pic,
                          technical_staff_email: value,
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
                  value: data.pic.technical_staff_phone,
                  disabled: isApproved,
                  onChange: (value: any) => {
                    setData({
                      ...data,
                      pic: {
                        ...data.pic,
                        technical_staff_phone: value,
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
                    value: data.pic.finance_staff_name,
                    disabled: isApproved,
                    onChange: (value: any) => {
                      setData({
                        ...data,
                        pic: {
                          ...data.pic,
                          finance_staff_name: value,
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
                    value: data.pic.finance_staff_email,
                    disabled: isApproved,
                    onChange: (value: any) => {
                      setData({
                        ...data,
                        pic: {
                          ...data.pic,
                          finance_staff_email: value,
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
                  value: data.pic.finance_staff_phone,
                  disabled: isApproved,
                  onChange: (value: any) => {
                    setData({
                      ...data,
                      pic: {
                        ...data.pic,
                        finance_staff_phone: value,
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