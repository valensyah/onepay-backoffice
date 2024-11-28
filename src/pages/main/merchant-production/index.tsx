import { AButton } from '@/components/button/AButton';
import { DashboardCard } from '@/components/dashboard-card/DashboardCard';
import { XForm } from '@/components/form/XForm';
import { currencyFormatter, numberFormatter } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { TableSearchFilter } from '@/components/table-search-filter/TableSearchFilter';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination, openExcelBuffer } from '@/util';
import { Button, Flex, Image, Modal, ModalBody, ModalCloseButton, ModalContent, ModalFooter, ModalHeader, ModalOverlay, Text, Tooltip, useDisclosure } from '@chakra-ui/react';
import axios from 'axios';
import { Merchant, MerchantType } from 'data-design/src/entity/Merchant.entity';
import moment from 'moment';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  initAuthorizationToken,
  useTokenCookie,
  WithAdminPageProps
} from '../../../../cookies.util';
import { CheckCircleIcon, WarningIcon } from '@chakra-ui/icons';

export const getServerSideProps = generateGetServerSideProps('Daftar Merchant Sandbox');

export namespace MerchantData {
  export interface SummaryMerchant {
    verified_merchant: number
    basic_merchant: number
    inactive_merchant: number
  }
}

export default function (props: WithAdminPageProps) {
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [list_merchant, setListMerchant] = useState<IPagination<Merchant>>({
    total: 0,
    data: []
  });
  const [summary, setSummary] = useState<MerchantData.SummaryMerchant>({
    verified_merchant: 0,
    basic_merchant: 0,
    inactive_merchant: 0
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(list_merchant.total / limit);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [email, setEmail] = useState<string>('');
  const [blockStatus, setBlockStatus] = useState<boolean>(false);
  const access = props.admin.role.list_role_permission.some(item => item.permission.label == 'merchant-access');
  console.log('access', access);
  let header = [{
    label: 'MID',
    key: 'id'
  }, {
    label: 'Merchant/Payment',
    key: 'status',
    renderValue(row: Merchant) {
      return `${row.status}/${row.payment_method_status}`;
    }
  }, {
    label: 'Status Merchant',
    key: 'blocked',
    renderValue(row: Merchant) {
      return (<Text color={row.blocked ? "red.500" : "green.500"}>{row.blocked ? 'INACTIVE' : 'ACTIVE'}</Text>);
    }
  }, {
    label: 'Logo',
    key: 'logo',
    renderValue(row: Merchant) {
      return (
        <Image
          w={'50px'}
          h={'50px'}
          objectFit={'contain'}
          src={row.logo}
          fallbackSrc='/default_merchant_logo.png' />
      );
    }
  }, {
    label: 'Name',
    key: 'name'
  }, {
    label: 'Date Created',
    key: 'created_at',
    renderValue(row: Merchant) {
      return moment(row.created_at).format('YYYY-MM-DD HH:mm');
    },
  }];
  if (access) {
    header.push({
      label: 'Action',
      key: 'action',
      renderValue(row: Merchant) {
        const IconComponent = row.blocked ? CheckCircleIcon : WarningIcon;
        return (
          <Tooltip label={row.blocked ? "Activate" : "Inactivate"}>
            <IconComponent onClick={(event) => {
              event.stopPropagation();
              initInactive(row.email, row.blocked)
            }} w={6} h={6} color={row.blocked ? "green.500": "red.500"} />
          </Tooltip>
        )
      },
    });
  }
  async function getListMerchant() {
    setLoading(true);
    try {
      setListMerchant((await axios.get('/merchant', {
        params: {
          limit,
          offset: page * limit,
          only_production: true,
          q: searchQuery,
        }
      })).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function exportList() {
    setLoading(true);

    try {
      const data = await axios.get('/merchant-export', {
        params: {
          type: 'VERIFIED',
          only_production: true,
          query: searchQuery
        },
        responseType: 'arraybuffer'
      })
      openExcelBuffer(data.data, `Merchant List ${moment().toISOString()}`)
    } catch (err: any) {
      alert(err.toString())
    } finally {
      setLoading(false)
    }
  }

  async function init() {
    setLoading(true);
    try {
      setSummary((await axios.get('/summary/merchant')).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }
  function initInactive(email: string, status: boolean) {
    onOpen();
    setEmail(email);
    setBlockStatus(!status);
  }
  async function setInactive() {
    try {
      const response = await axios.post('/merchant-block', {
        email: email,
        status: blockStatus,
      });
      if (response.status === 200) {
        getListMerchant();
      } else {
        alert('Error inactivating merchant');
      }
    } catch (error: any) {
      alert(error.response.data.toString());
    }
    onClose();
  };

  useEffect(() => {
    getListMerchant();
  }, [page, limit, searchQuery]);

  useEffect(() => {
    init();
  }, []);

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex
        direction={'column'}
        gap={'20px'}>
        <PageStep
          items={[{
            label: 'Merchant',
            href: '#',
          }, {
            label: 'Verified Merchant'
          }]} />
        <Text
          fontSize={'1.9em'}
          fontWeight={900}>
          Verified Merchant
        </Text>
        <Flex
          gap={'12px'}>
          <Flex
            flex={1}>
            <DashboardCard
              title={'Total Merchant'}
              description={numberFormatter.format(summary.basic_merchant + summary.verified_merchant + summary.inactive_merchant)}
              color={'white'}
              bgGradient={'linear-gradient(93.03deg, #AA0000 15.16%, #E70000 99.91%)'}
              icon={'/icons/icon-dashboard-merchant.svg'} />
          </Flex>
          <Flex
            flex={2}
            gap={'12px'}>
            <DashboardCard
              w={''}
              color={'blue'}
              title={'Basic Merchant'}
              description={numberFormatter.format(summary.basic_merchant)}
              cleanBg />
            <DashboardCard
              w={''}
              color={'#B8B7BE'}
              title={'Verified Merchant'}
              description={numberFormatter.format(summary.verified_merchant)}
              cleanBg />
            <DashboardCard
              w={''}
              color={'#E70000'}
              title={'Inactive Merchant'}
              description={numberFormatter.format(summary.inactive_merchant)}
              cleanBg />
          </Flex>
        </Flex>
        <ShadowContainer
          p={0}>
          <Flex
            direction={'column'}
            w={'100%'}
            gap={'12px'}>
            <Flex
              p={'12px'}
              justify={'space-between'}
              align={'center'}>
              <TableSearchFilter
                dates={[]}
                onDatesChange={() => {
                }}
                query={searchQuery}
                onQueryChange={(searchQuery) => {
                  setSearchQuery(searchQuery)
                }}
                disabledDateFilter={true}
              />
              <AButton isLoading={loading} onClick={exportList} bgColor={'white'} color={'#E70000'} borderWidth={'1px'} borderColor={'#E70000'}>
                Export
              </AButton>
            </Flex>
            <XTable loading={loading} data={{
              onRowClick(row: Merchant) {
                window.location.href = `/main/merchant-production/${row.id}`;
              },
              header: header,
              data: list_merchant.data
            }} />
            <Flex
              p={'12px 18px'}>
              <Pagination
                page={page}
                numberOfPages={total_page}
                limit={limit}
                onLimitChange={(newLimit) => {
                  setLimit(newLimit);
                  setPage(0);
                }}
                onPageChange={(newPage) => {
                  setPage(newPage);
                }}
              />
            </Flex>
          </Flex>
        </ShadowContainer>
      </Flex>
      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{blockStatus ? 'Inactivate' : 'Activate'} Merchant</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            Are you sure want to {blockStatus ? 'Inactivate' : 'Activate'} this Merchant?
          </ModalBody>
          <ModalFooter>
            <AButton variant='outline' mr={3} onClick={onClose}>
              Cancel
            </AButton>
            <AButton bgColor={blockStatus ? 'red.500' : 'green.500'} onClick={setInactive}>{blockStatus ? 'Inactivate' : 'Activate'}</AButton>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </TemplateAuth>
  );
}
