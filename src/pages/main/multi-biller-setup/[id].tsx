import { AButton } from '@/components/button/AButton';
import { OptionData } from '@/components/form/interface';
import { XForm } from '@/components/form/XForm';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { defaultErrorToastProps } from "@/util";
import { Flex, Image, Link, Text, useToast } from '@chakra-ui/react';
import axios from 'axios';
import { AssignPaymentMethod } from 'data-design/src/entity/AssignPaymentMethod.entity';
import { FeeType } from 'data-design/src/entity/fee-type.enum';
import { ChannelStatus, GroupChannel, MasterChannel } from 'data-design/src/entity/MasterChannel.entity';
import { MasterPG, PGStatus } from 'data-design/src/entity/MasterPG.entity';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../cookies.util';
export const getServerSideProps = generateGetServerSideProps('Detail Multi Biller');

export namespace AdminCreateDTO {
  export interface AdminCreateRequestData {
    name: string
  }
}

export namespace BillerCreateDTO {
  export interface BillerCreateRequestData {
    master_channel_id: any
    master_pg_id: any
    status: any
    type: any
    fee: any
    additional_fee: any
    base_system_fee: any
    base_system_fee_type: any
    base_fee: any
    base_fee_type: any
  }
}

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

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;

  const [biller_request, setBillerRequest] = useState<BillerCreateDTO.BillerCreateRequestData>({
    master_channel_id: '',
    master_pg_id: '',
    status: 'ACTIVE',
    type: '',
    fee: 0,
    additional_fee: 0,
    base_system_fee: 0,
    base_system_fee_type: 'AMOUNT',
    base_fee: 0,
    base_fee_type: 'AMOUNT'
  });

  const [masterChannel, setMasterChannel] = useState<MasterChannel[]>([])
  const [masterChannelDetail, setMasterChannelDetail] = useState<MasterChannel>()

  const [masterPG, setMasterPG] = useState<MasterPG[]>([])
  const [masterPGDetail, setMasterPGDetail] = useState<MasterPG>()
  const [masterPGDetailCredential, setMasterPGDetailCredential] = useState<any[]>([])

  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const toast = useToast();

  const [optionsDataPaymentGateway, setOptionsDataPaymentGateway] = useState<OptionData[]>([]);
  const [optionsDataChannel, setOptionsDataChannel] = useState<OptionData[]>([]);

  async function init() {
    setLoading(true);
    let response: AssignPaymentMethod
    try {
      response = (await axios.get(`/assign-payment-method/${id}`)).data;
      setBillerRequest({
        ...biller_request,
        master_channel_id: response.channel.id,
        master_pg_id: response.pg.id,
        status: response.status,
        type: response.type,
        fee: response.fee > 0 ? response.fee : 0,
        additional_fee: response.aditional_fee > 0 ? response.aditional_fee : 0,
        base_system_fee: response.base_system_fee > 0 ? response.base_system_fee : 0,
        base_system_fee_type: response.base_system_fee_type,
        base_fee: response.base_fee > 0 ? response.base_fee : 0,
        base_fee_type: response.base_fee_type
      });
      getListBillerChannel(response.channel.id);
      getListBillerPG(response.pg.id);
    } catch (err: any) {
      console.log(err);
    } finally {
      setLoading(false);
      console.log('finally');
    }
  }

  async function submitData() {
    setLoading(true);
    if (!biller_request.master_channel_id || !biller_request.master_pg_id) {
      toast({
        description: "Master Channel and Master PG must be selected",
        ...defaultErrorToastProps,
      });
      setLoading(false);
      return
    }

    if (masterChannelDetail?.status == ChannelStatus.INACTIVE || masterPGDetail?.status == PGStatus.INACTIVE ) {
      toast({
        description: "Status Master Channel and Master PG must be active",
        ...defaultErrorToastProps,
      });
      setLoading(false);
      return
    }

    try {
      await axios.put(`/assign-payment-method/${id}`, biller_request);
      window.location.href = '/main/multi-biller-setup';
    } catch (err: any) {
      if (Object.keys(errors).length === 0) {
        // No empty fields, handle other errors (if any) here
        toast({
          description: err.response.data.toString(),
          ...defaultErrorToastProps
        });
      }
    } finally {
      setLoading(false);
    }
  }

  const handleInputChange = (key: string, value: any) => {
    setBillerRequest(prevState => ({
      ...prevState,
      [key]: value
    }));
  };

  function dynamicFormatValue(amount: number | string, type: string) {
    if (type == 'AMOUNT') {
      return typeof String(amount) === 'string' ? Number(String(amount).replace(/,/g, '')).toLocaleString() : Number(String(amount).toLocaleString())
    } else {
      return ParseFloat(String(amount))
    }
  }

  async function getListBillerChannel(param_id: number) {
    try {
      const response = await axios.get('/assign-payment-method-channel', {
        params: {
          limit: 1000,
          offset: 0,
        },
      });

      const dataMasterChannel = response.data.data
      setMasterChannel(response.data.data)
      const list: any = response.data;
      setOptionsDataChannel(
        Array.from(
          new Set(
            list.data.map((channel: MasterChannel) => ({
              label: channel.status === ChannelStatus.INACTIVE ? `${channel.name} - ${channel.group.replace(/_/g, ' ')} (${channel.status})` : `${channel.name} - ${channel.group.replace(/_/g, ' ')}`,
              value: channel.id,
              is_disable: channel.status === ChannelStatus.INACTIVE ? true : false
            })),
          ),
        ),
      );
      getMasterChannelDetail(dataMasterChannel, param_id)
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    }
  }

  async function getListBillerPG(param_id: number) {
    try {
      const response = await axios.get('/assign-payment-method-pg', {
        params: {
          limit: 1000,
          offset: 0,
        },
      });
      const dataMasterPG = response.data.data
      setMasterPG(dataMasterPG)
      const list: any = response.data;
      setOptionsDataPaymentGateway(
        Array.from(
          new Set(
            list.data.map((pg: MasterPG) => ({
              label: pg.status === PGStatus.INACTIVE ? `${pg.name} (${pg.status})` : pg.name,
              value: pg.id,
              is_disable: pg.status === PGStatus.INACTIVE ? true : false
            })),
          ),
        ),
      );

      getMasterPGDetail(dataMasterPG, param_id)
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    }
  }

  function getMasterChannelDetail(list_channel: MasterChannel[], param_id: number) {
    const selectedData = list_channel?.find((data: any) => data.id === param_id);
    setMasterChannelDetail(selectedData)
  }

  function getMasterPGDetail(list_pg: MasterPG[], param_id: number) {
    const selectedData = list_pg?.find((data: any) => data.id === param_id);
    setMasterPGDetail(selectedData)

    const dataString = selectedData?.credential_pg
    if (dataString) {
      const parsedData = JSON.parse(dataString);
      const detail_data = [];
      for (const label in parsedData) {
        if (parsedData.hasOwnProperty(label)) {
          const value = parsedData[label];
          detail_data.push({ label: label, value: value });
        }
      }
      setMasterPGDetailCredential(detail_data)
    }
  }

  useEffect(() => {
    init();
  }, []);

  useEffect(() => {
    const selectedData = masterChannel?.find((data: any) => data.id === biller_request.master_channel_id);
    if (selectedData) {
      let type
      switch (selectedData?.group) {
        case GroupChannel.WITHDRAW:
          type = GroupChannel.WITHDRAW;
          break;
          
        case GroupChannel.TOP_UP:
          type = GroupChannel.TOP_UP;
          break;

        case GroupChannel.TRANSFER:
          type = GroupChannel.TRANSFER;
          break;

        default:
          type = 'TRANSACTION';
          break;
      }
      setBillerRequest({
        ...biller_request,
        type
      });
      setMasterChannelDetail(selectedData)
    }
  }, [biller_request.master_channel_id])

  useEffect(() => {
    const selectedData = masterPG?.find((data: any) => data.id === biller_request.master_pg_id);
    setMasterPGDetail(selectedData)

    const dataString = selectedData?.credential_pg
    if (dataString) {
      const parsedData = JSON.parse(dataString);
      const detail_data = [];
      for (const label in parsedData) {
        if (parsedData.hasOwnProperty(label)) {
          const value = parsedData[label];
          detail_data.push({ label: label, value: value });
        }
      }
      setMasterPGDetailCredential(detail_data)
    }
  }, [biller_request.master_pg_id])

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex
        direction={'column'}
        gap={'12px'}>
        <Flex
          align={'center'}
          gap={'12px'}>
          <Link onClick={() => window.history.back()}>
            <Image
              src={'/icons/icon-arrow-down-2.svg'}
              w={'40px'}
              h={'40px'}
              p={'8px'}
              transform={'rotate(90deg)'} />
          </Link>
          <Text
            fontSize={'1.9em'}
            fontWeight={900}>
            Setup Biller
          </Text>
        </Flex>
        <Flex
          direction={'column'}
          bg={'#FFF'}
          p={'24px 24px'}
          gap={'20px'}
          borderRadius={12}>
          {
            (biller_request.master_channel_id && biller_request.master_pg_id) && (
              <XForm gap={'8px'} forms={[
                {
                  label: '',
                  key: 'status',
                  placeholder: 'Binding Status',
                  type: 'switch',
                  id: 'status',
                  labelSwith: 'channel',
                  value: biller_request.status,
                  onChange(status: any) {
                    setBillerRequest({
                      ...biller_request,
                      status
                    });
                  },
                },
              ]} />
            )
          }
          <Flex direction={'row'} align={'end'}>
            <XForm gap={'8px'} forms={[
              {
                label: 'Master Channel',
                key: 'payment_gateway',
                placeholder: 'Select master channel',
                type: 'dropdown',
                isRequired: true,
                isClearable: false,
                options: optionsDataChannel,
                value: biller_request.master_channel_id,
                disabled: true
              },
            ]} />
            <Image
              src={'/icons/arrange-circle-2.svg'}
              mx={'8px'}
            />

            <XForm gap={'8px'} forms={[
              {
                label: 'Master PG',
                key: 'payment_gateway',
                placeholder: 'Select master PG',
                type: 'dropdown',
                isRequired: true,
                isClearable: false,
                options: optionsDataPaymentGateway,
                value: biller_request.master_pg_id,
                disabled: true
              },
            ]} />
          </Flex>
          {
            (biller_request.master_channel_id && biller_request.master_pg_id) && (
              <Flex direction={'column'} gap={'20px'}>
                <XForm gap={'8px'} forms={[
                  {
                    label: 'Type',
                    key: 'type',
                    placeholder: 'Type biller',
                    type: 'text',
                    isRequired: true,
                    error: errors['type'],
                    value: biller_request.type.replace(/_/g, ' '),
                    disabled: true
                  },
                ]} />
                <XForm gap={'8px'} forms={[
                  {
                    label: 'Fee (IDR)',
                    key: 'fee',
                    placeholder: 'Fee',
                    type: 'text',
                    isRequired: true,
                    error: errors['fee'],
                    value: typeof biller_request?.fee === 'string'
                      ? Number(biller_request.fee.replace(/,/g, '')).toLocaleString()
                      : biller_request?.fee?.toLocaleString(),
                    onChange(fee: string) {
                      const parsedFee = parseFloat(fee.replace(/,/g, ''));
                      setBillerRequest({
                        ...biller_request,
                        fee: isNaN(parsedFee) ? 0 : Number(parsedFee)
                      });
                    },
                  },
                ]} />
                <XForm gap={'8px'} forms={[
                  {
                    label: 'Additional Fee (%)',
                    key: 'additional_fee',
                    placeholder: 'Additional Fee',
                    type: 'text',
                    error: errors['additional_fee'],
                    isRequired: true,
                    value: biller_request.additional_fee ? ParseFloat(String(biller_request.additional_fee)) : '0',
                    onChange(additional_fee: string) {
                      if (additional_fee === '') {
                        setBillerRequest({
                          ...biller_request,
                          additional_fee: 0
                        });
                        return;
                      }

                      if (Number(additional_fee) > 100) {
                        alert("Maximal is 100%");
                        setBillerRequest({
                          ...biller_request,
                          additional_fee: 0
                        });
                        return;
                      }

                      setBillerRequest({
                        ...biller_request,
                        additional_fee: isNaN(Number(additional_fee)) ? 0 : additional_fee
                      });
                    },
                  },
                ]} />
                <Flex direction={'row'} gap={'12px'}>
                  <Flex w={'50%'} direction={'row'} align={'end'} gap={'12px'}>
                    <XForm w={'70%'} gap={'8px'} forms={[
                      {
                        label: 'Base System Fee',
                        key: 'base_system_fee',
                        placeholder: biller_request.base_system_fee_type == 'AMOUNT' ? 'Type amount ...' : 'Type percentage ...',
                        type: 'number',
                        isRequired: true,
                        value: dynamicFormatValue(biller_request.base_system_fee, biller_request.base_system_fee_type),
                        onChange: (value) => {
                          if (biller_request.base_system_fee_type == 'AMOUNT') {
                            handleInputChange('base_system_fee', value)
                          } else {
                            const numValue = parseFloat(value.replace(/,/g, ''));
                            if (numValue > 100) {
                              alert("Maximal is 100%");
                              handleInputChange('base_system_fee', 100)
                              return;
                            }

                            // @ts-ignore
                            handleInputChange('base_system_fee', value)
                          }
                        }
                      },
                    ]} />
                    <XForm w={'30%'} gap={'8px'} forms={[
                      {
                        key: 'base_system_fee_type',
                        type: 'dropdown',
                        value: biller_request.base_system_fee_type,
                        isClearable: false,
                        options: [
                          { label: 'AMOUNT', value: 'AMOUNT' },
                          { label: 'PERCENT', value: 'PERCENT' },
                        ],
                        onChange(base_system_fee_type: FeeType) {
                          handleInputChange('base_system_fee', 0)
                          handleInputChange('base_system_fee_type', base_system_fee_type)
                        }
                      },
                    ]} />
                  </Flex>
                  <Flex w={'50%'} direction={'row'} align={'end'} gap={'12px'}>
                    <XForm w={'70%'} gap={'8px'} forms={[
                      {
                        label: 'Base Fee',
                        key: 'base_fee',
                        placeholder: biller_request.base_fee_type == 'AMOUNT' ? 'Type amount ...' : 'Type percentage ...',
                        type: 'number',
                        isRequired: true,
                        value: dynamicFormatValue(biller_request.base_fee, biller_request.base_fee_type),
                        onChange: (value) => {
                          if (biller_request.base_fee_type == 'AMOUNT') {
                            handleInputChange('base_fee', value)
                          } else {
                            const numValue = parseFloat(value.replace(/,/g, ''));
                            if (value > 100) {
                              alert("Maximal is 100%");
                              handleInputChange('base_fee', 100)
                              return;
                            }

                            // @ts-ignore
                            handleInputChange('base_fee', value)
                          }
                        }
                      },
                    ]} />
                    <XForm w={'30%'} gap={'8px'} forms={[
                      {
                        key: 'base_fee_type',
                        type: 'dropdown',
                        value: biller_request.base_fee_type,
                        isClearable: false,
                        options: [
                          { label: 'AMOUNT', value: 'AMOUNT' },
                          { label: 'PERCENT', value: 'PERCENT' },
                        ],
                        onChange(base_fee_type: FeeType) {
                          handleInputChange('base_fee', 0)
                          handleInputChange('base_fee_type', base_fee_type)
                        }
                      },
                    ]} />
                  </Flex>
                </Flex>
              </Flex>
            )
          }
          <Flex mt={'8px'}>
            <AButton
              isLoading={loading}
              onClick={submitData}>
              Simpan
            </AButton>
          </Flex>
        </Flex>

        {
          (biller_request.master_channel_id && biller_request.master_pg_id) && (
            <Flex
              direction={'column'}
              bg={'#FFF'}
              p={'24px 24px'}
              gap={'20px'}
              mt={'20px'}
              borderRadius={12}>

              {/* Detail Master Channel */}
              <Text color={'#7A7575'} fontWeight={600} fontSize={'17px'}>
                Detail Master Channel
              </Text>
              <XForm gap={'8px'} forms={[
                {
                  label: 'Channel Name',
                  key: 'channel_name',
                  type: 'text',
                  isRequired: true,
                  disabled: true,
                  value: masterChannelDetail?.name,
                },
              ]} />
              <XForm gap={'8px'} forms={[
                {
                  label: 'Group',
                  key: 'group',
                  type: 'text',
                  isRequired: true,
                  disabled: true,
                  value: masterChannelDetail?.group.replace(/_/g, ' '),
                },
              ]} />
              <XForm gap={'8px'} forms={[
                {
                  label: 'Channel Code',
                  key: 'channel_code',
                  type: 'text',
                  isRequired: true,
                  disabled: true,
                  value: masterChannelDetail?.channel_code,
                },
              ]} />
              <XForm gap={'8px'} forms={[
                {
                  label: 'Photo File Name',
                  key: 'photo_file_name',
                  type: 'text',
                  isRequired: true,
                  disabled: true,
                  value: masterChannelDetail?.photo_file_name,
                },
              ]} />

              {/* Detail Master PG */}
              <Text color={'#7A7575'} fontWeight={600} fontSize={'17px'} mt={'40px'}>
                Detail Master PG
              </Text>
              <XForm gap={'8px'} forms={[
                {
                  label: 'PG Name',
                  key: 'pg_name',
                  type: 'text',
                  isRequired: true,
                  disabled: true,
                  value: masterPGDetail?.name,
                },
              ]} />
              <XForm gap={'8px'} forms={[
                {
                  label: 'Hostname',
                  key: 'hostname',
                  type: 'text',
                  isRequired: true,
                  disabled: true,
                  value: masterPGDetail?.hostname,
                },
              ]} />
              <XForm gap={'8px'} forms={[
                {
                  label: 'PG Code',
                  key: 'pg_code',
                  type: 'text',
                  isRequired: true,
                  disabled: true,
                  value: masterPGDetail?.pg_code,
                },
              ]} />
              <XTable
                loading={loading}
                data={{
                  header: [
                    {
                      label: 'Label',
                      key: 'label'
                    }, {
                      label: 'Value',
                      key: 'value',
                    }
                  ],
                  data: masterPGDetailCredential,
                }}
              />
            </Flex>
          )
        }
      </Flex>
    </TemplateAuth>
  );
}
