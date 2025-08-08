import { AButton } from "@/components/button/AButton";
import { currencyFormatter } from "@/components/input-number";
import { PageStep } from "@/components/page-step/PageStep";
import { Pagination } from "@/components/pagination/Pagination";
import { ShadowContainer } from "@/components/shadow-container/ShadowContainer";
import { TableSearchFilter } from "@/components/table-search-filter/TableSearchFilter";
import { XTable } from "@/components/table/XTable";
import { TemplateAuth } from "@/template-auth";
import { defaultErrorToastProps, IPagination } from "@/util";
import { Badge, Flex, Text, useToast } from "@chakra-ui/react";
import axios from "axios";
import moment from "moment";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from "../../../../../cookies.util";
import { HistoryBalance } from "data-design/src/entity/HistoryBalance.entity";
import { OptionData } from "@/components/form/interface";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import JSZip from "jszip";
import saveAs from "file-saver";
import { ModalInfo, OnModalReady } from "@/components/modal/ModalInfo";
import { ModalExportLoading } from "@/components/modal/ModalExportLoading";

export const getServerSideProps = generateGetServerSideProps(
  "History Merchant Balance",
);

export default function (props: WithAdminPageProps) {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const router = useRouter();
  const { id } = router.query;
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [dataMerchant, setDataMerchant] = useState<Merchant>();
  const [available_balance, setAvailableBalance] = useState<
    IPagination<HistoryBalance>
  >({
    total: 0,
    data: [],
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [queryType, setQueryType] = useState<string>("");
  const [query, setQuery] = useState<string>("");
  // const [optionsType, setOptionType] = useState<
  //   { label: string; value: string }[]
  // >([]);

  const [typeOption] = useState<OptionData[]>([
    {
      label: "CASH_IN",
      value: "CASH_IN",
    },
    {
      label: "CASH_OUT",
      value: "CASH_OUT",
    },
    {
      label: "REFUND",
      value: "REFUND",
    },
    {
      label: "CASHBACK",
      value: "CASHBACK",
    },
    {
      label: "CORRECTION",
      value: "CORRECTION",
    },
  ]);

  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf("month").toDate(),
    moment().endOf("month").toDate(),
  ]);

  const total_page = Math.ceil(available_balance.total / limit);
  const toast = useToast();

  const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
  const [progressExport, setProgressExport] = useState<number>(0);

  async function getDataMerchant() {
    setLoading(true);
    const params = {
      menu: "BALANCE_HISTORY",
    };

    try {
      const response = await axios.get(`/merchant/${id}`, {
        params,
      });
      setDataMerchant(response.data);
    } catch (err: any) {
      toast({
        ...defaultErrorToastProps,
        title: "Error Get Data",
        description: err.response.data.toString(),
      });
    } finally {
      setLoading(false);
    }
  }

  async function getMerchantAvailableBalance() {
    setLoading(true);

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

    const params = {
      source: queryType,
      reff: query,
      limit,
      offset: page * limit,
      merchant_id: id,
      start_date: moment(range_date[0]).format("YYYY-MM-DD"),
      end_date: moment(range_date[1]).format("YYYY-MM-DD"),
    };

    try {
      const response = await axios.get("/balance/history", {
        params,
      });
      if (response.data.data.length === 0) {
        toast({
          ...defaultErrorToastProps,
          title: "Error",
          description: "Balance History Kosong untuk Merchant ini",
        });
      }
      setAvailableBalance(response.data);
    } catch (err: any) {
      toast({
        ...defaultErrorToastProps,
        title: "Error Get Data",
        description: err.response.data.toString(),
      });
    } finally {
      setLoading(false);
      setIsLoadedDataInit(true);
    }
  }

  async function exportList() {
    setLoading(true);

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
      if (available_balance.total === 0) {
        toast({
          description: "No transactions found for export.",
          ...defaultErrorToastProps,
        });
      }

      modalExport?.open();
      const limitData: number | any = process.env.LIMIT_EXPORT_DATA ?? 2;
      const totalFile = Math.ceil(available_balance.total / limitData);

      const take = parseInt(limitData);
      let skip = 0;

      const bufferList = [];

      for (let i = 1; i <= totalFile; i++) {
        const data = await axios.get("/balance/history/export", {
          params: {
            source: queryType,
            reff: query,
            limit: take,
            offset: skip,
            merchant_id: id,
            start_date: moment(range_date[0]).format("YYYY-MM-DD"),
            end_date: moment(range_date[1]).format("YYYY-MM-DD"),
          },
        });
        bufferList.push(data.data.buffer);
        skip = skip + take;
        setProgressExport((i / totalFile) * 100);
      }
      const zip = new JSZip();

      let i = 1;
      bufferList.forEach((file: any) => {
        zip.file(
          `History Balance ${dataMerchant?.name} List Part ${i}.xlsx`,
          file.data,
        );
        i = i + 1;
      });

      const content = await zip.generateAsync({ type: "blob" });
      setTimeout(() => {
        saveAs(
          content,
          `History Balance ${dataMerchant?.name} List ${moment().format(
            "DD-MM-YYYY HH-mm-ss",
          )}.zip`,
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
    getDataMerchant();
    getMerchantAvailableBalance();
  }, []);

  useEffect(() => {
    if (isLoadedDataInit) {
      getMerchantAvailableBalance();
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
      getMerchantAvailableBalance();
    }
  }, [query, queryType, range_date]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={"column"} gap={"20px"}>
        <PageStep
          items={[
            {
              label: "Balance",
              href: "/main/",
            },
            {
              label: "History",
              href: "/main/balance/merchant",
            },
            {
              label: `${dataMerchant?.name}`,
              href: `/main/balance/history/${id}`,
            },
          ]}
        />
        <Flex justify={"space-between"}>
          <Text fontSize={"1.9em"} fontWeight={900}>
            History Merchant Balance
          </Text>
        </Flex>
        <ShadowContainer p={0}>
          <Flex direction={"column"} w={"100%"} gap={"12px"}>
            <Flex p={"12px"} justify={"space-between"} align={"center"}>
              <Flex direction={"column"} gap={"16px"}>
                <Flex direction={"row"} gap={"12px"}>
                  <TableSearchFilter
                    query={query}
                    onQueryChange={setQuery}
                    onDatesChange={setRangeDate}
                    dates={range_date}
                    placeholder={"Search ID, Reff"}
                    disabledDateFilter={true}
                  />
                  <TableSearchFilter
                    query={queryType}
                    onQueryChange={setQueryType}
                    onDatesChange={setRangeDate}
                    dates={range_date}
                    enabledDropdownFilter={true}
                    placeholder={"Type"}
                    options={typeOption}
                    clearValue={queryType === ""}
                  />
                </Flex>
              </Flex>
              <Flex gap={"12px"}>
                <AButton
                  isLoading={loading}
                  onClick={exportList}
                  bgColor={"white"}
                  color={"#E70000"}
                  borderWidth={"1px"}
                  borderColor={"#E70000"}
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
                  header: [
                    {
                      label: "Identifier Id",
                      key: "id",
                      renderValue(bhst: HistoryBalance) {
                        return bhst?.identifier_id ? bhst?.identifier_id : "-";
                      },
                    },
                    {
                      label: "Merchant Reff",
                      key: "merchant_reff",
                      renderValue(bhst: HistoryBalance) {
                        return bhst?.merchant_reff ? bhst?.merchant_reff : "-";
                      },
                    },
                    {
                      label: "Transaction Time",
                      key: "time",
                      renderValue(bhst: HistoryBalance) {
                        return moment(bhst?.created_at).format(
                          "DD/MM/YYYY HH:mm",
                        );
                      },
                    },
                    {
                      label: "Type",
                      key: "type",
                      renderValue: (bhst: HistoryBalance) => {
                        let colorScheme = "green";
                        if (bhst?.source === "CASH_OUT") {
                          colorScheme = "red";
                        } else if (bhst?.source === "REFUND") {
                          colorScheme = "grey";
                        } else if (bhst?.source === "CASHBACK") {
                          colorScheme = "purple";
                        } else if (bhst?.source === "CORRECTION") {
                          colorScheme = "orange";
                        }

                        return (
                          <Badge colorScheme={colorScheme}>
                            {bhst?.source ? bhst.source : "CASH_IN"}
                          </Badge>
                        );
                      },
                    },
                    {
                      label: "Current Balance",
                      key: "current_balance",
                      renderValue(bhst: HistoryBalance) {
                        return currencyFormatter.format(bhst?.current_balance);
                      },
                    },
                    {
                      label: "Balance In/Out",
                      key: "balance_in_out",
                      renderValue(bhst: HistoryBalance) {
                        let colorScheme = "green";
                        let sign = "+";
                        if (bhst?.source === "CASH_OUT") {
                          colorScheme = "red";
                          sign = "-";
                        } else if (bhst?.source === "REFUND") {
                          colorScheme = "grey";
                          sign = "⏎";
                        } else if (bhst?.identifier_id?.includes("DEBIT")) {
                          colorScheme = "red";
                          sign = "-"
                        }

                        return (
                          <Text color={colorScheme}>
                            {sign}{" "}
                            {currencyFormatter.format(bhst?.amount_final)}
                          </Text>
                        );
                      },
                    },
                    {
                      label: "Balance Last Update",
                      key: "balance_last_update",
                      renderValue(bhst: HistoryBalance) {
                        const balanceLastUpdate = Number(bhst?.last_balance);

                        if (bhst?.source === "CASH_IN") {
                          balanceLastUpdate;
                        } else if (bhst?.source === "CASH_OUT") {
                          balanceLastUpdate;
                        }

                        return currencyFormatter.format(balanceLastUpdate);
                      },
                    },
                    {
                      label: "Partner Reff",
                      key: "action",
                      renderValue(bhst: HistoryBalance) {
                        return bhst?.partner_reff ? bhst?.partner_reff : "-";
                      },
                    },
                    {
                      label: "Description",
                      key: "desc",
                      renderValue(bhst: HistoryBalance) {
                        return bhst?.description ?? "-"
                      }
                    }
                  ],
                  data: available_balance.data,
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
