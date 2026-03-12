import { AButton } from '@/components/button/AButton';
import { DashboardCard } from '@/components/dashboard-card/DashboardCard';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { ShadowContainer } from '@/components/shadow-container/ShadowContainer';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination, defaultErrorToastProps } from '@/util';
import { Flex, Link, Text, useToast } from '@chakra-ui/react';
import axios from 'axios';
import {
  Merchant,
  MerchantStatus,
  MerchantType,
} from 'data-design/src/entity/Merchant.entity';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from '../../../../cookies.util';
import moment from 'moment';
import { TableFinalSettlementFilter } from '@/components/table-search-filter/TableFinalSettlementFilter';
import { OnModalReady } from "@/components/modal/ModalInfo";
import { ModalExportLoading } from '@/components/modal/ModalExportLoading';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';


export const getServerSideProps = generateGetServerSideProps('kyc');

export interface SummaryKYC {
  needs_review: number;
  declined: number;
  approved: number;
}

export default function (props: WithAdminPageProps) {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false)
  const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
  const [progressExport, setProgressExport] = useState<number>(0);
  const toast = useToast();

  const [list_merchant, setListMerchant] = useState<IPagination<Merchant>>({
    total: 0,
    data: [],
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [summary, setSummary] = useState<SummaryKYC>({
    needs_review: 0,
    declined: 0,
    approved: 0,
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(list_merchant.total / limit);
  const [range_date, setRangeDate] = useState<Date[]>([
    new Date(new Date().setDate(new Date().getDate() - 30)),
    new Date(),
  ]);
  const [q, setQ] = useState<string>('');
  const [loading_submit, setLoadingSubmit] = useState<boolean>(false);

  // when limit changes, reset to first page
  function handleLimitChange(newLimit: number) {
    setLimit(newLimit);
    setPage(0);
  }

  async function getListMerchant() {
    setLoading(true);
    try {
      setListMerchant(
        (
          await axios.get('/merchant', {
            params: {
              limit,
              offset: page * limit,
              type: MerchantType.PRODUCTION,
              only_kyc: true,
              start_date: moment(range_date[0]).format('YYYY-MM-DD'),
              end_date: moment(range_date[1]).format('YYYY-MM-DD'),
              q: q,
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

  async function search() {
    setLoading(true);
    try {
      setListMerchant(
        (
          await axios.get('/merchant', {
            params: {
              limit,
              offset: page * limit,
              type: MerchantType.PRODUCTION,
              only_kyc: true,
              start_date: moment(range_date[0]).format('YYYY-MM-DD'),
              end_date: moment(range_date[1]).format('YYYY-MM-DD'),
              q: q,
            },
          })
        ).data,
      );
      setSummary((await axios.get('/summary/kyc')).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
      setIsLoadedDataInit(true)
    }
  }

  async function exportList() {
    setLoading(true);

    try {
      const totalData = list_merchant.total ?? 0;

      if (totalData === 0) {
        console.log(process.env.LIMIT_EXPORT_DATA ?? 25000);
        toast({
          description: "No merchants found for export.",
          ...defaultErrorToastProps,
        });
        return;
      }
      modalExport?.open()
      const limitData: number | any = process.env.LIMIT_EXPORT_DATA ?? 25000;
      const totalFile = Math.ceil(totalData / limitData);

      const take = parseInt(limitData);
      let skip = 0;

      const bufferList = [];

      for (let i = 1; i <= totalFile; i++) {
        const data = await axios.get('/kyc/export', {
          params: {
            limit: take,
            offset: skip,
            type: MerchantType.PRODUCTION,
            only_kyc: true,
            start_date: moment(range_date[0]).format('YYYY-MM-DD'),
            end_date: moment(range_date[1]).format('YYYY-MM-DD'),
            q: q,
          },
        });

        bufferList.push(data.data.buffer)
        skip = skip + take;
        setProgressExport((i / totalFile) * 100);
      }

      const zip = new JSZip();

      let i = 1;
      bufferList.forEach((file: any) => {
        zip.file(`Merchant Part ${i}.xlsx`, file.data);
        i = i + 1;
      });

      const content = await zip.generateAsync({ type: 'blob' });
      setTimeout(() => {
        saveAs(content, `Merchant List ${moment().format("DD-MM-YYYY HH-mm-ss")}.zip`);
      }, 1000);
    } catch (err: any) {
      let errorDescription = '';
      if (err.response.data instanceof ArrayBuffer) {
        const decodedString = new TextDecoder().decode(
          new Uint8Array(err.response.data),
        );
        errorDescription = decodedString;
      } else {
        errorDescription = err.response.data.toString();
      }
      toast({
        description: errorDescription,
        ...defaultErrorToastProps,
      });
    } finally {
      setTimeout(() => {
        setLoading(false);
        setProgressExport(0)
        modalExport?.close()
      }, 1000);
    }
  }

  useEffect(() => {
    search();
  }, []);

  useEffect(() => {
    if (isLoadedDataInit) {
      getListMerchant();
    }
  }, [page]);
  
  useEffect(() => {
    if (isLoadedDataInit) {
      setPage(0);
      getListMerchant();
    }
  }, [limit]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'KYC',
            },
          ]}
        />
        <Text fontSize={'1.9em'} fontWeight={900}>
          KYC
        </Text>
        <Flex gap={'18px'}>
          <DashboardCard
            title={'Needs Review'}
            description={String(summary.needs_review)}
            color={'#3AB7D7'}
            cleanBg
          />
          <DashboardCard
            title={'Declined'}
            description={String(summary.declined)}
            color={'#EB3454'}
            cleanBg
          />
          <DashboardCard
            title={'Approved'}
            color={'#32CCA0'}
            description={String(summary.approved)}
            cleanBg
          />
        </Flex>
        <ShadowContainer p={0}>
          <Flex direction={'column'} w={'100%'} gap={'12px'}>
            <Flex p={'12px'} justify={'space-between'} align={'center'}>
              {/* <TableSearchFilter
                placeholder='Search business name'
                dates={[]}
                onDatesChange={() => { }}
                query={''}
                onQueryChange={() => { }} /> */}
              <TableFinalSettlementFilter
                placeholder="Search business name"
                query={q}
                onQueryChange={(q) => {
                  // reset to first page so search starts from page 0
                  setQ(q);
                }}
                // onQueryChange={setQ}
                selectedRangeDate={range_date}
                onSelectedRangeDate={setRangeDate}
                loading={loading_submit}
                onSubmit={() => {
                  // ensure search performed from first page
                  setPage(0);
                  search();
                }}
              />
              <AButton
                isLoading={loading}
                onClick={exportList}
                borderColor={'#2394E5'}
                borderWidth={'1px'}
                bgColor={'white'}
                color={'#2394E5'}
              >
                Export
              </AButton>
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
                  onRowClick(row: Merchant) {
                    window.location.href = `/main/kyc/${row.id}`;
                  },
                  header: [
                    {
                      label: 'Business Name',
                      key: 'business_name',
                      renderValue(merchant: Merchant) {
                        return (
                          merchant.merchant_personal_detail[0]?.business_name ??
                          merchant.merchant_legal_entity_detail[0]
                            ?.business_name
                        );
                      },
                    },
                    {
                      label: 'Email',
                      key: 'email',
                      renderValue(merchant: Merchant) {
                        return merchant.email;
                      },
                    },
                    {
                      label: 'Type',
                      key: 'type',
                      renderValue(merchant: Merchant) {
                        return merchant.business_type;
                      },
                    },
                    {
                      label: 'Submit Date',
                      key: 'submit_date',
                      renderValue(merchant: Merchant) {
                        return merchant.submit_date ? moment(merchant.submit_date).format(
                          'YYYY-MM-DD HH:mm',
                        ) : "-";
                      },
                    },
                    {
                      label: 'Status',
                      key: 'status',
                      renderValue(merchant: Merchant) {
                        return merchant_status_with_color(merchant.status);
                      },
                    },
                    {
                      label: '',
                      key: 'verify',
                      renderValue(merchant: Merchant) {
                        return <Link color={'#3AB7D7'}>Verify</Link>;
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
                  onLimitChange={handleLimitChange}
                  onPageChange={setPage}
                />
              </Flex>
            </Flex>
          </Flex>
        </ShadowContainer>
      </Flex>
      <ModalExportLoading
        setOnModalReady={setModalExport}
        progressExport={progressExport}
      />
    </TemplateAuth>
  );
}

export function merchant_status_with_color(merchant_status: MerchantStatus) {
  switch (merchant_status) {
    case MerchantStatus.ON_MERCHANT_OPERATION ||
      MerchantStatus.ON_RISK_APU_PPT ||
      MerchantStatus.ON_IT:
      return (
        <Text
          color={'#FF8800'}
          backgroundColor={'#FFF8E5'}
          p={2}
          width={'min-content'}
        >
          {merchant_status}
        </Text>
      );
      break;
    default:
      return (
        <Text
          color={'#FF3B3B'}
          backgroundColor={'#FFE5E5'}
          p={2}
          width={'min-content'}
        >
          {merchant_status}
        </Text>
      );
      break;
  }
}
