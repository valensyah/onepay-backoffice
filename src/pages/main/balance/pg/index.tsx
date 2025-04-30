import { AButton } from "@/components/button/AButton";
import { currencyFormatter } from "@/components/input-number";
import { PageStep } from "@/components/page-step/PageStep";
import { Pagination } from "@/components/pagination/Pagination";
import { ShadowContainer } from "@/components/shadow-container/ShadowContainer";
import { TableSearchFilter } from "@/components/table-search-filter/TableSearchFilter";
import { XTable } from "@/components/table/XTable";
import { TemplateAuth } from "@/template-auth";
import { defaultErrorToastProps, openExcelBuffer } from "@/util";
import axios from "axios";
import { Flex, Text, useToast, Link, Badge } from "@chakra-ui/react";
import moment from "moment";
import { useCallback, useEffect, useState } from "react";
import { generateGetServerSideProps, WithAdminPageProps } from "../../../../../cookies.util";
import { BalanceCard } from "@/components/balance-card/BalanceCard";
import { ModalExportLoading } from "@/components/modal/ModalExportLoading";
import { OnModalReady } from "@/components/modal/ModalInfo";
import JSZip from "jszip";
import saveAs from "file-saver";
import FieldInfo from "@/components/field-info/FieldInfo";

export const getServerSideProps = generateGetServerSideProps("Daftar Multi Biller Channel");

interface Options {
  label: string;
  value: string;
}

interface PGData {
  balance_data: {
    message: string;
    availableBalance: number;
    totalAvailableBalance?: number;
    holdBalance: number;
    accountInfos?: {
      amount?: {
        value: number;
        currency: string;
      }
    }
  };
  name: string;
  pg_code: string;
  pg_id: string;
  status: string;
  index: number;
}

interface BalancePG {
  data: PGData[];
  message: string;
}

