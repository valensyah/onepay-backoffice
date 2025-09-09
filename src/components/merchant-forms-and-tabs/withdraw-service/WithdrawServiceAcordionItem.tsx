import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import {
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Badge,
  Box,
  Flex,
  Text,
} from '@chakra-ui/react';
import { BillerStatus } from 'data-design/src/entity/AssignPaymentMethod.entity';
import { FeeType } from 'data-design/src/entity/fee-type.enum';
import { useState } from 'react';
import { WithdrawServiceItemRequest } from './TabWithdrawService';
import { PaymentResourceDisbursement } from 'data-design/src/entity/PaymentResourceDisbursement.entity';

interface WithdrawServiceAccordionItemProps {
  loading?: boolean;
  data: PaymentResourceDisbursement;
  onSubmit?(transferItem: WithdrawServiceItemRequest): void;
  onSwitchPg?(transferItem: PaymentResourceDisbursement): void;
}

export function WithdrawServiceAcordionItem(props: WithdrawServiceAccordionItemProps) {
  const initialState = {
    fee: props.data?.fee ?? 0,
    additional_fee:
      props.data?.aditional_fee && props.data?.aditional_fee != 0 ? props.data?.aditional_fee : 0,
    base_system_fee: props.data?.base_system_fee ?? 0,
    base_system_fee_type: props.data?.base_system_fee_type ?? FeeType.AMOUNT,
    base_fee: props.data?.base_fee ?? 0,
    base_fee_type: props.data?.base_fee_type ?? FeeType.AMOUNT,
    aggregator_fee: props.data?.aggregator_fee ?? 0,
    aggregator_additional_fee:
      props.data?.aggregator_additional_fee && props.data?.aggregator_additional_fee != 0
        ? props.data?.aggregator_additional_fee
        : 0,
    third_party_fee:
      props.data?.third_party_fee && props.data?.third_party_fee != 0
        ? props.data?.third_party_fee
        : 0,
    third_party_additional_fee:
      props.data?.third_party_additional_fee && props.data?.third_party_additional_fee != 0
        ? props.data?.third_party_additional_fee
        : 0,
    company_fee:
      props.data?.company_fee && props.data?.company_fee != 0 ? props.data?.company_fee : 0,
    company_additional_fee:
      props.data?.company_additional_fee && props.data?.company_additional_fee != 0
        ? props.data?.company_additional_fee
        : 0,
    team_fee: props.data?.team_fee && props.data?.team_fee != 0 ? props.data?.team_fee : 0,
    team_additional_fee:
      props.data?.team_additional_fee && props.data?.team_additional_fee != 0
        ? props.data?.team_additional_fee
        : 0,
    partner_fee:
      props.data?.partner_fee && props.data?.partner_fee != 0 ? props.data?.partner_fee : 0,
    partner_additional_fee:
      props.data?.partner_additional_fee && props.data?.partner_additional_fee != 0
        ? props.data?.partner_additional_fee
        : 0,
  };
  const [formData, setFormData] = useState(initialState);

  const transferItem: WithdrawServiceItemRequest = {
    assign_payment_method_id: props.data.assign_payment_method.id,
    channel_id: props.data.assign_payment_method.channel.id,
    fee: formData.fee,
    additional_fee: formData.additional_fee,
    base_system_fee: formData.base_system_fee,
    base_system_fee_type: formData.base_system_fee_type,
    base_fee: formData.base_fee,
    base_fee_type: formData.base_fee_type,
    aggregator_fee: formData.aggregator_fee,
    aggregator_additional_fee: formData.aggregator_additional_fee,
    third_party_fee: formData.third_party_fee,
    third_party_additional_fee: formData.third_party_additional_fee,
    company_fee: formData.company_fee,
    company_additional_fee: formData.company_additional_fee,
    team_fee: formData.team_fee,
    team_additional_fee: formData.team_additional_fee,
    partner_fee: formData.partner_fee,
    partner_additional_fee: formData.partner_additional_fee,
  };

  function ParseFloat(str: string) {
    // Remove trailing zeros and just accept numbers and a single decimal point
    str = str.replace(/[^\d.]+/g, '').replace(/(\.\d*?[1-9])0*$/, '$1');
    const decimalIndex = str.indexOf('.');
    str = str.slice(0, decimalIndex + 6);
    // Remove trailing zeros
    str = str.replace(/(\.\d*?[1-9])0*$/, '$1');
    if (isNaN(parseFloat(str)) || parseFloat(str) < 0) {
      return '0';
    } else {
      return str;
    }
  }

  function formatNumber(data: number) {
    const value = Number(String(data).replace(/[^\d.]/g, ''));
    return value < 0 ? '0' : value.toLocaleString('en-US');
  }

  function dynamicFormatValue(amount: number, type: string) {
    if (type == FeeType.AMOUNT) {
      return formatNumber(amount);
    } else if (type == FeeType.PERCENT) {
      return ParseFloat(String(amount));
    }
  }

  const handleInputChange = (key: string, value: any) => {
    setFormData((prevState) => ({
      ...prevState,
      [key]: value,
    }));
  };

  function clear() {
    setFormData(initialState);
  }

  function submitItem() {
    props.onSubmit && props.onSubmit(transferItem);
  }

  return (
    <AccordionItem
      marginBottom={'24px'}
      p={'20px 16px'}
      borderColor={'#D9DBE9'}
      bg={'#FFF'}
      border={'1px solid #D9DBE9'}
    >
      <h2>
        <AccordionButton _hover={{ background: 'white' }}>
          <Box as="span" flex="1" textAlign="left">
            <Flex>
              <Flex direction={'column'}>
                <Flex direction={'row'} align={'center'}>
                  <Text
                    textAlign="left"
                    fontSize={'17px'}
                    fontWeight={'600'}
                    textTransform={'uppercase'}
                  >
                    {props.data.assign_payment_method.channel?.name}
                  </Text>
                  <Text
                    ml={'5px'}
                    align={'center'}
                    gap={'10px'}
                    bg={'#EFF6F7'}
                    p={'2px 4px'}
                    borderRadius={8}
                    fontWeight={800}
                    color={'#7E8587'}
                    fontSize={'12px'}
                  >
                    {props.data.assign_payment_method.pg.name}
                  </Text>
                </Flex>
                <Flex mt={'6px'}>
                  <Badge
                    colorScheme={
                      props.data.assign_payment_method.status === BillerStatus.ACTIVE
                        ? 'green'
                        : 'red'
                    }
                  >
                    {props.data.assign_payment_method.status}
                  </Badge>
                </Flex>
              </Flex>
            </Flex>
          </Box>
          <AccordionIcon />
        </AccordionButton>
      </h2>

      <AccordionPanel pb={4}>
        <Flex direction={'column'} bg={'#FFF'} gap={6}>
          {/* row 1 - Harga Jual */}
          <Flex mb="10px" direction="column" gap="10px">
            <Flex direction="row" align="center" justify="space-between" px={'12px'}>
              {/* Label di kiri */}
              <Text fontSize="sm" color="gray.600" fontWeight="bold" textAlign="left">
                Harga Jual
              </Text>
              {/* Input section menggunakan XForm */}
              <Flex gap="16px" w="50%" justify="flex-start">
                {/* IDR Input menggunakan XForm */}
                <Box flex="0.5">
                  <XForm
                    gap="0px"
                    forms={[
                      {
                        key: 'fee',
                        placeholder: 'EG. 1.000',
                        type: 'number',
                        value: formData.fee != 0 ? formatNumber(formData.fee) : 0,
                        onChange: (value) => handleInputChange('fee', value),
                        prefixLabel: 'IDR',
                        showDivider: true,
                      },
                    ]}
                  />
                </Box>

                {/* Percentage Input menggunakan XForm */}
                <Box flex="0.5">
                  <XForm
                    gap="0px"
                    forms={[
                      {
                        key: 'additional_fee',
                        placeholder: 'EG. 0.1',
                        type: 'number',
                        value: formData.additional_fee
                          ? ParseFloat(String(formData.additional_fee))
                          : 0,
                        onChange: (value) => {
                          const numValue = parseFloat(value.replace(/,/g, ''));
                          if (numValue > 100) {
                            alert('Maximal is 100%');
                            handleInputChange('additional_fee', 100);
                            return;
                          }
                          // @ts-ignore
                          handleInputChange('additional_fee', value);
                        },
                        prefixLabel: '%',
                        showDivider: true,
                      },
                    ]}
                  />
                </Box>
              </Flex>
            </Flex>

            {/* row 2 */}
            <Flex
              direction="row"
              align="center"
              justify="space-between"
              alignItems={'center'}
              py={'12px'}
              borderRadius="8px"
              background={'#F6F7F8'}
              px={'12px'}
            >
              {/* Label di kiri */}
              <Text fontSize="sm" color="gray.600" fontWeight="bold" textAlign="left">
                Harga Dasar
              </Text>
              <Flex gap="1px" justify="flex-start" mr="auto" marginLeft={'20px'}>
                <XForm
                  w={'100%'}
                  gap={'0px'}
                  forms={[
                    {
                      key: 'base_system_fee_type',
                      type: 'dropdown',
                      value: formData.base_system_fee_type,
                      isClearable: false,
                      options: [
                        { label: 'AMOUNT', value: 'AMOUNT' },
                        { label: 'PERCENT', value: 'PERCENT' },
                      ],
                      onChange(base_system_fee_type: FeeType) {
                        handleInputChange('base_system_fee', 0);
                        handleInputChange('base_fee', 0);
                        handleInputChange('base_system_fee_type', base_system_fee_type);
                        handleInputChange('base_fee_type', base_system_fee_type);
                      },
                    },
                  ]}
                />
              </Flex>

              <Flex gap="16px" w="50%" justify="flex-start" background={'#F6F7F8'}>
                {/* IDR Input menggunakan XForm */}
                <Box flex="0.5">
                  <Flex direction="column" gap="4px">
                    <Text
                      fontSize="12px"
                      color="black"
                      fontWeight="medium"
                      textAlign="center"
                      marginRight={'auto'}
                    >
                      Fee System
                    </Text>
                    <XForm
                      gap={'0px'}
                      forms={[
                        {
                          key: 'base_system_fee',
                          placeholder:
                            formData.base_system_fee_type == 'AMOUNT'
                              ? 'Type amount ...'
                              : 'Type percentage ...',
                          type: 'number',
                          value: dynamicFormatValue(
                            formData.base_system_fee,
                            formData.base_system_fee_type
                          ),
                          onChange: (value) => {
                            if (formData.base_system_fee_type == 'AMOUNT') {
                              handleInputChange('base_system_fee', value);
                            } else {
                              const numValue = parseFloat(value.replace(/,/g, ''));
                              if (numValue > 100) {
                                alert('Maximal is 100%');
                                handleInputChange('base_system_fee', 100);
                                return;
                              }

                              // @ts-ignore
                              handleInputChange('base_system_fee', value);
                            }
                          },
                          prefixLabel: formData.base_system_fee_type == 'AMOUNT' ? 'IDR' : '%',
                        },
                      ]}
                    />
                  </Flex>
                </Box>

                <Box flex="0.5">
                  <Flex direction="column" gap="4px">
                    <Text
                      fontSize="12px"
                      color="black"
                      fontWeight="medium"
                      textAlign="center"
                      marginRight={'auto'}
                    >
                      Base Fee
                    </Text>
                    <XForm
                      gap={'0px'}
                      forms={[
                        {
                          key: 'base_fee',
                          placeholder:
                            formData.base_fee_type == 'AMOUNT'
                              ? 'Type amount ...'
                              : 'Type percentage ...',
                          type: 'number',
                          value: dynamicFormatValue(formData.base_fee, formData.base_fee_type),
                          onChange: (value) => {
                            if (formData.base_fee_type == 'AMOUNT') {
                              handleInputChange('base_fee', value);
                            } else {
                              const numValue = parseFloat(value.replace(/,/g, ''));
                              if (numValue > 100) {
                                alert('Maximal is 100%');
                                handleInputChange('base_fee', 100);
                                return;
                              }

                              // @ts-ignore
                              handleInputChange('base_fee', value);
                            }
                          },
                          prefixLabel: formData.base_fee_type == 'AMOUNT' ? 'IDR' : '%',
                        },
                      ]}
                    />
                  </Flex>
                </Box>
              </Flex>
            </Flex>

            {/* row 3 */}
            <Flex direction={'row'} align={'center'} justify={'space-between'} px={'12px'}>
              <Text fontSize="sm" color="gray.600" fontWeight="bold" minW="150px" textAlign="left">
                Fee Aggregator
              </Text>
              <Flex gap="16px" w="50%" justify="flex-start">
                <Box flex="0.5">
                  <XForm
                    gap={'0px'}
                    forms={[
                      {
                        key: 'aggregator_fee',
                        placeholder: 'Type amount ...',
                        value:
                          formData.aggregator_fee != 0 ? formatNumber(formData.aggregator_fee) : 0,
                        type: 'number',
                        onChange: (value) => handleInputChange('aggregator_fee', value),
                        prefixLabel: 'IDR',
                        showDivider: true,
                      },
                    ]}
                  />
                </Box>
                <Box flex="0.5">
                  <XForm
                    gap={'0px'}
                    forms={[
                      {
                        key: 'aggregator_additional_fee',
                        placeholder: 'Type percentage ...',
                        type: 'number',
                        value: formData.aggregator_additional_fee
                          ? ParseFloat(String(formData.aggregator_additional_fee))
                          : 0,
                        onChange: (value: string) => {
                          const numValue = parseFloat(value.replace(/,/g, ''));
                          if (numValue > 100) {
                            alert('Maximal is 100%');
                            handleInputChange('aggregator_additional_fee', 100);
                            return;
                          }

                          // @ts-ignore
                          handleInputChange('aggregator_additional_fee', value);
                        },
                        prefixLabel: '%',
                        showDivider: true,
                      },
                    ]}
                  />
                </Box>
              </Flex>
            </Flex>
          </Flex>

          {/* row 4 */}
          <Flex direction={'row'} gap={'12px'}>
            <Text fontSize={'15px'} fontWeight={500} color={'#7E8587'}>
              Sharing Fee
            </Text>
          </Flex>
          <Flex direction={'row'} gap={'12px'}>
            <Flex direction={'column'} gap={'12px'} w={'100%'}>
              <XForm
                gap={'8px'}
                forms={[
                  {
                    label: 'Thrid party Fixed (%)',
                    key: 'third_party_fee',
                    placeholder: 'Type percentage ...',
                    type: 'number',
                    isRequired: true,
                    value: formData.third_party_fee
                      ? ParseFloat(String(formData.third_party_fee))
                      : 0,
                    onChange: (value: string) => {
                      const numValue = parseFloat(value.replace(/,/g, ''));
                      if (numValue > 100) {
                        alert('Maximal is 100%');
                        handleInputChange('third_party_fee', 100);
                        return;
                      }

                      // @ts-ignore
                      handleInputChange('third_party_fee', value);
                    },
                    prefixLabel: '%',
                    showDivider: true,
                  },
                ]}
              />
              <XForm
                gap={'8px'}
                forms={[
                  {
                    label: 'Thrid party Additional (%)',
                    key: 'third_party_additional_fee',
                    placeholder: 'Type percentage ...',
                    type: 'number',
                    isRequired: true,
                    value: formData.third_party_additional_fee
                      ? ParseFloat(String(formData.third_party_additional_fee))
                      : 0,
                    onChange: (value: string) => {
                      const numValue = parseFloat(value.replace(/,/g, ''));
                      if (numValue > 100) {
                        alert('Maximal is 100%');
                        handleInputChange('third_party_additional_fee', 100);
                        return;
                      }

                      // @ts-ignore
                      handleInputChange('third_party_additional_fee', value);
                    },
                    prefixLabel: '%',
                    showDivider: true,
                  },
                ]}
              />
            </Flex>
            <Flex direction={'column'} gap={'12px'} w={'100%'}>
              <XForm
                gap={'8px'}
                forms={[
                  {
                    label: 'One-Pay Fixed (%)',
                    key: 'company_fee',
                    placeholder: 'Type percentage ...',
                    type: 'number',
                    isRequired: true,
                    value: formData.company_fee ? ParseFloat(String(formData.company_fee)) : 0,
                    onChange: (value: string) => {
                      const numValue = parseFloat(value.replace(/,/g, ''));
                      if (numValue > 100) {
                        alert('Maximal is 100%');
                        handleInputChange('company_fee', 100);
                        return;
                      }

                      // @ts-ignore
                      handleInputChange('company_fee', value);
                    },
                    prefixLabel: '%',
                    showDivider: true,
                  },
                ]}
              />
              <XForm
                gap={'8px'}
                forms={[
                  {
                    label: 'One-Pay Additional (%)',
                    key: 'company_additional_fee',
                    placeholder: 'Type percentage ...',
                    type: 'number',
                    isRequired: true,
                    value: formData.company_additional_fee
                      ? ParseFloat(String(formData.company_additional_fee))
                      : 0,
                    onChange: (value: string) => {
                      const numValue = parseFloat(value.replace(/,/g, ''));
                      if (numValue > 100) {
                        alert('Maximal is 100%');
                        handleInputChange('company_additional_fee', 100);
                        return;
                      }

                      // @ts-ignore
                      handleInputChange('company_additional_fee', value);
                    },
                    prefixLabel: '%',
                    showDivider: true,
                  },
                ]}
              />
            </Flex>
            <Flex direction={'column'} gap={'12px'} w={'100%'}>
              <XForm
                gap={'8px'}
                forms={[
                  {
                    label: 'Team Fixed (%)',
                    key: 'team_fee',
                    placeholder: 'Type percentage ...',
                    type: 'number',
                    isRequired: true,
                    value: formData.team_fee ? ParseFloat(String(formData.team_fee)) : 0,
                    onChange: (value: string) => {
                      const numValue = parseFloat(value.replace(/,/g, ''));
                      if (numValue > 100) {
                        alert('Maximal is 100%');
                        handleInputChange('team_fee', 100);
                        return;
                      }

                      // @ts-ignore
                      handleInputChange('team_fee', value);
                    },
                    showDivider: true,
                    prefixLabel: '%',
                  },
                ]}
              />
              <XForm
                gap={'8px'}
                forms={[
                  {
                    label: 'Team Additional (%)',
                    key: 'team_additional_fee',
                    placeholder: 'Type percentage ...',
                    type: 'number',
                    prefixLabel: '%',
                    showDivider: true,
                    isRequired: true,
                    value: formData.team_additional_fee
                      ? ParseFloat(String(formData.team_additional_fee))
                      : 0,
                    onChange: (value: string) => {
                      const numValue = parseFloat(value.replace(/,/g, ''));
                      if (numValue > 100) {
                        alert('Maximal is 100%');
                        handleInputChange('team_additional_fee', 100);
                        return;
                      }

                      // @ts-ignore
                      handleInputChange('team_additional_fee', value);
                    },
                  },
                ]}
              />
            </Flex>
            <Flex direction={'column'} gap={'12px'} w={'100%'}>
              <XForm
                gap={'8px'}
                forms={[
                  {
                    label: 'Partner Fixed (%)',
                    key: 'partner_fee',
                    placeholder: 'Type percentage ...',
                    type: 'number',
                    isRequired: true,
                    value: formData.partner_fee ? ParseFloat(String(formData.partner_fee)) : 0,
                    onChange: (value: string) => {
                      const numValue = parseFloat(value.replace(/,/g, ''));
                      if (numValue > 100) {
                        alert('Maximal is 100%');
                        handleInputChange('partner_fee', 100);
                        return;
                      }

                      // @ts-ignore
                      handleInputChange('partner_fee', value);
                    },
                    prefixLabel: '%',
                    showDivider: true,
                  },
                ]}
              />
              <XForm
                gap={'8px'}
                forms={[
                  {
                    label: 'Partner Additional (%)',
                    key: 'partner_additional_fee',
                    placeholder: 'Type percentage ...',
                    type: 'number',
                    isRequired: true,
                    value: formData.partner_additional_fee
                      ? ParseFloat(String(formData.partner_additional_fee))
                      : 0,
                    onChange: (value: string) => {
                      const numValue = parseFloat(value.replace(/,/g, ''));
                      if (numValue > 100) {
                        alert('Maximal is 100%');
                        handleInputChange('partner_additional_fee', 100);
                        return;
                      }

                      // @ts-ignore
                      handleInputChange('partner_additional_fee', value);
                    },
                    prefixLabel: '%',
                    showDivider: true,
                  },
                ]}
              />
            </Flex>
          </Flex>

          <Flex direction={'row'} gap={'10px'}>
            <AButton onClick={submitItem}>Save Channel</AButton>
            <AButton onClick={() => props.onSwitchPg && props.onSwitchPg(props.data)}>
              Switch PG
            </AButton>
            {/* <AButton
              bgColor={'#FFFFFF'}
              color={'#E70000'}
              borderColor={'#E70000'}
              borderWidth={'1px'}
              onClick={clear}
            >
              Cancel
            </AButton> */}
          </Flex>
        </Flex>
      </AccordionPanel>
    </AccordionItem>
  );
}
