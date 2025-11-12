import { AButton } from "@/components/button/AButton";
import { PageStep } from "@/components/page-step/PageStep";
import { Pagination } from "@/components/pagination/Pagination";
import { ShadowContainer } from "@/components/shadow-container/ShadowContainer";
import { TableSearchFilter } from "@/components/table-search-filter/TableSearchFilter";
import { XTable } from "@/components/table/XTable";
import { TemplateAuth } from "@/template-auth";
import { IPagination, defaultErrorToastProps } from "@/util";
import axios from "axios";
import { Flex, Text, useToast } from "@chakra-ui/react";
import { SendMoneyTransaction as Trx } from "data-design/src/entity/SendMoneyTransaction.entity";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from "../../../../cookies.util";
import { OptionData } from "@/components/form/interface";
import { FraudCard } from "@/components/watchlist-fraud-card/FraudCard";
import { FraudList } from "data-design/src/entity/FraudList.entity";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { MasterChannel } from "data-design/src/entity/MasterChannel.entity";
import { type } from "data-design/src/entity/FraudList.entity";
import { OnModalReady } from "@/components/modal/ModalInfo";
import saveAs from "file-saver";
import JSZip from "jszip";
import { ModalExportLoading } from "@/components/modal/ModalExportLoading";
import ActivityCore from "@/components/activity-log/core";
import ActivityUser from "@/components/activity-log/user";
import { TabGeneral } from "@/components/tab-general/TabGeneral";
import PotentialFraud from "@/components/watchlist/potential-fraud";
import Fraud from "@/components/watchlist/fraud";

export const getServerSideProps = generateGetServerSideProps(
  "watchlist-fraud",
);

interface SendMoneyTransaction extends Trx {}

enum ActivitesTabType {
  POTENTIAL_FRAUD = 'POTENTIAL_FRAUD',
  FRAUD = 'FRAUD',
}

class tabs {
  label!: string;
  key!: ActivitesTabType;
}