export default function (props: WithAdminPageProps) {
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [availablePgs, setAvailablePgs] = useState<BalancePG>({
    data: [],
    message: "",
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [optionPg, setOptionPg] = useState<Options>({
    label: "All PG",
    value: "",
  });
  const [range_date, setRangeDate] = useState<Date[]>([moment().startOf("month").toDate(), moment().endOf("month").toDate()]);
  const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
  const [progressExport, setProgressExport] = useState<number>(0);
  const total_page = Math.ceil(availablePgs.data.length / limit);
  const toast = useToast();

  const totalAvailableBalance = availablePgs.data.reduce((acc, curr) => acc + (curr.balance_data?.availableBalance || 0), 0);
  const totalPendingBalance = availablePgs.data.reduce((acc, curr) => acc + (curr.balance_data?.holdBalance || 0), 0);
  const options = availablePgs.data.map((item: PGData) => ({ label: item.name, value: item.pg_code })) ?? [];

  const handleFilterChange = (el: string) => {
    const data = availablePgs.data.find((item: PGData) => item.pg_code === el);

    if (data) {
      setOptionPg({
        label: data.name,
        value: data.pg_code,
      });
      return;
    }

    setOptionPg({
      label: "All PG",
      value: "",
    });
  };

  const getMerchantAvailableBalance = useCallback(async () => {
    setLoading(true);

    const params = {
      limit,
      offset: page * limit,
      pg_code: optionPg.value ?? undefined,
    };

    try {
      const { data } = await axios.get("/balance/pg", { params });
      const newData = data.data.data.length > 0 ? data.data.data.map((item: PGData, i: number) => ({ ...item, index: i })) : [];
      setAvailablePgs({ data: newData, message: data.data.message });

      if (data.data.data.length === 0) {
        toast({
          description: "Data tidak ditemukan atau tidak ada PG",
          ...defaultErrorToastProps,
        });
      }
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }, [limit, page, optionPg, toast]);

  const exportList = async () => {
    setLoading(true);

    try {
      if (availablePgs.data.length === 0) {
        toast({
          description: "No PG found for export.",
          ...defaultErrorToastProps,
        });
      }
      modalExport?.open();
      const limitData: number | any = process.env.LIMIT_EXPORT_DATA ?? 2;
      const totalFile = Math.ceil(availablePgs.data.length / limitData);

      const take = parseInt(limitData);
      let skip = 0;

      const bufferList = [];

      for (let i = 1; i <= totalFile; i++) {
        const data = await axios.get("/balance/pg/export", {
          params: {
            limit: take,
            offset: skip,
            pg_code: optionPg.value ?? undefined,
          },
        });
        bufferList.push(data.data.buffer);
        skip = skip + take;
        setProgressExport((i / totalFile) * 100);
      }

      const zip = new JSZip();

      let i = 1;
      bufferList.forEach((file: any) => {
        zip.file(`PG Balance List Part ${i}.xlsx`, file.data);
        i = i + 1;
      });

      const content = await zip.generateAsync({ type: "blob" });
      setTimeout(() => {
        saveAs(content, `Merchant Balance List ${moment().format("DD-MM-YYYY HH-mm-ss")}.zip`);
      }, 1000);
    } catch (err: any) {
      let errorDescription = "";
      if (err.response.data instanceof ArrayBuffer) {
        const decodedString = new TextDecoder().decode(new Uint8Array(err.response.data));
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
  };

  useEffect(() => {
    getMerchantAvailableBalance();
  }, [getMerchantAvailableBalance, optionPg]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex
        direction={"column"}
        gap={"20px"}
      >
        <PageStep
          items={[
            {
              label: "Multi Biller",
              href: "/main",
            },
            {
              label: "PG Balance",
              href: "/main/balance/pg",
            },
          ]}
        />
        <Flex justify={"space-between"}>
          <Text
            fontSize={"1.9em"}
            fontWeight={900}
          >
            PG Balance
          </Text>
        </Flex>
        <FieldInfo text="Total Available and Pending Balance Volume. This balance information is retrieved from each biller or payment gateway API" />
        <ShadowContainer p={5}>
          <Flex
            direction={"row"}
            gap={6}
            justifyContent={"center"}
            alignItems={"center"}
            w={"100%"}
          >
            <BalanceCard
              title="Available PG Balance"
              amount={totalAvailableBalance}
              infoText="Total available balance from all payment gateway"
            />
            <BalanceCard
              title="Pending PG Balance"
              amount={totalPendingBalance}
              color="#1890FF"
              infoText="Total pending balance from all payment gateway"
            />
          </Flex>
        </ShadowContainer>
        <ShadowContainer p={5}>
          <Flex
            w={"100%"}
            gap={"12px"}
            justifyContent={"space-between"}
          >
            <TableSearchFilter
              query={optionPg.label}
              onQueryChange={handleFilterChange}
              onDatesChange={setRangeDate}
              dates={range_date}
              enabledDropdownFilter={true}
              placeholder={"All PG"}
              options={options}
              disabledDateFilter={true}
              clearValue={optionPg.value === ""}
            />
            <AButton
              isLoading={loading}
              onClick={exportList}
              bgColor={"white"}
              color={"#2394E5"}
              borderWidth={"1px"}
              borderColor={"#2394E5"}
            >
              Export
            </AButton>
          </Flex>
        </ShadowContainer>
        <ShadowContainer p={0}>
          <Flex
            direction={"column"}
            w={"100%"}
            gap={"12px"}
          >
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
                      label: "No",
                      key: "id",
                      renderValue(item: PGData) {
                        return item?.index;
                      },
                    },
                    {
                      label: "PG Name",
                      key: "pg_name",
                      renderValue(item: PGData) {
                        return item?.name;
                      },
                    },
                    {
                      label: "Available Balance PG",
                      key: "available_balance_pg",
                      renderValue(item: PGData) {
                        return item?.balance_data?.availableBalance || item?.balance_data?.totalAvailableBalance || item?.balance_data?.accountInfos?.amount?.value || 0;
                      },
                    },
                    {
                      label: "Pending Balance PG",
                      key: "pending_balance_pg",
                      renderValue(item: PGData) {
                        return item?.balance_data?.holdBalance ?? 0;
                      },
                    },
                  ],
                  data: availablePgs.data,
                }}
              />
              <Flex p={"12px 18px"}>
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
