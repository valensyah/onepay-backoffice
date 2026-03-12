import { XForm } from '@/components/form/XForm';
import { Box, Flex, Text } from '@chakra-ui/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { MasterChannel } from '../../../data-design/src/entity/MasterChannel.entity';
import { Type } from '../../../data-design/src/entity/AssignPaymentMethod.entity';

interface BankAccountTabProps {
  isApproved: boolean;
  merchantData: any;
  data: any;
  setData: (data: any) => void;
  businessType: 'LEGAL_ENTITY' | 'PERSONAL';
}

export function BankAccountTab({
  isApproved,
  merchantData,
  data,
  setData,
  businessType
}: BankAccountTabProps) {
  const [list_bank_name, setListBankName] = useState<MasterChannel[]>([]);

  // Convert MasterChannel to options format
  function convertToOptions(apm: MasterChannel[]): { label: string; value: any }[] {
    if (!Array.isArray(apm)) {
      console.error('convertToOptions: Expected an array but got:', apm);
      return [];
    }
    return apm.map((item: MasterChannel) => ({
      label: item.name,
      value: item.id,
    }));
  }

  // Fetch bank data on component mount
  useEffect(() => {
    const fetchBankData = async () => {
      try {
        const response = await axios.get('/kyc/withdraw-list', {
          params: {
            group: Type.WITHDRAW
          },
        });
        setListBankName(response.data.data);
      } catch (error) {
        console.error('Error fetching bank data:', error);
      }
    };

    fetchBankData();
  }, []);

  // Get current data based on business type
  const currentData = businessType === 'LEGAL_ENTITY' ? data.company : data.personal;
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
                    key: 'bank_account_name',
                    placeholder: 'Enter account name',
                    required: true,
                    type: 'text',
                    value: currentData.bank_account_name,
                    disabled: isApproved,
                    onChange(bank_account_name: any) {
                      // Update both company and personal data
                      setData({
                        ...data,
                        company: {
                          ...data.company,
                          bank_account_name,
                        },
                        personal: {
                          ...data.personal,
                          bank_account_name,
                        },
                        pic: {
                          ...data.pic,
                          bank_account_name,
                        }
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
                    label: 'Account Number',
                    key: 'bank_account',
                    placeholder: 'Enter account number',
                    required: true,
                    type: 'text',
                    value: currentData.bank_account,
                    disabled: isApproved,
                    onChange(bank_account: any) {
                      // Update both company and personal data
                      setData({
                        ...data,
                        company: {
                          ...data.company,
                          bank_account,
                        },
                        personal: {
                          ...data.personal,
                          bank_account,
                        },
                        pic: {
                          ...data.pic,
                          bank_account,
                        }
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
                  label: 'Bank',
                  key: 'bank_name_id',
                  placeholder: 'Bank Mandiri',
                  required: true,
                  type: 'dropdown',
                  options: convertToOptions(list_bank_name),
                  value: (() => {
                    // Find bank ID by matching bank_code from API with channel_code from banks list
                    const bankFromData = currentData.bank_name_id;
                    if (bankFromData) {
                      const matchingBank = list_bank_name.find(bank => bank.channel_code === bankFromData);
                      return matchingBank ? matchingBank.id : undefined;
                    }
                    return undefined;
                  })(),
                  disabled: isApproved,
                  onChange(bank_name_id: any) {
                    const selectedBank = list_bank_name.find(
                      (p: MasterChannel) => p.id === bank_name_id,
                    );

                    if (selectedBank) {
                      // Update both company and personal data
                      setData({
                        ...data,
                        company: {
                          ...data.company,
                          bank_name_id: selectedBank.channel_code.toString(),
                          bank_name: selectedBank.name,
                        },
                        personal: {
                          ...data.personal,
                          bank_name_id: selectedBank.channel_code.toString(),
                          bank_name: selectedBank.name,
                        },
                        pic: {
                          ...data.pic,
                          bank_name_id: selectedBank.channel_code.toString(),
                          bank_name: selectedBank.name,
                        }
                      });
                    }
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