export default function (props: WithAdminPageProps) {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const router = useRouter();
  const { type } = router.query;
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [fraudlist, setFraudList] = useState<
    IPagination<FraudList> & {
      counts: { transaction: number; transfer: number; topUp: number };
    }
  >({
    total: 0,
    data: [],
    counts: { transaction: 0, transfer: 0, topUp: 0 },
  });

  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [queryName, setQueryName] = useState<string>("");
  const [queryMerchant, setQueryMerchant] = useState<string>("");
  const [queryChannel, setQueryChannel] = useState<string>("");
  const [queryType, setQueryType] = useState<string>("");
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [optionsMerchant, setOptionsMerchant] = useState<OptionData[]>([]);
  const [optionsChannel, setOptionsChannel] = useState<OptionData[]>([]);
  const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
  const [progressExport, setProgressExport] = useState<number>(0);

  const [optionsStatus] = useState<OptionData[]>([
    { label: "Top Up", value: "TOPUP" },
    { label: "Transfer", value: "TRANSFER" },
    { label: "Transaction", value: "TRANSACTION" },
  ]);

  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf("month").toDate(),
    moment().endOf("month").toDate(),
  ]);

  const total_page = Math.ceil(fraudlist.total / limit);
  const toast = useToast();
  const [active_tab, setActiveTab] = useState<ActivitesTabType>();

  const getFraudList = useCallback(async () => {
    if (range_date.length < 2) {
      return;
    }
    setLoading(true);

    const params = {
      limit,
      offset: page * limit,
      start_date: moment(range_date[0]).format("YYYY-MM-DD"),
      end_date: moment(range_date[1]).format("YYYY-MM-DD"),
      identifier_id: queryName,
      merchant_id: queryMerchant,
      channel_name: queryChannel,
      type: queryType,
    };

    try {
      const response = await axios.get("/watchlist-fraud", { params });
      setFraudList(response.data);
      if (response.data.data.length === 0) {
        toast({
          description: "Data tidak ditemukan atau tidak ada transaksi",
          ...defaultErrorToastProps,
        });
      }
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
      setIsLoadedDataInit(true);
    }
  }, [
    limit,
    page,
    queryName,
    queryChannel,
    queryMerchant,
    toast,
    queryType,
    range_date,
  ]);

  async function exportList() {
    setLoadingDownload(true);
    if (!range_date[0] || !range_date[1]) {
      return;
    }
    if (moment(range_date[1]).diff(range_date[0], "days") >= 90) {
      toast({
        description: "Date cannot be over than 3 months",
        ...defaultErrorToastProps,
      });
      return;
    }

    try {
      const totalData = fraudlist.total ?? 0;

      if (totalData === 0) {
        console.log(process.env.LIMIT_EXPORT_DATA ?? 25000);
        toast({
          description: "No transactions found for export.",
          ...defaultErrorToastProps,
        });
        return;
      }

      modalExport?.open();
      const limitData: number | any = process.env.LIMIT_EXPORT_DATA ?? 25000;
      const totalFile = Math.ceil(totalData / limitData);

      const take = parseInt(limitData);
      let skip = 0;

      const bufferList = [];
      for (let i = 1; i <= totalFile; i++) {
        const response = await axios.get("/watchlist-fraud/export", {
          params: {
            limit: take,
            offset: skip,
            start_date: moment(range_date[0]).format("YYYY-MM-DD"),
            end_date: moment(range_date[1]).format("YYYY-MM-DD"),
            identifier_id: queryName,
            merchant_id: queryMerchant,
            channel_name: queryChannel,
            type: queryType,
          },
        });
        bufferList.push(response.data.buffer);
        skip = skip + take;
        setProgressExport((i / totalFile) * 100);
      }
      const zip = new JSZip();

      let i = 1;
      bufferList.forEach((file: any) => {
        zip.file(`WatchList Fraud Part ${i}.xlsx`, file.data);
        i = i + 1;
      });

      const content = await zip.generateAsync({ type: "blob" });
      setTimeout(() => {
        saveAs(
          content,
          `Fraud List ${moment().format("DD-MM-YYYY HH:mm:ss")}.zip`,
        );
      }, 1000);
    } catch (err: any) {
      let errorDescription = "";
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
        setProgressExport(0);
        modalExport?.close();
      }, 1000);
    }
  }

  useEffect(() => {
    getlistPaymentChannel();
    getListMerchant();
    getFraudList();
    setActiveTab(ActivitesTabType.POTENTIAL_FRAUD);
  }, []);

  useEffect(() => {
    if (isLoadedDataInit) {
      setPage(0);
      getFraudList();
    }
  }, [queryName, queryMerchant, queryChannel, queryType]);

  useEffect(() => {
    if (isLoadedDataInit) {
      getFraudList();
    }
  }, [page, limit]);

  useEffect(() => {
    if (isLoadedDataInit) {
      if (range_date.length < 2) {
        return;
      }

      const start_date = range_date[0];
      const end_date = moment(range_date[1]);
      end_date.set({ h: 23, m: 59, s: 59 });

      const diff_day = end_date.diff(start_date, "days");

      if (diff_day >= 90) {
        toast({
          description: "Date cannot over than 3 month",
          ...defaultErrorToastProps,
        });
        setPage(0);
        return;
      }

      setPage(0);
      getFraudList();
    }
  }, [range_date]);

  async function getListMerchant() {
    try {
      const response = await axios.get("/merchant/filter", {
        params: {
          limit: 1000,
          offset: 0,
          only_production: true,
          q: "",
          menu: "TRANSACTION",
        },
      });

      // setListMerchant(response.data);
      const merchants: any = response.data;
      setOptionsMerchant(
        Array.from(
          new Set(
            merchants.data.map((merchant: Merchant) => ({
              label: merchant.name,
              value: merchant.id,
            })),
          ),
        ),
      );
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    }
  }

  async function getlistPaymentChannel() {
    try {
      const response = await axios.get("/master-channel/filter?type=watchlist");
      const list_mc: MasterChannel[] = response.data;
      setOptionsChannel(
        Array.from(
          new Set(
            list_mc.map((mc: MasterChannel) => ({
              label: mc.name.toLowerCase(),
              value: mc.name.toLowerCase().includes("e-wallet")
                ? mc.name
                    .toLowerCase()
                    .replace("e-wallet", "")
                    .replace(" ", "")
                    .toLowerCase()
                : mc.name.toLowerCase(),
            })),
          ),
        ),
      );
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    }
  }

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={"column"} gap={"20px"}>
        <PageStep
          items={[
            {
              label: "Watchlist",
              href: "/main/watchlist-fraud",
            },
          ]}
        />
        <Text fontSize={"1.9em"} fontWeight={900}>
          Watchlist Fraud
        </Text>
        <Flex gap="16px" w="100%">
          <FraudCard
            title="Potential Fraud"
            count={fraudlist.counts.topUp}
            icon="/icons/potential-fraud.svg"
            color="#E47A00"
          />
          <FraudCard
            title="Transaction Fraud"
            count={fraudlist.counts.transaction}
            icon="/icons/download.svg"
            color="#48BB78"
          />
          <FraudCard
            title="Transfer Fraud"
            count={fraudlist.counts.transfer}
            icon="/icons/pesawat.svg"
            color="#E70000"
          />
        </Flex>
        <ShadowContainer p={0}>
          <Flex direction={"column"} w={"100%"} gap={"12px"}>
            <TabGeneral
              active={active_tab}
              onChange={setActiveTab}
              tabs={[
                {
                  label: "Potential Fraud",
                  key: ActivitesTabType.POTENTIAL_FRAUD,
                },
                {
                  label: "Fraud",
                  key: ActivitesTabType.FRAUD,
                },
              ]}
            />
            {active_tab === ActivitesTabType.POTENTIAL_FRAUD
              ? (
                <PotentialFraud />
              ) : (
                <Fraud />
              )
            }
          </Flex>
          {/* <Flex direction={"column"} w={"100%"} gap={"12px"}>
            <Flex p={"12px"} justify={"space-between"} align={"center"}>
              <Flex direction={"column"} gap={"16px"}>
                <Flex direction={"row"} gap={"12px"}>
                  <TableSearchFilter
                    query={queryName}
                    onQueryChange={setQueryName}
                    onDatesChange={setRangeDate}
                    dates={range_date}
                    placeholder={"Search ..."}
                    disabledDateFilter={true}
                    clearValue={queryName === ""}
                    enableTooltip={true}
                    tooltipText="Search by Identifier ID, Partner Reff, VA, or Customer Name"
                  />
                  <TableSearchFilter
                    query={queryMerchant}
                    onQueryChange={setQueryMerchant}
                    onDatesChange={setRangeDate}
                    dates={range_date}
                    enabledDropdownFilter={true}
                    placeholder={"All Merchant"}
                    options={optionsMerchant}
                    value={queryMerchant}
                    disabledDateFilter={true}
                    clearValue={queryMerchant === ""}
                  />
                  <TableSearchFilter
                    query={queryChannel}
                    onQueryChange={setQueryChannel}
                    onDatesChange={setRangeDate}
                    dates={range_date}
                    enabledDropdownFilter={true}
                    placeholder={"Payment Channel"}
                    options={optionsChannel}
                    value={queryChannel}
                    disabledDateFilter={true}
                    clearValue={queryChannel === ""}
                  />
                  <AButton
                    isLoading={loading}
                    bgColor={"white"}
                    leftIcon={
                      <img
                        src="/icons/filter-group-data.svg"
                        alt="Clear Icon"
                      />
                    }
                    onClick={() => setShowFilters(!showFilters)}
                  />
                </Flex>
                {showFilters && (
                  <Flex direction={"revert"} gap={"12px"}>
                    <TableSearchFilter
                      query={queryType}
                      onQueryChange={setQueryType}
                      onDatesChange={setRangeDate}
                      dates={range_date}
                      enabledDropdownFilter={true}
                      placeholder={"All type"}
                      options={optionsStatus}
                      value={queryType}
                      clearValue={queryType === ""}
                    />
                  </Flex>
                )}
              </Flex>
              <Flex>
                <AButton
                  isLoading={loading}
                  onClick={exportList}
                  bgColor={"white"}
                  color={"#2394E5"}
                  borderWidth={"1px"}
                  borderColor={"#2394E5"}
                  ml={2}
                >
                  Export
                </AButton>
              </Flex>
            </Flex>
            <Flex
              borderRadius={"12px"}
              bg={"#FFF"}
              direction={"column"}
              gap={"12px"}
            >
              <XTable
                loading={loading}
                data={{
                  onRowClick(fl: FraudList) {
                    router.push(`/main/watchlist-fraud/${fl.id}`);
                  },
                  header: [
                    {
                      label: "ID Trx",
                      key: "id",
                      renderValue(fl: FraudList) {
                        switch (fl.type) {
                          case "TRANSACTION" as type.TRANSACTION:
                            return fl?.identifier_id ?? "-";
                          case "TRANSFER" as type.TRANSFER:
                            return fl?.merchant_reff ?? "-";
                          case "TOPUP" as type.TOPUP:
                            return fl?.payment_reff ?? "-";
                          default:
                            return "-";
                        }
                      },
                    },
                    {
                      label: "Partner Reff",
                      key: "partner_reff",
                      renderValue(fl: FraudList) {
                        return fl?.partner_reff ?? "-";
                      },
                    },
                    {
                      label: "Payment Type",
                      key: "payment_type",
                      renderValue(fl: FraudList) {
                        if (fl.account_number !== "") {
                          return fl.channel + " - " + fl.account_number;
                        } else {
                          return fl.channel;
                        }
                      },
                    },
                    {
                      label: "Type",
                      key: "type",
                      renderValue(fl: FraudList) {
                        return fl?.type ?? "-";
                      },
                    },
                    {
                      label: "Merchant Name",
                      key: "merchant_name",
                      renderValue(fl: FraudList) {
                        return fl?.merchant?.name ?? "-";
                      },
                    },
                    {
                      label: "Customer Name",
                      key: "customer_name",
                      renderValue(fl: FraudList) {
                        return fl?.customer_name ?? "-";
                      },
                    },
                    {
                      label: "Suspected Fraud at",
                      key: "suspected_fraud_at",
                      renderValue(fl: FraudList) {
                        return moment(fl?.created_at).format(
                          "DD MMM YYYY HH:mm:ss",
                        );
                      },
                    },
                    {
                      label: "Payment Gateway",
                      key: "payment_gateway",
                      renderValue(fl: FraudList) {
                        return fl?.pg_name ?? "-";
                      },
                    },
                    {
                      label: "Description",
                      key: "description",
                      renderValue(fl: FraudList) {
                        const description = fl?.description || "-";
                        return description.length > 100
                          ? `${description.substring(0, 100)}...`
                          : description;
                      },
                    },
                  ],
                  data: fraudlist.data,
                }}
              />
              <Flex p={"12px 18px"}>
                <Pagination
                  page={page}
                  numberOfPages={total_page}
                  limit={limit}
                  onLimitChange={setLimit}
                  onPageChange={setPage}
                />
              </Flex>
            </Flex>
          </Flex> */}
        </ShadowContainer>
      </Flex>
      <ModalExportLoading
        setOnModalReady={setModalExport}
        progressExport={progressExport}
      />
    </TemplateAuth>
  );
}
