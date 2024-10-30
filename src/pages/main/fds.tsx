import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { TemplateAuth } from '@/template-auth';
import {
  Box,
  Flex,
  Text,
  Image,
  Checkbox,
  useDisclosure,
  Portal,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
} from '@chakra-ui/react';
import axios from 'axios';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../cookies.util';
import { PageStep } from '@/components/page-step/PageStep';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TabGeneral } from '@/components/tab-general/TabGeneral';
import { RolePermission } from 'data-design/src/entity/RolePermission.entity';
import { IPagination, currencyFormatter } from '@/util';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import { Pagination } from '@/components/pagination/Pagination';
import { useRouter } from 'next/router';
import NotFoundPage from '../400';
import { Admin } from 'data-design/src/entity/Admin.entity';
import moment from 'moment';
import {
  Stepper,
  Step,
  StepIndicator,
  StepStatus,
  StepIcon,
  StepNumber,
  StepTitle,
  StepDescription,
  StepSeparator,
} from '@chakra-ui/stepper';
import { Permission } from 'data-design/src/entity/Permission.entity';
export const getServerSideProps = generateGetServerSideProps('Daftar FDS');

export namespace FdsDTO {
  export interface fdsData {
    merchant: Merchant | undefined;
    maker_date: Date | undefined;
    maker: Admin | undefined;
    manager_date: Date | undefined;
    manager: Admin | undefined;
    manager_approve: boolean | undefined;
    legal_date: Date | undefined;
    legal: Admin | undefined;
    legal_approve: boolean | undefined;
    director_date: Date | undefined;
    director: Admin | undefined;
    director_approve: boolean | undefined;
    default_rules: boolean | undefined;
    merchant_frequency_increase_rate: number | undefined;
    merchant_volume_daily: string | undefined;
    merchant_volume_increase_rate: number | undefined;
    merchant_volume_monthly: string | undefined;
    customer_frequency_hourly: number | undefined;
    customer_frequency_increase_rate: number | undefined;
    customer_valume_daily: string | undefined;
    customer_volume_increase_rate: number | undefined;
    customer_velocity: number | undefined;
    customer_location_whitelist: string | undefined;
  }

  export interface fdsDefaultData {
    merchant_frequency_increase_rate: number | undefined;
    merchant_volume_daily: string | undefined;
    merchant_volume_increase_rate: number | undefined;
    merchant_volume_monthly: string | undefined;
    customer_frequency_hourly: number | undefined;
    customer_frequency_increase_rate: number | undefined;
    customer_valume_daily: string | undefined;
    customer_volume_increase_rate: number | undefined;
    customer_velocity: number | undefined;
    customer_location_whitelist: string | undefined;
  }
}

enum FDSTabType {
  DEFAULT_SETTING = 'DEFAULT_SETTING',
  SETTING_PER_MERCHANT = 'SETTING_PER_MERCHANT',
}

const BASIC_TABS = [
  {
    label: 'Default Setting',
    key: FDSTabType.DEFAULT_SETTING,
  },
  {
    label: 'Setting per Merchant',
    key: FDSTabType.SETTING_PER_MERCHANT,
  },
];

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  let { tab } = router.query;
  if (tab) {
    if (!Object.keys(FDSTabType).includes(tab as unknown as FDSTabType)) {
      return NotFoundPage();
    }
  }

  const [active_tab, setActiveTab] = useState<FDSTabType>(
    tab
      ? Array.isArray(tab)
        ? (tab[0] as FDSTabType)
        : (tab as FDSTabType)
      : FDSTabType.DEFAULT_SETTING,
  );

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'FDS Control',
            },
          ]}
        />
        <Text fontSize={'1.9em'} fontWeight={900} color={'white'}>
          FDS Control
        </Text>
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <TabGeneral
              active={active_tab}
              onChange={setActiveTab}
              tabs={BASIC_TABS}
            />
            {active_tab === FDSTabType.DEFAULT_SETTING && (
              <TabDefaultSetting admin={props.admin} cookie={''} />
            )}
            {active_tab === FDSTabType.SETTING_PER_MERCHANT && (
              <TabMerchantSetting admin={props.admin} cookie={''} />
            )}

            <br />
          </Flex>
        </ShadowContainer>
      </Flex>
    </TemplateAuth>
  );
}

