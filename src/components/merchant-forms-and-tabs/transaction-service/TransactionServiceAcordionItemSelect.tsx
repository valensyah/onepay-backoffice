import { AButton } from "@/components/button/AButton";
import { XForm } from "@/components/form/XForm";
import {
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Badge,
  Box,
  Checkbox,
  Flex,
  Image,
  Text
} from "@chakra-ui/react";
import { AssignPaymentMethod, BillerStatus } from "data-design/src/entity/AssignPaymentMethod.entity";
import { FeeType } from "data-design/src/entity/fee-type.enum";
import { PaymentResourceAccess } from "data-design/src/entity/PaymentResourceAccess.entity";
import { useEffect, useState } from "react";
import { useDebounce } from "use-debounce";
import { TransactionServiceItemRequest } from "./TabTransactionService";

interface TransactionServiceAcordionItemSelectProps {

  loading?: boolean
  data: AssignPaymentMethod
  pra?: PaymentResourceAccess
  merchant_base_url?: string
  onSubmit?(): void
  selected?: boolean
  onSelect?(transferItem: TransactionServiceItemRequest, selected: boolean): void;
}

export function TransactionServiceAcordionItemSelect(props: TransactionServiceAcordionItemSelectProps) {

  const initialState = {
    fee: props.pra?.fee ?? props.data.fee,
    additional_fee: (props.pra?.aditional_fee && props.pra?.aditional_fee != 0) ? props.pra?.aditional_fee : props.data.aditional_fee,
    base_system_fee: props.pra?.base_system_fee ?? props.data.base_system_fee,
    base_system_fee_type: props.pra?.base_system_fee_type ?? props.data.base_system_fee_type,
    base_fee: props.pra?.base_fee ?? props.data.base_fee,
    base_fee_type: props.pra?.base_fee_type ?? props.data.base_fee_type,
    aggregator_fee: props.pra?.aggregator_fee ?? 0,
    aggregator_additional_fee: (props.pra?.aggregator_additional_fee && props.pra?.aggregator_additional_fee != 0) ? props.pra?.aggregator_additional_fee : 0,
    third_party_fee: (props.pra?.third_party_fee && props.pra?.third_party_fee != 0) ? props.pra?.third_party_fee : 0,
    third_party_additional_fee: (props.pra?.third_party_additional_fee && props.pra?.third_party_additional_fee != 0) ? props.pra?.third_party_additional_fee : 0,
    company_fee: (props.pra?.company_fee && props.pra?.company_fee != 0) ? props.pra?.company_fee : 0,
    company_additional_fee: (props.pra?.company_additional_fee && props.pra?.company_additional_fee != 0) ? props.pra?.company_additional_fee : 0,
    team_fee: (props.pra?.team_fee && props.pra?.team_fee != 0) ? props.pra?.team_fee : 0,
    team_additional_fee: (props.pra?.team_additional_fee && props.pra?.team_additional_fee != 0) ? props.pra?.team_additional_fee : 0,
    partner_fee: (props.pra?.partner_fee && props.pra?.partner_fee != 0) ? props.pra?.partner_fee : 0,
    partner_additional_fee: (props.pra?.partner_additional_fee && props.pra?.partner_additional_fee != 0) ? props.pra?.partner_additional_fee : 0
  };

  const [formData, setFormData] = useState(initialState);
  const [debounced] = useDebounce(formData, 700)
  const [is_locked, setIsLocked] = useState<boolean>(true);

  const transferItem: TransactionServiceItemRequest = {
    assign_payment_method_id: props.data.id,
    channel_id: props.data.channel.id,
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
    str = str.replace(/[^\d.]+/g, "").replace(/(\.\d*?[1-9])0*$/, '$1');
    const decimalIndex = str.indexOf(".");
    str = str.slice(0, decimalIndex + 6);
    // Remove trailing zeros
    str = str.replace(/(\.\d*?[1-9])0*$/, '$1');
    if (isNaN(parseFloat(str)) || parseFloat(str) < 0) {
      return "0";
    } else {
      return str;
    }
  }

  function formatNumber(data: string | number) {
    const value = Number(String(data).replace(/[^\d.]/g, ''));
    return (value < 0) ? "0" : value.toLocaleString();
  }

  function dynamicFormatValue(amount: number | string, type: string) {
    if (type == FeeType.AMOUNT) {
      return formatNumber(amount)
    } else {
      return ParseFloat(String(amount))
    }
  }

  const handleInputChange = (key: string, value: any) => {
    setFormData(prevState => ({
      ...prevState,
      [key]: value
    }));
    setIsLocked(false);
  };

  function clear() {
    setFormData(initialState);
  }

  useEffect(() => {
    if (!is_locked) {
      const updatedFormData = {
        ...debounced,
        assign_payment_method_id: props.data.id,
        channel_id: props.data.channel.id
      };
      props.onSelect && props.onSelect(updatedFormData, (props.selected ?? false));
    }
  }, [debounced])

  return (
    <AccordionItem
      marginBottom={'24px'}
      p={'20px 16px'}
      borderColor={'#D9DBE9'}
      bg={'#FFF'}
      border={'1px solid #D9DBE9'}>
      <h2>
        <AccordionButton _hover={{ background: 'white' }}>
          <Box as="span" flex="1" textAlign="left">
            <Flex>
              <Flex align={'center'} marginRight={'10px'}>
                <Checkbox
                  fontWeight={700}
                  isChecked={props.selected}
                  onChange={() =>
                    props.onSelect && props.onSelect(transferItem, !(props.selected ?? false))
                  }
                />
              </Flex>
              <Flex direction={'column'}>
                <Flex direction={'row'} align={'center'}>
                  <Text
                    textAlign="left"
                    fontSize={'17px'}
                    fontWeight={'600'}
                    textTransform={'uppercase'}
                  >
                    {props.data.channel?.name}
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
                    {props.data.pg.name}
                  </Text>
                </Flex>
                <Flex mt={'6px'}>
                  <Badge colorScheme={props.data.status === BillerStatus.ACTIVE ? 'green' : 'red'}>
                    {props.data.status}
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
          <Flex direction={'column'} bg={'#FFF'} gap={6}></Flex>

          {/* row 1 */}
          <Flex mb="10px" direction="column" gap={'10px'}>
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
                        handleInputChange('base_system_fee_type', base_system_fee_type);
                        handleInputChange('base_fee', 0);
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
                              if (value > 100) {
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
                    label: 'Third party Fixed',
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
                    label: 'Third party Additional',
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
                    label: 'One-Pay Fixed',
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
                    label: 'One-Pay Additional',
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
                    label: 'Team Fixed',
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
                    prefixLabel: '%',
                    showDivider: true,
                  },
                ]}
              />
              <XForm
                gap={'8px'}
                forms={[
                  {
                    label: 'Team Additional',
                    key: 'team_additional_fee',
                    placeholder: 'Type percentage ...',
                    type: 'number',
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
                    label: 'Partner Fixed',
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
                    label: 'Partner Additional',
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

          <Flex direction={'row'}>
            <AButton onClick={props.onSubmit}>Save Channel</AButton>
            <AButton
              bgColor={'#FFFFFF'}
              color={'#E70000'}
              ml={'10px'}
              borderColor={'#E70000'}
              borderWidth={'1px'}
              onClick={clear}
            >
              Cancel
            </AButton>
          </Flex>
        </Flex>
      </AccordionPanel>
    </AccordionItem>
  );
}
