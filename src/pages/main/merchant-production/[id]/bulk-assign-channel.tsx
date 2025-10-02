import { PageStep } from '@/components/page-step/PageStep';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TemplateAuth } from '@/template-auth';
import { Box, Flex, Text, useToast } from '@chakra-ui/react';

import { XInputSelect } from '@/components/form/input/XInputSelect';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../../cookies.util';
import { Back } from '@/components/back/Back';
import { XForm } from '@/components/form/XForm';
import SelectChannel from '@/components/select-channel';
import axios from 'axios';
import { MasterPG } from 'data-design/src/entity/MasterPG.entity';
import { useSearchParams } from 'next/navigation';
import { defaultErrorToastProps } from '@/util';
import { FeeType } from 'data-design/src/entity/fee-type.enum';

export const getServerSideProps = generateGetServerSideProps('merchant-verified');

// Helper functions for number formatting
function ParseFloat(str: string) {
  str = str.replace(/[^\d.]+/g, '').replace(/(\.\d*?[1-9])0*$/, '$1');
  const decimalIndex = str.indexOf('.');
  str = str.slice(0, decimalIndex + 6);
  str = str.replace(/(\.\d*?[1-9])0*$/, '$1');
  if (isNaN(parseFloat(str)) || parseFloat(str) < 0) {
    return '0';
  } else {
    return str;
  }
}

function formatNumber(data: string | number) {
  const value = Number(String(data).replace(/[^\d.]/g, ''));
  return value < 0 ? '0' : value.toLocaleString();
}

function dynamicFormatValue(amount: number | string, type: string) {
  if (type == 'AMOUNT') {
    return formatNumber(amount);
  } else {
    return ParseFloat(String(amount));
  }
}

export interface Inputs {
  fee: number;
  additional_fee: number;
  base_system_fee: number;
  base_fee: number;
  aggregator_fee: number;
  aggregator_additional_fee: number;
  third_party_fee: number;
  third_party_additional_fee: number;
  company_fee: number;
  company_additional_fee: number;
  team_fee: number;
  team_additional_fee: number;
  partner_fee: number;
  partner_additional_fee: number;
  base_system_fee_type: string;
  base_fee_type: string;
}

