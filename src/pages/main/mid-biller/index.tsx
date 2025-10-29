import { AButton } from '@/components/button/AButton';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { defaultErrorToastProps, IPagination } from '@/util';
import axios from 'axios';
import { Badge, Flex, Link, Text, useToast } from '@chakra-ui/react';
import { SendMoneyTransaction as Trx } from 'data-design/src/entity/SendMoneyTransaction.entity';
import moment from 'moment';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../cookies.util';
import { MasterPG } from 'data-design/src/entity/MasterPG.entity';
import { XInputSelect } from '@/components/form/input/XInputSelect';

export const getServerSideProps =
  generateGetServerSideProps('master-pg');

export namespace SendMoneyTransactionData {
  export interface SummaryTransfer {
    total: number;
    volume: number;
  }
}

interface SendMoneyTransaction extends Trx { }

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const { type } = router.query;
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [multibill, setMultibill] = useState<IPagination<MasterPG>>({
    total: 0,
    data: [],
  });

  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [pgId, setPgId] = useState<number | null>(null);
  const [pgList, setPGList] = useState<{ label: string; value: string }[]>([]);

  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf('month').toDate(),
    moment().endOf('month').toDate(),
  ]);

  const total_page = Math.ceil(multibill.total / limit);
  const toast = useToast();

  const getListPG = async () => {
    try {
      const response = await axios.get('/master-pg/filter', {
        params: {
          limit: 9999,
          offset: 0,
        },
      });

      const options = response?.data;

      setPGList(
        Array.from(
          new Set(
            options.data.map((masterpg: MasterPG) => ({
              label: masterpg.name,
              value: masterpg.id.toString(),
            }))
          )
        )
      );
      if (response.data.length === 0) {
        toast({
          description: 'Data list PG tidak ditemukan atau tidak ada transaksi',
          ...defaultErrorToastProps,
        });
      }
    } catch (err: any) {
      console.log(err);
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    }
  };

  const getMasterPGMid = async () => {
    setLoading(true);

    const params: any = {
      limit,
      offset: page * limit,
    };

    if (pgId) {
      params.pgId = pgId;
    }

    try {
      const response = await axios.get('/master-pg/mid', {
        params,
      });
      setMultibill(response.data);
      if (response.data.data.length === 0) {
        toast({
          description: 'Data tidak ditemukan atau tidak ada transaksi',
          ...defaultErrorToastProps,
        });
      }
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
      setIsLoadedDataInit(true);
    }
  }

  useEffect(() => {
    getListPG();
    getMasterPGMid();
  }, []);

  useEffect(() => {
    if (isLoadedDataInit) {
      getMasterPGMid();
    }
  }, [page]);

  useEffect(() => {
    if (isLoadedDataInit) {
      setPage(0);
      getMasterPGMid();
    }
  }, [limit, pgId]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Multi Biller',
              href: '/main',
            },
            {
              label: 'MID Biller',
              href: '/main/multi-biller-pg',
            },
          ]}
        />
        <Flex justify={'space-between'}>
          <Text fontSize={'1.9em'} fontWeight={900}>
            MID Biller
          </Text>
        </Flex>
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex p={'12px'} justify={'space-between'} align={'center'}>
              <Flex direction={'column'} gap={'16px'}>
                <Flex direction={'row'} gap={'12px'}>
                  <XInputSelect
                    key={''}
                    type={'dropdown'}
                    value={pgId?.toString() || ''}
                    options={pgList}
                    onChange={(e) => setPgId(e ? parseInt(e) : null)}
                    placeholder={'Search biller'}
                  />
                </Flex>
              </Flex>
            </Flex>
            <Flex
              borderRadius={'12px'}
              bg={'#FFF'}
              direction={'column'}
              gap={'12px'}
            >
              <XTable
                loading={loading}
                data={{
                  header: [
                    {
                      label: 'No',
                      key: 'id',
                      renderValue(mid) {
                        return mid?.id;
                      },
                    },
                    {
                      label: 'Biller Name',
                      key: 'pg_name',
                      renderValue(mid) {
                        return mid?.name.toUpperCase();
                      },
                    },
                    {
                      label: 'Total MID',
                      key: 'pg_name',
                      renderValue(mid) {
                        return mid?.midsCount;
                      },
                    },
                    {
                      label: 'Action',
                      key: 'action',
                      renderValue(mid) {
                        return (
                          <Link
                            href={`/main/mid-biller/${mid.id}`}
                            color={'#2394E5'}
                            fontWeight={'bold'}
                          >
                            Edit
                          </Link>
                        );
                      },
                    },
                  ],
                  data: multibill.data,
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
          </Flex>
        </ShadowContainer>
      </Flex>
    </TemplateAuth>
  );
}