function TabDefaultSetting(props: WithAdminPageProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const hasAccess: boolean = props.admin.role.list_role_permission
    .map((rp: RolePermission) => rp.permission.label)
    .includes('admin');
    const hasAccessDirector: boolean = props.admin.role.list_role_permission
    .map((rp: RolePermission) => rp.permission.label)
    .includes('fds-approval-director');
  const [data, setData] = useState<FdsDTO.fdsDefaultData>({
    merchant_frequency_increase_rate: undefined,
    merchant_volume_daily: undefined,
    merchant_volume_increase_rate: undefined,
    merchant_volume_monthly: undefined,
    customer_frequency_hourly: undefined,
    customer_frequency_increase_rate: undefined,
    customer_valume_daily: undefined,
    customer_volume_increase_rate: undefined,
    customer_velocity: undefined,
    customer_location_whitelist: 'INDONESIA',
  });

  async function init() {
    setLoading(true);
    try {
      setData((await axios.get('/fds')).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function updateFDS() {
    setLoading(true);
    try {
      await axios.put('/fds', data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 1000);
    }
  }

  useEffect(() => {
    init();
  }, []);

  return (
    <Flex direction={'column'} gap={'24px'} px={'24px'} py={'16px'}>
      <Box
        bg={'#E5F0FF'}
        px={'24px'}
        py={'16px'}
        border={'0.5px solid #0063F7'}
        borderRadius={'8px'}
        color={'#0063F7'}
      >
        <Flex gap={'16px'} alignItems={'center'}>
          <Image src="/icons/information.svg" />
          <Text
            fontFamily={'Manrope'}
            fontStyle={'normal'}
            fontWeight={'400'}
            fontSize={'16px'}
            lineHeight={'20px'}
          >
            Cut off time on 01:00 WIB
          </Text>
        </Flex>
      </Box>
      <Flex direction={{ base: 'column', md: 'row' }} gap={'24px'}>
        <Flex direction={'column'} flex={1}>
          <Text
            fontFamily={'Manrope'}
            fontStyle={'normal'}
            fontWeight={'800'}
            fontSize={'24px'}
            lineHeight={'28px'}
            mb={'16px'}
          >
            Merchant
          </Text>
          <XForm
            gap={'24px'}
            w="80%"
            forms={[
              {
                label: 'Frequency Transaction Increase Rate in last day',
                tooltip:
                  'Frekuensi penerimaan transaksi pembayaran Merchant meningkat secara signifikan dalam satu hari terakhir.',
                key: 'merchant_frequency_increase_rate_default',
                disabled: !hasAccessDirector,
                currency: false,
                noStepper: true,
                addEndNotation: '%',
                placeholder: 'Frequency Transaction Increase Rate in last day',
                type: 'number',
                min: 0,
                value: data.merchant_frequency_increase_rate,
                onChange(merchant_frequency_increase_rate: number) {
                  setData({
                    ...data,
                    merchant_frequency_increase_rate,
                  });
                },
              },
              {
                label: 'Max Transaction Daily',
                tooltip:
                  'Merchant menerima transaksi pembayaran dengan akumulasi nominal transaksi yang tinggi dalam satu hari.',
                key: 'merchant_volume_daily_default',
                disabled: !hasAccessDirector,
                placeholder: 'Max Transaction Daily',
                type: 'text',
                value:
                  data.merchant_volume_daily !== undefined
                    ? currencyFormatter.format(
                        Number(data.merchant_volume_daily),
                      )
                    : undefined,
                onChange(merchant_volume_daily: string) {
                  const value = merchant_volume_daily.replace(
                    /[^0-9]/g,
                    '',
                  ); // Remove any non-numeric characters from the input
                  setData({
                    ...data,
                    merchant_volume_daily: value ? value : undefined,
                  });
                },
              },
              {
                label: 'Transaction Increase Rate in last day (Volume)',
                tooltip:
                  'Nominal penerimaan transksi pembayaran merchant meningkat secara signifikan dari total akumulasi satu hari terakhir.',
                key: 'merchant_volume_increase_rate_default',
                placeholder: 'Transaction Increase Rate in last day (Volume)',
                disabled: !hasAccessDirector,
                type: 'number',
                noStepper: true,
                addEndNotation: '%',
                min: 1,
                value: data.merchant_volume_increase_rate,
                onChange(merchant_volume_increase_rate: number) {
                  setData({
                    ...data,
                    merchant_volume_increase_rate,
                  });
                },
              },
              {
                label: 'Monthly Volume Limit',
                tooltip:
                  'Merchant menerima transaksi pembayaran dengan akumulasi nominal transaksi yang tinggi dalam satu bulan.',
                key: 'merchant_volume_monthly_default',
                placeholder: 'Monthly Volume Limit',
                disabled: !hasAccessDirector,
                type: 'text',
                value:
                  data.merchant_volume_monthly !== undefined
                    ? currencyFormatter.format(
                        Number(data.merchant_volume_monthly),
                      )
                    : undefined,
                onChange(merchant_volume_monthly: string) {
                  const value = merchant_volume_monthly.replace(
                    /[^0-9]/g,
                    '',
                  ); // Remove any non-numeric characters from the input
                  setData({
                    ...data,
                    merchant_volume_monthly: value ? value : undefined,
                  });
                },
              },
            ]}
          />
        </Flex>
        <Flex direction={'column'} flex={1}>
          <Text
            fontFamily={'Manrope'}
            fontStyle={'normal'}
            fontWeight={'800'}
            fontSize={'24px'}
            lineHeight={'28px'}
            mb={'16px'}
          >
            Konsumen
          </Text>
          <XForm
            gap={'24px'}
            w="80%"
            forms={[
              {
                label: 'Frequency Transaction per hour',
                tooltip:
                  'Konsumen melakukan traksasi pembayaran kepada satu merchant yang sama secara berulang-ulang dalam satu jam terakhir.',
                key: 'customer_frequency_hourly_default',
                currency: false,
                disabled: !hasAccessDirector,
                noStepper: true,
                placeholder: 'Frequency Transaction per hour',
                type: 'number',
                min: 0,
                value: data.customer_frequency_hourly,
                onChange(customer_frequency_hourly: number) {
                  setData({
                    ...data,
                    customer_frequency_hourly,
                  });
                },
              },
              {
                label: 'Frequency Transaction Increase Rate in last day',
                tooltip:
                  'Frekuensi transaksi pembayaran yang di lakukan oleh Konsumen meningkat secara signifikan dalam satu hari terakhir.',
                key: 'customer_frequency_increase_rate_default',
                currency: true,
                disabled: !hasAccessDirector,
                noStepper: true,
                addEndNotation: '%',
                placeholder: 'Frequency Transaction Increase Rate in last day',
                type: 'number',
                min: 0,
                value: data.customer_frequency_increase_rate,
                onChange(customer_frequency_increase_rate: number) {
                  setData({
                    ...data,
                    customer_frequency_increase_rate,
                  });
                },
              },
              {
                label: 'Max Transaction Daily',
                tooltip:
                  'Konsumen melakukan transaksi pembayaran dengan akumulasi nominal transaksi yang tinggi dalam satu hari.',
                key: 'customer_valume_daily_default',
                placeholder: 'Max Transaction Daily',
                disabled: !hasAccessDirector,
                type: 'text',
                value:
                  data.customer_valume_daily !== undefined
                    ? currencyFormatter.format(
                        Number(data.customer_valume_daily),
                      )
                    : undefined,
                onChange(customer_valume_daily: string) {
                  const value = customer_valume_daily.replace(
                    /[^0-9]/g,
                    '',
                  ); // Remove any non-numeric characters from the input
                  setData({
                    ...data,
                    customer_valume_daily: value ? value : undefined,
                  });
                },
              },
              {
                label: 'Transaction Increase Rate in last day (Volume)',
                tooltip:
                  'Nominal transaksi pembayaran yang dilakukan oleh Konsumen meningkat secara signifikan dari total akumulasi satu hari terakhir.',
                key: 'customer_volume_increase_rate_default',
                placeholder: 'Transaction Increase Rate in last day (Volume)',
                type: 'number',
                noStepper: true,
                disabled: !hasAccessDirector,
                addEndNotation: '%',
                min: 1,
                value: data.customer_volume_increase_rate,
                onChange(customer_volume_increase_rate: number) {
                  setData({
                    ...data,
                    customer_volume_increase_rate,
                  });
                },
              },
              {
                label: 'Velocity (Kilometer per hour)',
                tooltip:
                  'Transaksi yang dilakukan dalam waktu berdekatan, di lokasi yang jauh terpisah secara geografis. Pengaturan berdasarkan Kph (Kilometer per hour).',
                key: 'customer_velocity_default',
                placeholder: 'Velocity (Kilometer per hour)',
                type: 'number',
                disabled: !hasAccessDirector,
                noStepper: true,
                min: 1,
                value: data.customer_velocity,
                onChange(customer_velocity: number) {
                  setData({
                    ...data,
                    customer_velocity,
                  });
                },
              },
            ]}
          />
          <Checkbox
            defaultChecked
            mt={'24px'}
            key={'customer_location_whitelist_default'}
            disabled={!hasAccessDirector}
          >
            Only Indonesia IP Address
          </Checkbox>
        </Flex>
      </Flex>
      {hasAccessDirector && (
        <AButton
          w={'200px'}
          isLoading={loading}
          //bg={'#0063F7 !important'}
          //color={'#FFFFFF'}
          variant='outline'
          onClick={() => {
            updateFDS();
          }}
        >
          Save
        </AButton>
      )}
    </Flex>
  );
}

function TabMerchantSetting(props: WithAdminPageProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [list_merchant, setListMerchant] = useState<IPagination<Merchant>>({
    total: 0,
    data: [],
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(list_merchant.total / limit);
  const ModalChangeFDS = useDisclosure();
  const hasAccess: boolean = props.admin.role.list_role_permission
    .map((rp: RolePermission) => rp.permission.label)
    .includes('fds');
  const hasAccessManager: boolean = props.admin.role.list_role_permission
    .map((rp: RolePermission) => rp.permission.label)
    .includes('fds-approval-manager');
  const hasAccessLegal: boolean = props.admin.role.list_role_permission
    .map((rp: RolePermission) => rp.permission.label)
    .includes('fds-approval-legal');
  const hasAccessDirector: boolean = props.admin.role.list_role_permission
    .map((rp: RolePermission) => rp.permission.label)
    .includes('fds-approval-director');
  const [defaultData, setDefaultData] = useState<FdsDTO.fdsDefaultData>({
    merchant_frequency_increase_rate: undefined,
    merchant_volume_daily: undefined,
    merchant_volume_increase_rate: undefined,
    merchant_volume_monthly: undefined,
    customer_frequency_hourly: undefined,
    customer_frequency_increase_rate: undefined,
    customer_valume_daily: undefined,
    customer_volume_increase_rate: undefined,
    customer_velocity: undefined,
    customer_location_whitelist: 'INDONESIA',
  });
  const [merchant_id, setMerchant_id] = useState<number>(0);
  const [data, setData] = useState<FdsDTO.fdsData>({
    merchant: undefined,
    maker_date: undefined,
    maker: undefined,
    manager_date: undefined,
    manager: undefined,
    manager_approve: undefined,
    legal_date: undefined,
    legal: undefined,
    legal_approve: undefined,
    director_date: undefined,
    director: undefined,
    director_approve: undefined,
    default_rules: undefined,
    merchant_frequency_increase_rate: undefined,
    merchant_volume_daily: undefined,
    merchant_volume_increase_rate: undefined,
    merchant_volume_monthly: undefined,
    customer_frequency_hourly: undefined,
    customer_frequency_increase_rate: undefined,
    customer_valume_daily: undefined,
    customer_volume_increase_rate: undefined,
    customer_velocity: undefined,
    customer_location_whitelist: 'INDONESIA',
  });

  const [step, setStep] = useState<number>(0);

  let thisStep = 0;

  async function initModal() {
    setLoading(true);
    try {
      const v = (await axios.get(`/fds/merchant/${merchant_id}`)).data;
      setData(v);
      if (v) {
        thisStep++;
      }

      if (v.manager_approve) {
        thisStep++;
      }

      if (v.legal_approve) {
        thisStep++;
      }

      if (v.director_approve) {
        thisStep++;
      }

      setStep(thisStep);

    } catch (err: any) {
      // alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function init() {
    setLoading(true);
    try {
      setDefaultData((await axios.get('/fds')).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function getListMerchant() {
    setLoading(true);
    try {
      setListMerchant(
        (
          await axios.get('/fds/merchant', {
            params: {
              limit,
              offset: page * limit,
            },
          })
        ).data,
      );
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function createRules() {
    setLoading(true);
    try {
      await axios.post(`/fds/merchant/${merchant_id}`, data);
      ModalChangeFDS.onClose();
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
      getListMerchant();
    }
  }

  async function approveRules() {
    setLoading(true);
    try {
      await axios.put(`/fds/merchant/${merchant_id}/approve`);
      ModalChangeFDS.onClose();
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
      getListMerchant();
      thisStep = 0;
    }
  }

  useEffect(() => {
    getListMerchant();
  }, [page, limit]);

  useEffect(() => {
    init();
  }, []);

  useEffect(() => {
    initModal();
  }, [merchant_id]);

  return (
    <Flex direction={'column'} gap={'16px'}>
      <Flex>
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex p={'12px'} justify={'space-between'} align={'center'}>
              <TableSearchFilter
                dates={[]}
                onDatesChange={() => {}}
                query={''}
                onQueryChange={() => {}}
              />
              <AButton>Export</AButton>
            </Flex>
            <Portal>
              {modalChangeFDS(
                hasAccess,
                hasAccessManager,
                hasAccessLegal,
                hasAccessDirector,
                defaultData,
                data,
              )}
            </Portal>
            <XTable
              loading={loading}
              data={{
                header: [
                  {
                    label: 'Business Name',
                    key: 'name',
                  },
                  {
                    label: 'Email',
                    key: 'email',
                  },
                  {
                    label: 'Type',
                    key: 'business_type',
                  },
                  {
                    label: 'FDS Status',
                    key: 'default_rules',
                    renderValue(row) {
                      return row.default_rules ? (
                        <Flex
                          bg={'#E5F0FF'}
                          maxWidth={'fit-content'}
                          p={'6px'}
                          color={'#0063F7'}
                        >
                          Default
                        </Flex>
                      ) : (
                        <Flex
                          bg={'#FFE5FF'}
                          maxWidth={'fit-content'}
                          p={'6px'}
                          color={'#6600CC'}
                        >
                          Special
                        </Flex>
                      );
                    },
                  },
                  {
                    label: 'Approval Status',
                    key: 'approval_status',
                    renderValue(row) {
                      switch (row.approval_status) {
                        case 'Waiting for approval':
                          return (
                            <Flex
                              bg={'#FFF8E5'}
                              maxWidth={'fit-content'}
                              p={'6px'}
                              color={'#FF8800'}
                            >
                              Waiting for approval
                            </Flex>
                          );
                          break;
                        case 'Approved':
                          return (
                            <Flex
                              bg={'#E3FFF1'}
                              maxWidth={'fit-content'}
                              p={'6px'}
                              color={'##06C270'}
                            >
                              Approved
                            </Flex>
                          );
                          break;
                        default:
                          return (
                            <Flex maxWidth={'fit-content'} p={'6px'}>
                              -
                            </Flex>
                          );
                          break;
                      }
                    },
                  },
                  {
                    label: 'Action',
                    key: 'id',
                    renderValue(row: Merchant) {
                      return (
                        <>
                          <AButton
                            p={'12px 24px !important'}
                            size={'sm'}
                            variant={'outline'}
                            fontWeight={400}
                            onClick={() => {
                              setMerchant_id(row.id);
                              initModal();
                              ModalChangeFDS.onOpen();
                            }}
                          >
                            Change setting
                          </AButton>
                        </>
                      );
                    },
                  },
                ],
                data: list_merchant.data,
              }}
            />
            <Flex p={'12px 18px'}>
              <Pagination
                page={page}
                numberOfPages={total_page}
                limit={limit}
                onLimitChange={setLimit}
                onPageChange={setPage}
              />
            </Flex>
          </Flex>
        </ShadowContainer>
      </Flex>
    </Flex>
  );

  function modalChangeFDS(
    hasAccess: boolean,
    hasAccessManager: boolean,
    hasAccessLegal: boolean,
    hasAccessDirector: boolean,
    defaultData: FdsDTO.fdsDefaultData,
    data: FdsDTO.fdsData,
  ) {
    return (
      <Modal
        isOpen={ModalChangeFDS.isOpen}
        onClose={ModalChangeFDS.onClose}
        size="500px"
      >
        <ModalOverlay />
        <ModalContent w="1300px">
          <ModalHeader>FDS Control per Merchant</ModalHeader>
          <ModalCloseButton />
          <ModalBody w="1300px">
            <Box
              bg={'#E5F0FF'}
              px={'24px'}
              py={'16px'}
              border={'0.5px solid #0063F7'}
              borderRadius={'8px'}
              color={'#0063F7'}
              mb={'24px'}
            >
              <Flex gap={'16px'} alignItems={'center'}>
                <Text
                  fontFamily={'Manrope'}
                  fontStyle={'normal'}
                  fontWeight={'400'}
                  fontSize={'16px'}
                  lineHeight={'20px'}
                >
                  Merchant : {data.merchant?.name}
                </Text>
              </Flex>
            </Box>
            <Flex direction={{ base: 'column', md: 'row' }} gap={'24px'}>
              <Flex direction={'column'} flex={2}>
                <Text
                  fontFamily={'Manrope'}
                  fontStyle={'normal'}
                  fontWeight={'800'}
                  fontSize={'24px'}
                  lineHeight={'28px'}
                  mb={'16px'}
                >
                  Merchant
                </Text>
                <XForm
                  gap={'24px'}
                  w="80%"
                  forms={[
                    {
                      label: 'Frequency Transaction Increase Rate in last day',
                      tooltip:
                        'Frekuensi penerimaan transaksi pembayaran Merchant meningkat secara signifikan dalam satu hari terakhir.',
                      key: 'merchant_frequency_increase_rate',
                      bottom_text: `Default : ${defaultData.merchant_frequency_increase_rate}`,
                      disabled: !hasAccess,
                      currency: false,
                      noStepper: true,
                      addEndNotation: '%',
                      placeholder:
                        'Frequency Transaction Increase Rate in last day',
                      type: 'number',
                      min: 0,
                      value: data.merchant_frequency_increase_rate,
                      onChange(merchant_frequency_increase_rate: number) {
                        setData({
                          ...data,
                          merchant_frequency_increase_rate,
                        });
                      },
                    },
                    {
                      label: 'Max Transaction Daily',
                      tooltip:
                        'Merchant menerima transaksi pembayaran dengan akumulasi nominal transaksi yang tinggi dalam satu hari.',
                      key: 'merchant_volume_daily',
                      bottom_text: `Default : ${currencyFormatter.format(
                        Number(defaultData.merchant_volume_daily),
                      )}`,
                      disabled: !hasAccess,
                      placeholder: 'Max Transaction Daily',
                      type: 'text',
                      value:
                        data.merchant_volume_daily !== undefined
                          ? currencyFormatter.format(
                              Number(data.merchant_volume_daily),
                            )
                          : undefined,
                      onChange(merchant_volume_daily: string) {
                        const value = merchant_volume_daily.replace(
                          /[^0-9]/g,
                          '',
                        ); // Remove any non-numeric characters from the input
                        setData({
                          ...data,
                          merchant_volume_daily: value ? value : undefined,
                        });
                      },
                    },
                    {
                      label: 'Transaction Increase Rate in last day (Volume)',
                      tooltip:
                        'Nominal penerimaan transksi pembayaran merchant meningkat secara signifikan dari total akumulasi satu hari terakhir.',
                      key: 'merchant_volume_increase_rate',
                      bottom_text: `Default : ${defaultData.merchant_volume_increase_rate}`,
                      placeholder:
                        'Transaction Increase Rate in last day (Volume)',
                      disabled: !hasAccess,
                      type: 'number',
                      noStepper: true,
                      addEndNotation: '%',
                      min: 1,
                      value: data.merchant_volume_increase_rate,
                      onChange(merchant_volume_increase_rate: number) {
                        setData({
                          ...data,
                          merchant_volume_increase_rate,
                        });
                      },
                    },
                    {
                      label: 'Monthly Volume Limit',
                      tooltip:
                        'Merchant menerima transaksi pembayaran dengan akumulasi nominal transaksi yang tinggi dalam satu bulan.',
                      key: 'merchant_volume_monthly',
                      bottom_text: `Default : ${currencyFormatter.format(
                        Number(defaultData.merchant_volume_monthly),
                      )}`,
                      placeholder: 'Monthly Volume Limit',
                      disabled: !hasAccess,
                      type: 'text',
                      value:
                        data.merchant_volume_monthly !== undefined
                          ? currencyFormatter.format(
                              Number(data.merchant_volume_monthly),
                            )
                          : undefined,
                      onChange(merchant_volume_monthly: string) {
                        const value = merchant_volume_monthly.replace(
                          /[^0-9]/g,
                          '',
                        ); // Remove any non-numeric characters from the input
                        setData({
                          ...data,
                          merchant_volume_monthly: value ? value : undefined,
                        });
                      },
                    },
                  ]}
                />
              </Flex>
              <Flex direction={'column'} flex={2}>
                <Text
                  fontFamily={'Manrope'}
                  fontStyle={'normal'}
                  fontWeight={'800'}
                  fontSize={'24px'}
                  lineHeight={'28px'}
                  mb={'16px'}
                >
                  Konsumen
                </Text>
                <XForm
                  gap={'24px'}
                  w="80%"
                  forms={[
                    {
                      label: 'Frequency Transaction per hour',
                      tooltip:
                        'Konsumen melakukan traksasi pembayaran kepada satu merchant yang sama secara berulang-ulang dalam satu jam terakhir.',
                      key: 'customer_frequency_hourly',
                      bottom_text: `Default : ${defaultData.customer_frequency_hourly}`,
                      currency: false,
                      disabled: !hasAccess,
                      noStepper: true,
                      placeholder: 'Frequency Transaction per hour',
                      type: 'number',
                      min: 0,
                      value: data.customer_frequency_hourly,
                      onChange(customer_frequency_hourly: number) {
                        setData({
                          ...data,
                          customer_frequency_hourly,
                        });
                      },
                    },
                    {
                      label: 'Frequency Transaction Increase Rate in last day',
                      tooltip:
                        'Frekuensi transaksi pembayaran yang di lakukan oleh Konsumen meningkat secara signifikan dalam satu hari terakhir.',
                      key: 'customer_frequency_increase_rate',
                      bottom_text: `Default : ${defaultData.customer_frequency_increase_rate}`,
                      currency: true,
                      disabled: !hasAccess,
                      noStepper: true,
                      addEndNotation: '%',
                      placeholder:
                        'Frequency Transaction Increase Rate in last day',
                      type: 'number',
                      min: 0,
                      value: data.customer_frequency_increase_rate,
                      onChange(customer_frequency_increase_rate: number) {
                        setData({
                          ...data,
                          customer_frequency_increase_rate,
                        });
                      },
                    },
                    {
                      label: 'Max Transaction Daily',
                      tooltip:
                        'Konsumen melakukan transaksi pembayaran dengan akumulasi nominal transaksi yang tinggi dalam satu hari.',
                      key: 'customer_valume_daily',
                      bottom_text: `Default : ${currencyFormatter.format(
                        Number(defaultData.customer_valume_daily),
                      )}`,
                      placeholder: 'Max Transaction Daily',
                      disabled: !hasAccess,
                      type: 'text',
                      value:
                        data.customer_valume_daily !== undefined
                          ? currencyFormatter.format(
                              Number(data.customer_valume_daily),
                            )
                          : undefined,
                      onChange(customer_valume_daily: string) {
                        const value = customer_valume_daily.replace(
                          /[^0-9]/g,
                          '',
                        ); // Remove any non-numeric characters from the input
                        setData({
                          ...data,
                          customer_valume_daily: value ? value : undefined,
                        });
                      },
                    },
                    {
                      label: 'Transaction Increase Rate in last day (Volume)',
                      tooltip:
                        'Nominal transaksi pembayaran yang dilakukan oleh Konsumen meningkat secara signifikan dari total akumulasi satu hari terakhir.',
                      key: 'customer_volume_increase_rate',
                      bottom_text: `Default : ${defaultData.customer_volume_increase_rate}`,
                      placeholder:
                        'Transaction Increase Rate in last day (Volume)',
                      type: 'number',
                      noStepper: true,
                      disabled: !hasAccess,
                      addEndNotation: '%',
                      min: 1,
                      value: data.customer_volume_increase_rate,
                      onChange(customer_volume_increase_rate: number) {
                        setData({
                          ...data,
                          customer_volume_increase_rate,
                        });
                      },
                    },
                    {
                      label: 'Velocity (Kilometer per hour)',
                      tooltip:
                        'Transaksi yang dilakukan dalam waktu berdekatan, di lokasi yang jauh terpisah secara geografis. Pengaturan berdasarkan Kph (Kilometer per hour).',
                      key: 'customer_velocity',
                      bottom_text: `Default : ${defaultData.customer_velocity}`,
                      placeholder: 'Velocity (Kilometer per hour)',
                      type: 'number',
                      disabled: !hasAccess,
                      noStepper: true,
                      min: 1,
                      value: data.customer_velocity,
                      onChange(customer_velocity: number) {
                        setData({
                          ...data,
                          customer_velocity,
                        });
                      },
                    },
                  ]}
                />
                <Checkbox
                  defaultChecked
                  mt={'24px'}
                  key={'customer_location_whitelist'}
                  disabled={!hasAccess}
                >
                  Only Indonesia IP Address
                </Checkbox>
              </Flex>
              <Flex
                direction={'column'}
                flex={2}
                border={'1px solid #DBD7D7'}
                borderRadius={'16px'}
                p={3}
                height={'fit-content'}
              >
                <Text
                  fontFamily={'Manrope'}
                  fontStyle={'normal'}
                  fontWeight={'800'}
                  fontSize={'24px'}
                  lineHeight={'28px'}
                  mb={'16px'}
                >
                  Approval Status
                </Text>
                <Stepper
                  index={step}
                  orientation="vertical"
                  height="400px"
                  gap="0"
                >
                  <Step key={1}>
                    <StepIndicator>
                      <StepStatus
                        complete={<StepIcon />}
                        incomplete={<StepNumber />}
                        active={<StepNumber />}
                      />
                    </StepIndicator>

                    <Box flexShrink="0">
                      {data.maker_date ? (
                        <>
                          <StepDescription>
                            {moment(data.maker_date).format(
                              'DD MMMM YYYY, HH:mm:ss',
                            )}
                          </StepDescription>
                          <StepTitle>Maker</StepTitle>
                          <StepDescription>
                            {data.maker?.name as any}
                          </StepDescription>
                        </>
                      ) : (
                        <>
                          <StepTitle>Waiting for Maker</StepTitle>
                        </>
                      )}
                    </Box>
                    <StepSeparator />
                  </Step>
                  <Step key={2}>
                    <StepIndicator>
                      <StepStatus
                        complete={<StepIcon />}
                        incomplete={<StepNumber />}
                        active={<StepNumber />}
                      />
                    </StepIndicator>

                    <Box flexShrink="0">
                      {data.manager_approve ? (
                        <>
                          <StepDescription>
                            {moment(data.manager_date).format(
                              'DD MMMM YYYY, HH:mm:ss',
                            )}
                          </StepDescription>
                          <StepTitle>Bussiness Manager</StepTitle>
                          <StepDescription>
                            {data.manager?.name as any}
                          </StepDescription>
                        </>
                      ) : (
                        <>
                          <StepTitle>Waiting for Business</StepTitle>
                          <StepTitle>Manager Approval</StepTitle>
                        </>
                      )}
                    </Box>

                    <StepSeparator />
                  </Step>
                  <Step key={3}>
                    <StepIndicator>
                      <StepStatus
                        complete={<StepIcon />}
                        incomplete={<StepNumber />}
                        active={<StepNumber />}
                      />
                    </StepIndicator>

                    <Box flexShrink="0">
                      {data.legal_approve ? (
                        <>
                          <StepDescription>
                            {moment(data.legal_date).format(
                              'DD MMMM YYYY, HH:mm:ss',
                            )}
                          </StepDescription>
                          <StepTitle>Legal Approval</StepTitle>
                          <StepDescription>
                            {data.legal?.name as any}
                          </StepDescription>
                        </>
                      ) : (
                        <>
                          <StepTitle>Waiting for Legal Approval</StepTitle>
                        </>
                      )}
                    </Box>

                    <StepSeparator />
                  </Step>
                  <Step key={4}>
                    <StepIndicator>
                      <StepStatus
                        complete={<StepIcon />}
                        incomplete={<StepNumber />}
                        active={<StepNumber />}
                      />
                    </StepIndicator>

                    <Box flexShrink="0">
                      {data.director_approve ? (
                        <>
                          <StepDescription>
                            {moment(data.director_date).format(
                              'DD MMMM YYYY, HH:mm:ss',
                            )}
                          </StepDescription>
                          <StepTitle>Director Approval</StepTitle>
                          <StepDescription>
                            {data.director?.name as any}
                          </StepDescription>
                        </>
                      ) : (
                        <>
                          <StepTitle>Waiting for Director Approval</StepTitle>
                        </>
                      )}
                    </Box>

                    <StepSeparator />
                  </Step>
                </Stepper>
                {/* {data.maker_date ?
                  <Flex direction={'row'} gap={2} mb={5}>
                    <Image src={'/icons/progress-success.svg'} width={5} height={5} mt={3}/>
                    <Flex direction={'column'}>
                      <Text fontSize={'12px'}>
                        {moment(data.maker_date).format('DD MMMM YYYY, HH:mm:ss')}
                      </Text>
                      <Text fontWeight={'bold'}>
                        Maker
                      </Text>
                      <Text fontSize={'12px'}>
                        {data.maker?.name as any}
                      </Text>
                    </Flex>
                  </Flex>
                  :
                  <Flex direction={'row'} gap={2} mb={5}>

                    <Image src={'/icons/progress-status.svg'} width={5} height={5} mt={1}/>
                    <Flex direction={'column'}>
                      <Text fontWeight={'bold'}>
                        Waiting for Maker
                      </Text>
                    </Flex>
                  </Flex>
                }
                {
                  data.manager_approve ?
                  <Flex direction={'row'} gap={2} mb={5}>
                    <Image src={'/icons/progress-success.svg'} width={5} height={5} mt={3}/>
                    <Flex direction={'column'}>
                      <Text fontSize={'12px'}>
                        {moment(data.manager_date).format('DD MMMM YYYY, HH:mm:ss')}
                      </Text>
                      <Text fontWeight={'bold'}>
                        Business Manager
                      </Text>
                      <Text fontSize={'12px'}>
                        {data.manager?.name as any}
                      </Text>
                    </Flex>
                  </Flex>
                  :
                  <Flex direction={'row'} gap={2} mb={5}>
                    <Image src={'/icons/progress-status.svg'} width={5} height={5} mt={1}/>
                    <Flex direction={'column'}>
                      <Text fontWeight={'bold'}>
                        Waiting for Business Manager Approval
                      </Text>
                    </Flex>
                  </Flex>
                }
                {
                  data.legal_approve ?
                  <Flex direction={'row'} gap={2} mb={5}>
                    <Image src={'/icons/progress-success.svg'} width={5} height={5} mt={3}/>
                    <Flex direction={'column'}>
                      <Text fontSize={'12px'}>
                        {moment(data.legal_date).format('DD MMMM YYYY, HH:mm:ss')}
                      </Text>
                      <Text fontWeight={'bold'}>
                        Legal Approval
                      </Text>
                      <Text fontSize={'12px'}>
                        {data.legal?.name as any}
                      </Text>
                    </Flex>
                  </Flex>
                  :
                  <Flex direction={'row'} gap={2} mb={5}>
                    <Image src={'/icons/progress-status.svg'} width={5} height={5} mt={1}/>
                    <Flex direction={'column'}>
                      <Text fontWeight={'bold'}>
                        Waiting for Legal Approval
                      </Text>
                    </Flex>
                  </Flex>
                }
                {
                  data.director_approve ?
                  <Flex direction={'row'} gap={2} mb={5}>
                    <Image src={'/icons/progress-success.svg'} width={5} height={5} mt={3}/>
                    <Flex direction={'column'}>
                      <Text fontSize={'12px'}>
                        {moment(data.director_date).format('DD MMMM YYYY, HH:mm:ss')}
                      </Text>
                      <Text fontWeight={'bold'}>
                        Director Approval
                      </Text>
                      <Text fontSize={'12px'}>
                        {data.director?.name as any}
                      </Text>
                    </Flex>
                  </Flex>
                  :
                  <Flex direction={'row'} gap={2} mb={5}>
                    <Image src={'/icons/progress-status.svg'} width={5} height={5} mt={1}/>
                    <Flex direction={'column'}>
                      <Text fontWeight={'bold'}>
                        Waiting for Director Approval
                      </Text>
                    </Flex>
                  </Flex>
                } */}
              </Flex>
            </Flex>

            <Flex direction={{ base: 'column', md: 'row' }} gap={'24px'}>
              <Flex
                direction={'row-reverse'}
                background={'#F7F7F7'}
                flex={1}
                p={4}
                borderRadius={16}
                mt={'24px'}
                gap={2}
              >
                <AButton
                  width={'fit-content'}
                  p={'12px 24px !important'}
                  size={'sm'}
                  variant={'outline'}
                  borderColor={'#0063F7'}
                  background={'#0063F7'}
                  color={'#fff'}
                  fontWeight={400}
                  onClick={() => {
                    createRules();
                  }}
                >
                  Save
                </AButton>
                {step == 1 && hasAccessManager ? (
                  <>
                    <AButton
                      width={'fit-content'}
                      p={'12px 24px !important'}
                      size={'sm'}
                      variant={'outline'}
                      borderColor={'#0063F7'}
                      background={'#0063F7'}
                      color={'#fff'}
                      fontWeight={400}
                      onClick={() => {
                        approveRules();
                      }}
                    >
                      Approve
                    </AButton>
                    <AButton
                      width={'fit-content'}
                      p={'12px 24px !important'}
                      size={'sm'}
                      variant={'outline'}
                      borderColor={'#0063F7'}
                      background={'#0063F7'}
                      color={'#fff'}
                      fontWeight={400}
                      onClick={() => {}}
                    >
                      Decline
                    </AButton>
                  </>
                ) : (
                  <></>
                )}

                {step == 2 && hasAccessLegal ? (
                  <>
                    <AButton
                      width={'fit-content'}
                      p={'12px 24px !important'}
                      size={'sm'}
                      variant={'outline'}
                      borderColor={'#0063F7'}
                      background={'#0063F7'}
                      color={'#fff'}
                      fontWeight={400}
                      onClick={() => {
                        approveRules();
                      }}
                    >
                      Approve
                    </AButton>
                    <AButton
                      width={'fit-content'}
                      p={'12px 24px !important'}
                      size={'sm'}
                      variant={'outline'}
                      borderColor={'#0063F7'}
                      background={'#0063F7'}
                      color={'#fff'}
                      fontWeight={400}
                      onClick={() => {}}
                    >
                      Decline
                    </AButton>
                  </>
                ) : (
                  <></>
                )}

                {step == 3 && hasAccessDirector ? (
                  <>
                    <AButton
                      width={'fit-content'}
                      p={'12px 24px !important'}
                      size={'sm'}
                      variant={'outline'}
                      borderColor={'#0063F7'}
                      background={'#0063F7'}
                      color={'#fff'}
                      fontWeight={400}
                      onClick={() => {
                        approveRules();
                      }}
                    >
                      Approve
                    </AButton>
                    <AButton
                      width={'fit-content'}
                      p={'12px 24px !important'}
                      size={'sm'}
                      variant={'outline'}
                      borderColor={'#0063F7'}
                      background={'#0063F7'}
                      color={'#fff'}
                      fontWeight={400}
                      onClick={() => {}}
                    >
                      Decline
                    </AButton>
                  </>
                ) : (
                  <></>
                )}
              </Flex>
            </Flex>
          </ModalBody>
          <ModalFooter></ModalFooter>
        </ModalContent>
      </Modal>
    );
  }
}