export interface LabelValue {
  label: string;
  value: string;
}

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const params: any = useSearchParams();
  const toast = useToast();

  const [dataPg, setDataPg] = useState<LabelValue[]>([]);
  const [selectedPg, setSelectedPg] = useState<LabelValue>({
    label: '',
    value: '',
  });

  const [inputs, setInputs] = useState<Inputs>({
    fee: 0,
    additional_fee: 0,
    base_system_fee: 0,
    base_fee: 0,
    aggregator_fee: 0,
    aggregator_additional_fee: 0,
    third_party_fee: 0,
    third_party_additional_fee: 0,
    company_fee: 0,
    company_additional_fee: 0,
    team_fee: 0,
    team_additional_fee: 0,
    partner_fee: 0,
    partner_additional_fee: 0,
    base_system_fee_type: 'AMOUNT',
    base_fee_type: 'AMOUNT',
  });

  const onInputChange = (name: string, value: any) => {
    setInputs((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  async function getPG() {
    try {
      const response = await axios.get('/master-pg/filter', {
        params: {
          limit: 9999,
          offset: 0,
        },
      });
      // Validate and map data
      const pgData = response.data.data
        .map((el: MasterPG) => {
          if (!el.name || !el.id) {
            return null;
          }
          return { label: el.name, value: el.id };
        })
        .filter(Boolean); // Remove null values

      setDataPg(pgData);
    } catch (err: any) {
      toast({
        description: err.response?.data?.toString() || 'Error fetching payment gateways',
        ...defaultErrorToastProps,
      });
    }
  }

  useEffect(() => {
    getPG();
  }, []);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Merchant',
              href: '#',
            },
            {
              label: 'Verified Merchant',
              href: `/main/merchant-production`,
            },
            {
              label: 'Detail',
              href: `/main/merchant-production/${id}`,
            },
            {
              label: 'Bulk Assign Channel',
            },
          ]}
        />
        <Back />
        <Flex direction={'row'} gap={'20px'}>
          <ShadowContainer p={0} w={'70%'}>
            <Flex direction={'column'} p={'24px 24px'} gap={'16px'} w={'100%'}>
              <Flex direction={'column'} gap={'5px'} mb={5}>
                <Text color={'#555770'} fontSize={'20px'} fontFamily={'Manrope'} fontWeight={'800'}>
                  Bulk Assign Channel
                </Text>
                <Text color={'#7E8587'} fontSize={'14px'} fontFamily={'Manrope'} fontWeight={'300'}>
                  You are allowed to switch to another payment gateway
                </Text>
              </Flex>
              <Flex direction={'column'} gap={'10px'}>
                <Flex direction={'column'} gap={'5px'}>
                  <Text color={'#7E8587'} fontWeight={'500'} fontSize={'15px'} mb={1}>
                    PG
                  </Text>
                  <XInputSelect
                    type={'dropdown'}
                    key={''}
                    onChange={(el) => {
                      if (el) {
                        const matchPg = dataPg.find((pg: LabelValue) => pg.value === el);
                        setSelectedPg(matchPg || { label: '', value: '' });
                      } else {
                        setSelectedPg({ label: '', value: '' });
                      }
                    }}
                    placeholder={'Select PG...'}
                    style={{ width: '100%' }}
                    options={dataPg}
                  />
                </Flex>
                {/* row 1 - Harga Jual */}
                <Flex direction="row" px={'16px'} align="center" justify="space-between">
                  {/* Label di kiri */}
                  <Text
                    fontSize="sm"
                    minW={'105px'}
                    color="#252525"
                    fontWeight="400"
                    textAlign="left"
                  >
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
                            value: inputs.fee != 0 ? formatNumber(inputs.fee) : 0,
                            onChange: (value) => onInputChange('fee', value),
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
                            value: inputs.additional_fee
                              ? ParseFloat(String(inputs.additional_fee))
                              : 0,
                            onChange: (value) => {
                              const numValue = parseFloat(value.replace(/,/g, ''));
                              if (numValue > 100) {
                                alert('Maximal is 100%');
                                onInputChange('additional_fee', 100);
                                return;
                              }
                              // @ts-ignore
                              onInputChange('additional_fee', value);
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
                <Flex direction={'column'} px={'16px'} py={'8px'} bg={'#F6F7F8'}>
                  <Flex direction="row" align="center" justify="space-between">
                    {/* Label di kiri */}
                    <Flex gap="16px" align="center" w={'50%'} justify="flex-start">
                      <Text
                        fontSize="sm"
                        color="#14142B"
                        fontWeight="400"
                        minW={'105px'}
                        textAlign="left"
                      >
                        Harga Dasar
                      </Text>
                      <XForm
                        w={'150px'}
                        gap={'0px'}
                        forms={[
                          {
                            key: 'base_system_fee_type',
                            type: 'dropdown',
                            value: inputs.base_system_fee_type,
                            isClearable: false,
                            options: [
                              { label: 'AMOUNT', value: 'AMOUNT' },
                              { label: 'PERCENT', value: 'PERCENT' },
                            ],
                            onChange(base_system_fee_type: FeeType) {
                              onInputChange('base_system_fee', 0);
                              onInputChange('base_system_fee_type', base_system_fee_type);
                              onInputChange('base_fee', 0);
                              onInputChange('base_fee_type', base_system_fee_type);
                            },
                          },
                        ]}
                      />
                    </Flex>

                    <Flex gap="16px" w={'50%'} justify="flex-start">
                      {/* IDR Input menggunakan XForm */}
                      <Flex direction="column" w={'50%'} gap="4px">
                        <Text
                          fontSize="12px"
                          color="gray.400"
                          fontWeight="normal"
                          textAlign="left"
                          w={'100%'}
                        >
                          Fee System
                        </Text>
                        <XForm
                          gap={'0px'}
                          forms={[
                            {
                              key: 'base_system_fee',
                              placeholder:
                                inputs.base_system_fee_type == 'AMOUNT'
                                  ? 'Type amount ...'
                                  : 'Type percentage ...',
                              type: 'number',
                              value: dynamicFormatValue(
                                inputs.base_system_fee,
                                inputs.base_system_fee_type
                              ),
                              onChange: (value) => {
                                if (inputs.base_system_fee_type == 'AMOUNT') {
                                  onInputChange('base_system_fee', value);
                                } else {
                                  const numValue = parseFloat(value.replace(/,/g, ''));
                                  if (numValue > 100) {
                                    alert('Maximal is 100%');
                                    onInputChange('base_system_fee', 100);
                                    return;
                                  }

                                  // @ts-ignore
                                  onInputChange('base_system_fee', value);
                                }
                              },
                              prefixLabel: inputs.base_system_fee_type == 'AMOUNT' ? 'IDR' : '%',
                              showDivider: true,
                            },
                          ]}
                        />
                      </Flex>
                      {/* <Box flex="0.5"></Box> */}
                      <Flex direction="column" w={'50%'} gap="4px">
                        <Text
                          fontSize="12px"
                          color="gray.400"
                          fontWeight="normal"
                          textAlign="left"
                          w={'100%'}
                        >
                          Base Fee
                        </Text>
                        <XForm
                          gap={'0px'}
                          forms={[
                            {
                              key: 'base_fee',
                              placeholder:
                                inputs.base_fee_type == 'AMOUNT'
                                  ? 'Type amount ...'
                                  : 'Type percentage ...',
                              type: 'number',
                              value: dynamicFormatValue(inputs.base_fee, inputs.base_fee_type),
                              onChange: (value) => {
                                if (inputs.base_fee_type == 'AMOUNT') {
                                  onInputChange('base_fee', value);
                                } else {
                                  const numValue = parseFloat(value.replace(/,/g, ''));
                                  if (numValue > 100) {
                                    alert('Maximal is 100%');
                                    onInputChange('base_fee', 100);
                                    return;
                                  }

                                  // @ts-ignore
                                  onInputChange('base_fee', value);
                                }
                              },
                              prefixLabel: inputs.base_fee_type == 'AMOUNT' ? 'IDR' : '%',
                              showDivider: true,
                            },
                          ]}
                        />
                      </Flex>
                      {/* <Box flex="0.5" bg={'none'}>
                </Box> */}
                    </Flex>
                  </Flex>
                </Flex>

                {/* row 3 */}
                <Flex direction={'row'} px={'16px'} align={'center'} justify={'space-between'}>
                  <Text
                    fontSize="sm"
                    minW={'105px'}
                    color="#252525"
                    fontWeight="400"
                    textAlign="left"
                  >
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
                              inputs.aggregator_fee != 0 ? formatNumber(inputs.aggregator_fee) : 0,
                            type: 'number',
                            onChange: (value) => onInputChange('aggregator_fee', value),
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
                          // Ganti value aggregator_additional_fee menggunakan ParseFloat
                          {
                            key: 'aggregator_additional_fee',
                            placeholder: 'Type percentage ...',
                            type: 'number',
                            value: inputs.aggregator_additional_fee
                              ? ParseFloat(String(inputs.aggregator_additional_fee)) // ✅ Gunakan ParseFloat seperti base_fee
                              : '0', // ✅ Return string, bukan number
                            onChange: (value: string) => {
                              const numValue = parseFloat(value.replace(/,/g, ''));
                              if (numValue > 100) {
                                toast({
                                  title: 'Input Error',
                                  description: 'The maximum allowed value is 100%.',
                                  status: 'error',
                                  duration: 4000,
                                  isClosable: true,
                                  position: 'top',
                                });
                                onInputChange('aggregator_additional_fee', 100);
                                return;
                              }
                              // ✅ Store original value untuk preserve decimal input
                              onInputChange('aggregator_additional_fee', value);
                            },
                            prefixLabel: '%',
                            showDivider: true,
                          },
                        ]}
                      />
                    </Box>
                  </Flex>
                </Flex>

                <Flex direction={'column'} gap={'12px'}>
                  <Text color={'#7E8587'} fontWeight={'500'} fontSize={'15px'}>
                    Sharing Fee
                  </Text>
                </Flex>
                <Flex direction={'row'} gap={'12px'}>
                  <Flex direction={'row'} gap={'12px'} w={'100%'}>
                    <XForm
                      gap={'8px'}
                      forms={[
                        {
                          label: 'Third party Fixed',
                          key: 'tpa_idr',
                          placeholder: `Type percentage ...`,
                          isRequired: true,
                          type: 'number',
                          value: inputs.third_party_fee ? ParseFloat(String(inputs.third_party_fee)) : 0,
                          onChange: (value : string) => {
                            const numValue = parseFloat(value.replace(/,/g, ''));
                            if (numValue > 100) {
                              toast({
                                title: 'Input Error',
                                description: 'The maximum allowed value is 100%.',
                                status: 'error',
                                duration: 4000,
                                isClosable: true,
                                position: 'top',
                              });
                              onInputChange('third_party_fee', 100);
                              return;
                            }
                            onInputChange('third_party_fee', value);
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
                          label: 'Onepay Fixed',
                          key: 'of_idr',
                          placeholder: `Type percentage ...`,
                          isRequired: true,
                          type: 'number',
                          value: inputs.company_fee ? ParseFloat(String(inputs.company_fee)) : 0,
                          onChange: (value: string) => {
                            const numValue = parseFloat(value.replace(/,/g, ''));
                            if (numValue > 100) {
                              toast({
                                title: 'Input Error',
                                description: 'The maximum allowed value is 100%.',
                                status: 'error',
                                duration: 4000,
                                isClosable: true,
                                position: 'top',
                              });
                              onInputChange('company_fee', 100);
                              return;
                            }
                            onInputChange('company_fee', value)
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
                          label: 'Team Fixed',
                          key: 'tf_idr',
                          placeholder: `Type percentage ...`,
                          isRequired: true,
                          type: 'number',
                          value: inputs.team_fee ? ParseFloat(String(inputs.team_fee)) : 0,
                          onChange: (value: string) => {
                            const numValue = parseFloat(value.replace(/,/g, ''));
                            if (numValue > 100) {
                              toast({
                                title: 'Input Error',
                                description: 'The maximum allowed value is 100%.',
                                status: 'error',
                                duration: 4000,
                                isClosable: true,
                                position: 'top',
                              });
                              onInputChange('team_fee', 100);
                              return;
                            }
                            onInputChange('team_fee', value); 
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
                          label: 'Partner Fixed',
                          key: 'pf_idr',
                          placeholder: `Type percentage ...`,
                          isRequired: true,
                          type: 'number',
                          value: inputs.partner_fee ? ParseFloat(String(inputs.partner_fee)) : 0,
                          onChange: (value: string) => {
                            const numValue = parseFloat(value.replace(/,/g, ''));
                            if (numValue > 100) {
                              toast({
                                title: 'Input Error',
                                description: 'The maximum allowed value is 100%.',
                                status: 'error',
                                duration: 4000,
                                isClosable: true,
                                position: 'top',
                              });
                              onInputChange('partner_fee', 100);
                              return;
                            }
                            onInputChange('partner_fee', value);
                          },
                          showDivider: true,
                          prefixLabel: '%',
                        },
                      ]}
                    />
                  </Flex>
                </Flex>
                <Flex direction={'row'} gap={'12px'} w={'100%'}>
                  <XForm
                    gap={'8px'}
                    forms={[
                      {
                        label: 'Third party additional',
                        key: 'tpa_%',
                        placeholder: `Type amount ...`,
                        isRequired: true,
                        type: 'number',
                        value: inputs.third_party_additional_fee ? ParseFloat(String(inputs.third_party_additional_fee)) : 0,
                        onChange: (value: string) => {
                          const numValue = parseFloat(value.replace(/,/g, ''));
                          if (numValue > 100) {
                            toast({
                              title: 'Input Error',
                              description: 'The maximum allowed value is 100%.',
                              status: 'error',
                              duration: 4000,
                              isClosable: true,
                              position: 'top',
                            });
                            onInputChange('third_party_additional_fee', 100);
                            return;
                          }
                          onInputChange('third_party_additional_fee', value);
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
                        label: 'One Pay additional',
                        key: 'oa_%',
                        placeholder: `Type amount ...`,
                        isRequired: true,
                        type: 'number',
                        value: inputs.company_additional_fee ? ParseFloat(String(inputs.company_additional_fee)) : 0,
                        onChange: (value: string) => {
                          const numValue = parseFloat(value.replace(/,/g, ''));
                          if (numValue > 100) {
                            toast({
                              title: 'Input Error',
                              description: 'The maximum allowed value is 100%.',
                              status: 'error',
                              duration: 4000,
                              isClosable: true,
                              position: 'top',
                            });
                            onInputChange('company_additional_fee', 100);
                            return;
                          }
                          onInputChange('company_additional_fee', value);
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
                        label: 'Team additional',
                        key: 'ta_%',
                        placeholder: `Type amount ...`,
                        isRequired: true,
                        type: 'number',
                        value: inputs.team_additional_fee ? ParseFloat(String(inputs.team_additional_fee)) : 0,
                        onChange: (value: string) => {
                          const numValue = parseFloat(value.replace(/,/g, ''));
                          if (numValue > 100) {
                            toast({
                              title: 'Input Error',
                              description: 'The maximum allowed value is 100%.',
                              status: 'error',
                              duration: 4000,
                              isClosable: true,
                              position: 'top',
                            });
                            onInputChange('team_additional_fee', 100);
                            return;
                          }
                          onInputChange('team_additional_fee', value);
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
                        label: 'Partner additional',
                        key: 'pa_%',
                        placeholder: `Type amount ...`,
                        isRequired: true,
                        type: 'number',
                        value: inputs.partner_additional_fee ? ParseFloat(String(inputs.partner_additional_fee)) : 0,
                        onChange: (value: string) => {
                          const numValue = parseFloat(value.replace(/,/g, ''));
                          if (numValue > 100) {
                            toast({
                              title: 'Input Error',
                              description: 'The maximum allowed value is 100%.',
                              status: 'error',
                              duration: 4000,
                              isClosable: true,
                              position: 'top',
                            });
                            onInputChange('partner_additional_fee', 100);
                            return;
                          }
                          onInputChange('partner_additional_fee', value);
                        },
                        showDivider: true,
                        prefixLabel: '%',
                      },
                    ]}
                  />
                </Flex>
              </Flex>
            </Flex>
          </ShadowContainer>
          <ShadowContainer p={0} w={'30%'}>
            <SelectChannel
              data={inputs}
              selectedPg={selectedPg}
              merchantId={id as string}
              type={params.get('type')}
              loading={false}
            />
          </ShadowContainer>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
