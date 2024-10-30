import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { currencyFormatter } from '@/components/input-number';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination, openExcelBuffer } from '@/util';
import { Flex, Image, Skeleton, Text } from '@chakra-ui/react';
import axios from 'axios';
import { AvailablePaymentMethod } from 'data-design/src/entity/AvailablePaymentMethod.entity';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, initAuthorizationToken, useTokenCookie, WithAdminPageProps } from '../../../../cookies.util';
export const getServerSideProps = generateGetServerSideProps('Daftar AvailablePaymentMethod');

export default function (props: WithAdminPageProps) {
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [list_available_payment_method, setListAvailablePaymentMethod] = useState<IPagination<AvailablePaymentMethod>>({
    total: 0,
    data: []
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(list_available_payment_method.total / limit);

  async function getListAvailablePaymentMethod() {
    setLoading(true);
    try {
      setListAvailablePaymentMethod((await axios.get('/available-payment-method_fee_management', {
        params: {
          limit,
          offset: page * limit
        }
      })).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getListAvailablePaymentMethod();
  }, [page, limit]);

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex
        direction={'column'}
        gap={'20px'}>
        <PageStep
          items={[{
            label: 'Fee Management'
          }]} />
        <Flex
          justify={'space-between'}>
          <Text
            fontSize={'1.9em'}
            fontWeight={900}>
            Fee Management
          </Text>
          <AButton
            borderRadius={10}
            onClick={() => window.location.href = '/main/payment-method/add'}
            isLoading={loading_download}
            leftIcon={<Image src={'/icons/icon-add2.svg'} />}>
            Add Payment Method
          </AButton>
        </Flex>
        <Flex
          borderRadius={'12px'}
          bg={'#FFF'}
          p={'18px'}
          direction={'column'}
          gap={'12px'}>
          <XTable loading={loading} data={{
            onRowClick(row: AvailablePaymentMethod) {
              window.location.href = `/main/payment-method/${row.id}`;
            },
            header: [
              {
                label: 'ID',
                key: 'id'
              }, {
                label: 'Payment Channel',
                key: 'name',
                renderValue: (value) => {
                  return value.name.toUpperCase();
                }
              },
              {
                label: 'Group',
                key: 'group'
              },
              {
                label: 'Channel Fee',
                key: 'channel_fee',
                renderValue: (value) => {
                  return new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                  }).format(value.channel_fee);
                }
              }, {
                label: 'Fee (AMOUNT)',
                key: 'fee',
                renderValue: (value) => {
                  if (value.fee_type === 'PERCENT') {
                    return parseFloat(value.fee).toString() + '%';
                  } else {
                    return new Intl.NumberFormat('id-ID', {
                      style: 'currency',
                      currency: 'IDR',
                    }).format(value.fee);
                  }
                },
              }, {
                label: 'Aditional Fee (%)',
                key: 'aditional_fee',
                renderValue: (value) => {
                  if (value.aditional_fee_type === 'PERCENT') {
                    return parseFloat(value.aditional_fee).toString() + '%';
                  } else {
                    return new Intl.NumberFormat('id-ID', {
                      style: 'currency',
                      currency: 'IDR',
                    }).format(value.aditional_fee);
                  }
                }
              }, {
                label: 'Channel Code',
                key: 'channel_code'
              },
              {
                label: 'File Name',
                key: 'logo'
              },{
                label: 'Channel Status',
                key: 'status',
                // if (value.status === 'ACTIVE') { became red color else green color }
                renderValue: (value) => {
                  return <Text fontWeight="bold" fontSize={15} color={value.status === 'ACTIVE' ? 'green' : 'red'}>
                    {value.status}
                  </Text>;
                }
              },
              {
                label: 'Action',
                key: 'id',
                renderValue: (value) => {
                  return <Text>
                    <AButton
                      bg={'#FFF'}
                      color={'#000'}
                      onClick={() => window.location.href = `/main/payment-method/${value}`}>
                        <p color='blue'>Edit</p>
                    </AButton>
                    </Text>
                  ;
                }
              }
            ],
            data: list_available_payment_method.data
          }} />
          <Pagination
            page={page}
            numberOfPages={total_page}
            limit={limit}
            onLimitChange={setLimit}
            onPageChange={setPage} />
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
