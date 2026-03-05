import { XForm } from '@/components/form/XForm';
import { Box, Flex, Text } from '@chakra-ui/react';

interface BankAccountTabProps {
  isApproved: boolean;
  merchantData: any;
}

export function BankAccountTab({
  isApproved,
  merchantData
}: BankAccountTabProps) {
  return (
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
  );
}