import { AButton } from "@/components/button/AButton";
import { currencyFormatter } from "@/components/input-number";
import { PageStep } from "@/components/page-step/PageStep";
import { Pagination } from "@/components/pagination/Pagination";
import { ShadowContainer } from "@/components/shadow-container/ShadowContainer";
import { TableSearchFilter } from "@/components/table-search-filter/TableSearchFilter";
import { XTable } from "@/components/table/XTable";
import { TemplateAuth } from "@/template-auth";
import {
  defaultErrorToastProps,
  defaultSuccessToastProps,
  IPagination,
} from "@/util";
import {
  Badge,
  Box,
  Button,
  Flex,
  FormControl,
  Image,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalOverlay,
  Portal,
  Tag,
  Text,
  Tooltip,
  useDisclosure,
  useToast,
  Code
} from "@chakra-ui/react";
import axios from "axios";
import { SendMoneyTransaction as Trx } from "data-design/src/entity/SendMoneyTransaction.entity";
import { CoreLog } from "data-design/src/entity/CoreLog.entity";
import moment from "moment";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from "../../../../../cookies.util";
import { OptionData } from "@/components/form/interface";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { XForm } from "@/components/form/XForm";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { Type } from "data-design/src/entity/AssignPaymentMethod.entity";
import { ModalExportLoading } from "@/components/modal/ModalExportLoading";
import { OnModalReady } from "@/components/modal/ModalInfo";
import { Transaction } from "data-design/src/entity/Transaction.entity";
import { ChakraJsonDisplay } from "@/components/json/json-formatter";

export const getServerSideProps = generateGetServerSideProps(
  "Daftar Transaksi Transfer"
);

export namespace SendMoneyTransactionData {
  export interface SummaryTransfer {
    total: number;
    volume: number;
  }
}

interface SendMoneyTransaction extends Trx {}

export default function (props: WithAdminPageProps) {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const router = useRouter();
  const { type } = router.query;
  const [loading_download, setLoadingDownload] = useState<boolean>(false);
  const [loading_log_status, setLoadingLogStatus] = useState<boolean>(false);

  const [callback_url, setCallbackUrl] = useState<string>("");
  const [description_fraud, setDescriptionFraud] = useState<string>("");
  const [transaction, setTransaction] = useState<SendMoneyTransaction>(
    {} as any
  );
  const [core_log, setCoreLog] = useState<IPagination<CoreLog>>({
    total: 0,
    data: [],
  });

  const [loading_update_status, setLoadingUpdateStatus] =
    useState<boolean>(false);
  const [loading_resend_webhook, setLoadingResendWebhook] =
    useState<boolean>(false);
  const [loading_update_fraud, setLoadingUpdateFraud] =
    useState<boolean>(false);

  const modalResend = useDisclosure();
  const modalUpdate = useDisclosure();
  const modalFraud = useDisclosure();
  const modalLog = useDisclosure();

  const [loading, setLoading] = useState<boolean>(false);
  const [list_transaction, setListTransaction] = useState<
    IPagination<SendMoneyTransaction>
  >({
    total: 0,
    data: [],
  });
  const [list_merchant, setListMerchant] = useState<
    IPagination<SendMoneyTransaction>
  >({
    total: 0,
    data: [],
  });
  const [summary, setSummary] =
    useState<SendMoneyTransactionData.SummaryTransfer>({
      total: 0,
      volume: 0,
    });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [q, setQ] = useState<string>("");
  const [queryBank, setQueryBank] = useState<string>("");
  const [queryStatus, setQueryStatus] = useState<string>("");
  const [querymerchantName, setQueryMerchantName] = useState<string>("");
  const [queryPg, setQueryPg] = useState<string>("");
  const [optionsBank, setOptionsBank] = useState<
    { label: string; value: string }[]
  >([]);
  const [pg, setPg] = useState<string>("");
  const [pgList, setPGList] = useState<any>([]);

  const handlePgId = (newQuery: string) => {
    setPg(newQuery);
  };

  const handleQueryChange = (newQuery: string) => {
    setQ(newQuery.trim());
  };
  const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
  const [progressExport, setProgressExport] = useState<number>(0);
  const [optionsStatus] = useState<OptionData[]>([
    {
      label: "ON_PROCESS",
      value: "ON_PROCESS",
    },
    {
      label: "FAILED",
      value: "FAILED",
    },
    {
      label: "SUCCESS",
      value: "SUCCESS",
    },
  ]);

  const [optionsMerchant, setOptionsMerchant] = useState<
    { label: string; value: string }[]
  >([]);
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf("month").toDate(),
    moment().endOf("month").toDate(),
  ]);
  const total_page = Math.ceil(list_transaction.total / limit);
  const toast = useToast();

  const FRAUD_VARIABLE = {
    UP: 95,
    DOWN: 75,
  };

  async function getListTransaction() {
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
      limit,
      offset: page * limit,
      start_date: moment(range_date[0]).format("YYYY-MM-DD"),
      end_date: moment(range_date[1]).format("YYYY-MM-DD"),
      account_name: q,
      merchant_name: querymerchantName,
      status: queryStatus,
      bank_name: queryBank,
      pg_name: pg,
    };

    try {
      const response = await axios.get("/send-money", { params });
      setListTransaction(response.data);
      if (response.data.data.length === 0) {
        toast({
          description: "Data tidak ditemukan atau tidak ada transaksi",
          ...defaultErrorToastProps,
        });
      }
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoading(false);
      setIsLoadedDataInit(true);
    }
  }

  async function showLogStatus(transaction: SendMoneyTransaction) {
    setLoadingLogStatus(true);
    try {
      const params = {
        limit,
        offset: page * limit,
        merchant_id: transaction.merchant.id,
        q: transaction.partner_reff,
      };

      const response = await axios.get("/core-log", { params });
      const logItems = response.data;

      setCoreLog(logItems);
      if (response.data.data.length === 0) {
        toast({
          description: "Data tidak ditemukan atau tidak ada transaksi",
          ...defaultErrorToastProps,
        });
      }
      setTransaction(transaction);
      modalLog.onOpen();
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingLogStatus(false);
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
      if (list_transaction.total === 0) {
        toast({
          description: "No transactions found for export.",
          ...defaultErrorToastProps,
        });
      }
      modalExport?.open();
      const limitData: number | any = process.env.LIMIT_EXPORT_DATA ?? 1000;
      const totalFile = Math.ceil(list_transaction.total / limitData);

      const take = parseInt(limitData);
      let skip = 0;

      const bufferList = [];

      for (let i = 1; i <= totalFile; i++) {
        const data = await axios.get("/send-money/export", {
          params: {
            offset: skip,
            limit: take,
            start_date: moment(range_date[0]).format("YYYY-MM-DD"),
            end_date: moment(range_date[1]).format("YYYY-MM-DD"),
            merchant_name: querymerchantName,
            status: queryStatus,
            bank_name: queryBank,
            pg_name: pg,
          },
        });

        bufferList.push(data.data.buffer);
        skip += take;
        setProgressExport((i / totalFile) * 100);
      }

      const zip = new JSZip();

      let i = 1;
      bufferList.forEach((file: any) => {
        zip.file(`Transfer List Part ${i}.xlsx`, file.data);
        i = i + 1;
      });

      const content = await zip.generateAsync({ type: "blob" });
      setTimeout(() => {
        saveAs(
          content,
          `Transfer List ${moment().format("DD-MM-YYYY HH-mm-ss")}.zip`
        );
      }, 1000);
    } catch (err: any) {
      let errorDescription = "";
      if (err.response.data instanceof ArrayBuffer) {
        const decodedString = new TextDecoder().decode(
          new Uint8Array(err.response.data)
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

  async function getListMerchant() {
    try {
      const response = await axios.get("/merchant", {
        params: {
          limit: 1000,
          offset: 0,
          only_production: true,
          q: "",
          menu: "TRANSFER",
        },
      });

      const merchants: any = response.data;
      setOptionsMerchant(
        Array.from(
          new Set(
            merchants.data.map((merchant: Merchant) => ({
              label: merchant.name,
              value: merchant.name,
            }))
          )
        )
      );
    } catch (err: any) {
      toast({
        description: err.toString(),
        ...defaultErrorToastProps,
      });
    }
  }

  async function updateStatusTransaction(transaction: SendMoneyTransaction) {
    setLoadingUpdateStatus(true);
    try {
      await axios.put(`/check-status/transfer/${transaction.id}`, {
        callback_url: callback_url,
        merchant_id: transaction.merchant.id,
      });
      toast({
        description: "Update Status Success",
        ...defaultSuccessToastProps,
      });
      modalUpdate.onClose();
      getListTransaction();
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingUpdateStatus(false);
    }
  }

  async function resendWebhookTransaction(transaction: SendMoneyTransaction) {
    setLoadingResendWebhook(true);
    try {
      await axios.put(`/resend-webhook/transfer/${transaction.id}`, {
        callback_url: callback_url,
        merchant_id: transaction.merchant.id,
      });
      toast({
        description: "Resend Webhook Success",
        ...defaultSuccessToastProps,
      });
      modalResend.onClose();
      getListTransaction();
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingResendWebhook(false);
    }
  }

  async function updateStatusFraud(transaction: SendMoneyTransaction) {
    setLoadingUpdateFraud(true);
    try {
      await axios.put(`/insert-fraud-list/${transaction.id}`, {
        description_fraud: description_fraud,
        merchant_id: transaction.merchant.id,
      });
      toast({
        description: "Insert Fraud Success",
        ...defaultSuccessToastProps,
      });
      modalFraud.onClose();
      getListTransaction();
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingUpdateFraud(false);
    }
  }

  async function getListPG() {
    try {
      const response = await axios.get("/master-pg");
      const options = response.data.map((item: { id: 0; name: "" }) => {
        return { label: item.name, value: item.name };
      });
      setPGList(options);
      if (response.data.length === 0) {
        toast({
          description: "Data list PG tidak ditemukan atau tidak ada transaksi",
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
  }

  useEffect(() => {
    getListMerchant();
    getListTransaction();
    getListPG();
  }, []);

  useEffect(() => {
    if (isLoadedDataInit) {
      getListTransaction();
    }
  }, [page, limit]);

  useEffect(() => {
    if (isLoadedDataInit) {
      setPage(0);
      getListTransaction();
    }
  }, [q, queryBank, queryStatus, querymerchantName, pg]);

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
        setListTransaction({
          total: 0,
          data: [],
        });
        setSummary({
          total: 0,
          volume: 0,
        });
        return;
      }

      setPage(0);
      getListTransaction();
    }
  }, [range_date]);

  useEffect(() => {
    setOptionsBank(
      Array.from(
        new Set(
          list_transaction.data.map(
            (trx: SendMoneyTransaction) =>
              trx.pra_disburse?.assign_payment_method.channel.name
          )
        )
      ).map((bank_name) => ({ label: bank_name, value: bank_name }))
    );
  }, [list_transaction]);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={"column"} gap={"20px"}>
        <PageStep
          items={[
            {
              label: "Send Money",
              href: "/main",
            },
            {
              label: "History Transfer",
              href: "/main/saldo/transfer",
            },
          ]}
        />
        <Flex justify={"space-between"}>
          <Text fontSize={"1.9em"} fontWeight={900}>
            Histori Transfer Merchant
          </Text>
          <Portal>
            {modalResendWebhook(transaction)}
            {modalUpdateStatus(transaction)}
            {modalUpdateFraud(transaction)}
            {modalLogStatus(transaction)}
          </Portal>
        </Flex>
        <ShadowContainer p={0}>
          <Flex direction={"column"} w={"100%"} gap={"12px"}>
            <Flex p={"12px"} justify={"space-between"} align={"center"}>
              <Flex direction={"column"} gap={"16px"}>
                <Flex direction={"row"} gap={"12px"}>
                  <TableSearchFilter
                    query={q}
                    onQueryChange={handleQueryChange}
                    onDatesChange={setRangeDate}
                    dates={range_date}
                    placeholder={"Search by name, reff"}
                    disabledDateFilter={true}
                    clearValue={q === ""}
                  />
                  <TableSearchFilter
                    query={querymerchantName}
                    onQueryChange={setQueryMerchantName}
                    onDatesChange={setRangeDate}
                    dates={range_date}
                    enabledDropdownFilter={true}
                    placeholder={"All Merchant"}
                    options={optionsMerchant}
                    disabledDateFilter={true}
                    clearValue={querymerchantName === ""}
                  />
                  <TableSearchFilter
                    query={queryStatus}
                    onQueryChange={setQueryStatus}
                    onDatesChange={setRangeDate}
                    dates={range_date}
                    enabledDropdownFilter={true}
                    placeholder={"All Status"}
                    options={optionsStatus}
                    disabledDateFilter={true}
                    clearValue={queryStatus === ""}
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
                      query={pg}
                      onQueryChange={handlePgId}
                      onDatesChange={setRangeDate}
                      dates={range_date}
                      enabledDropdownFilter={true}
                      placeholder={"Search by PG"}
                      options={pgList}
                      disabledDateFilter={true}
                      clearValue={pg === ""}
                    />
                    <TableSearchFilter
                      query={queryBank}
                      onQueryChange={setQueryBank}
                      onDatesChange={setRangeDate}
                      dates={range_date}
                      enabledDropdownFilter={true}
                      placeholder={"Payment Channel"}
                      options={optionsBank}
                      clearValue={queryBank === ""}
                    />
                  </Flex>
                )}
              </Flex>
              <Flex gap={"12px"}>
                {queryBank && queryStatus && q && querymerchantName && (
                  <AButton
                    onClick={() => {
                      setQ("");
                      setQueryStatus(""); // replace with the initial value of range_date
                      setQueryBank("");
                      setQueryMerchantName(""); // replace with the initial value of queryBank
                    }}
                    bgColor={"white"}
                    color={"#2394E5"}
                    borderWidth={"1px"}
                    borderColor={"#2394E5"}
                  >
                    Clear All Query
                  </AButton>
                )}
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
                  onRowClick(row: SendMoneyTransaction) {
                    window.location.href = `/main/saldo/transfer/${row.id}`;
                  },
                  header: [
                    {
                      label: "Created at",
                      key: "transaction_date",
                      renderValue(trx: SendMoneyTransaction) {
                        return moment(trx.created_at).format(
                          "DD/MM/YYYY HH:mm"
                        );
                      },
                    },
                    {
                      label: "Transaction ID",
                      key: "id",
                      renderValue(trx: SendMoneyTransaction) {
                        return trx.id;
                      },
                    },
                    {
                      label: "Fraud Status",
                      key: "id",
                      renderValue(trx: SendMoneyTransaction) {
                        return trx.fraud_status === "NORMAL" ? (
                          <Badge colorScheme="green">Normal</Badge>
                        ) : trx.fraud_status === "FRAUD_DETECTED" ? (
                          <Badge colorScheme="red">Fraud Detected</Badge>
                        ) : (
                          <Badge colorScheme="green">-</Badge>
                        );
                      },
                    },
                    {
                      label: "Merchant Reff",
                      key: "merchant_ref",
                      renderValue(trx: SendMoneyTransaction) {
                        return trx.merchant_reff;
                      },
                    },
                    {
                      label: "Partner Reff",
                      key: "partner_reff",
                      renderValue(trx: SendMoneyTransaction) {
                        return trx.partner_reff;
                      },
                    },
                    {
                      label: "Reference ID",
                      key: "referenceNoThirdParty",
                      renderValue(trx: SendMoneyTransaction) {
                        return trx.referenceNoThirdParty;
                      },
                    },
                    {
                      label: "Merchant Name",
                      key: "merchant_name",
                      renderValue(trx: SendMoneyTransaction) {
                        return trx.merchant.name || "-";
                      },
                    },
                    {
                      label: "Amount Transfered",
                      key: "amount",
                      renderValue(trx: SendMoneyTransaction) {
                        return currencyFormatter.format(trx.amount);
                      },
                    },
                    {
                      label: "Fee",
                      key: "fee",
                      renderValue(trx: SendMoneyTransaction) {
                        return currencyFormatter.format(trx.fee_final);
                      },
                    },
                    {
                      label: "Additional Fee",
                      key: "additional_fee",
                      renderValue(trx: SendMoneyTransaction) {
                        return currencyFormatter.format(
                          trx.aditional_fee_final
                        );
                      },
                    },
                    {
                      label: "Fee Final",
                      key: "transfer_fee",
                      renderValue(trx: SendMoneyTransaction) {
                        return currencyFormatter.format(
                          Number(trx.fee_final) +
                            Number(trx.aditional_fee_final)
                        );
                      },
                    },
                    {
                      label: "A/N",
                      key: "account_name",
                      renderValue(trx: SendMoneyTransaction) {
                        return trx.account_name || "-";
                      },
                    },
                    {
                      label: "Status",
                      key: "status",
                      renderValue(trx: SendMoneyTransaction) {
                        return trx.status === "SUCCESS" ? (
                          <Badge colorScheme="green">Success</Badge>
                        ) : trx.status === "ON_PROCESS" ? (
                          <Badge colorScheme="yellow">On Process</Badge>
                        ) : (
                          <Badge colorScheme="red">Failed</Badge>
                        );
                      },
                    },
                    {
                      label: "Destination Bank",
                      key: "bank_name",
                      renderValue(trx: SendMoneyTransaction) {
                        return (
                          trx.pra_disburse?.assign_payment_method.channel
                            .name || "-"
                        );
                      },
                    },
                    {
                      label: "Account Number",
                      key: "account_number",
                      renderValue(trx: SendMoneyTransaction) {
                        return trx.account_number || "-";
                      },
                    },
                    {
                      label: "Payment Gateway",
                      key: "pg",
                      renderValue(trx: SendMoneyTransaction) {
                        return (
                          trx?.pg_name ||
                          trx?.pra_disburse?.assign_payment_method?.pg?.name
                        );
                      },
                    },
                    {
                      label: "Description",
                      key: "description",
                      renderValue(trx: SendMoneyTransaction) {
                        const maxLength = 50; // Set your desired max length
                        const description = trx.remark || ""; // Assuming `remark` is the field you want to display
                        // If description length is greater than maxLength, insert a line break
                        if (description.length > maxLength) {
                          const part1 = description.slice(0, maxLength);
                          const part2 = description.slice(maxLength);
                          // If you're setting this in JSX, you might need to use an array or React.Fragment
                          return (
                            <Tag>
                              {part1}
                              <br />
                              {part2}
                            </Tag> // Corrected closing tag
                          ); // Use appropriate JSX tags for line breaks
                        }
                        return <Tag>{description}</Tag>; // No need to wrap in a Tag if it's short enough
                      },
                    },
                    {
                      label: "Type",
                      key: "type",
                      renderValue(trx: SendMoneyTransaction) {
                        const type =
                          trx.pra_disburse?.assign_payment_method?.type;
                        const channel_code =
                          trx.pra_disburse?.assign_payment_method?.channel_code;
                        const channels = [
                          "OVO",
                          "GOPAY",
                          "GOPAYDRIVER",
                          "SHOPEEPAY",
                          "LINKAJA",
                          "DANA",
                          "KASPRO",
                        ];
                        if (type === Type.TRANSFER_VA) {
                          return "TRANSFER VA";
                        } else if (
                          type === Type.TRANSFER &&
                          channels.includes(channel_code)
                        ) {
                          return "TRANSFER EWALLET";
                        } else {
                          return "TRANSFER BANK";
                        }
                      },
                    },
                    {
                      label: "Action",
                      key: "action",
                      renderValue(trx: SendMoneyTransaction) {
                        if (
                          trx.status === "FAILED" &&
                          trx.fraud_status === "NORMAL"
                        ) {
                          return (
                            <Flex
                              direction={"row"} 
                              align={"center"}
                              gap={"8px"} // Slightly increased gap for visual separation
                              justify={"flex-start"}
                              minWidth={"130px"} // Ensure enough space for all icons
                              position="relative" // For proper containment
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Tooltip hasArrow label="Resend Webhook" bg="red.600">
                                <Image
                                  cursor={"pointer"}
                                  width={"22px"} 
                                  height={"22px"}
                                  src={"/icons/resend-status-transaction.svg"}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setTransaction(trx);
                                    setCallbackUrl("");
                                    modalResend.onOpen();
                                  }}
                                />
                              </Tooltip>
                              <Tooltip hasArrow label="Update Status" bg="red.600">
                                <Image
                                  cursor={"pointer"}
                                  width={"22px"}
                                  height={"22px"}
                                  src={"/icons/update-status-transaction.svg"}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setTransaction(trx);
                                    setCallbackUrl("");
                                    modalUpdate.onOpen();
                                  }}
                                />
                              </Tooltip>
                              <Tooltip hasArrow label="Update Fraud" bg="red.600">
                                <Image
                                  cursor={"pointer"}
                                  width={"22px"}
                                  height={"22px"}
                                  src={"/icons/update-status-fraud.svg"}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setTransaction(trx);
                                    setDescriptionFraud("");
                                    modalFraud.onOpen();
                                  }}
                                />
                              </Tooltip>
                              <Tooltip hasArrow label="Log Status" bg="red.600">
                                <Image
                                  cursor={"pointer"}
                                  width={"22px"}
                                  height={"22px"}
                                  src={"/icons/icon-log-status.svg"}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    showLogStatus(trx);
                                    setCallbackUrl("");
                                    modalLog.onOpen();
                                  }}
                                />
                              </Tooltip>
                            </Flex>
                          );
                        } else if (
                          trx.status === "ON_PROCESS" ||
                          trx.status === "SUCCESS"
                        ) {
                          return (
                            <Flex
                              direction={"row"} 
                              align={"center"}
                              gap={"8px"}
                              justify={"flex-start"}
                              minWidth={"60px"} // Enough width for two icons
                              position="relative"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Tooltip hasArrow label="Resend Webhook" bg="red.600">
                                <Image
                                  cursor={"pointer"}
                                  width={"22px"}
                                  height={"22px"}
                                  src={"/icons/resend-status-transaction.svg"}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setTransaction(trx);
                                    setCallbackUrl("");
                                    modalResend.onOpen();
                                  }}
                                />
                              </Tooltip>
                              <Tooltip hasArrow label="Update Status" bg="red.600">
                                <Image
                                  cursor={"pointer"}
                                  width={"22px"}
                                  height={"22px"}
                                  src={"/icons/update-status-transaction.svg"}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setTransaction(trx);
                                    setCallbackUrl("");
                                    modalUpdate.onOpen();
                                  }}
                                />
                              </Tooltip>
                            </Flex>
                          );
                        } else {
                          return (
                            <Flex
                              direction={"row"}
                              align={"center"}
                              gap={"8px"}
                              justify={"flex-start"}
                              minWidth={"30px"} // Enough for one icon
                              position="relative"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Tooltip hasArrow label="Resend Webhook" bg="red.600">
                                <Image
                                  cursor={"pointer"}
                                  width={"22px"}
                                  height={"22px"}
                                  src={"/icons/resend-status-transaction.svg"}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setTransaction(trx);
                                    setCallbackUrl("");
                                    modalResend.onOpen();
                                  }}
                                />
                              </Tooltip>
                            </Flex>
                          );
                        }
                      },
                    }
                  ],
                  data: list_transaction.data,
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

  function modalResendWebhook(transaction: SendMoneyTransaction) {
    return (
      <Modal
        isOpen={modalResend.isOpen}
        onClose={modalResend.onClose}
        isCentered
      >
        <ModalOverlay />
        <ModalContent>
          <Flex py={6}>
            <Image
              src={"/icons/icon-popup-url-circle.svg"}
              mr={3}
              width={"80px"}
              pl={6}
            ></Image>
            <Text my={"auto"} fontWeight={"bold"} fontSize={"xl"}>
              Resend Webhook
            </Text>
          </Flex>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <FormControl>
              <XForm
                forms={[
                  {
                    type: "text",
                    key: "callback_url",
                    placeholder: "If you want to change the callback url",
                    label: "URL Webhook (Optional)",
                    required: false,
                    value: callback_url,
                    onChange(url_webhook: string) {
                      setCallbackUrl(url_webhook);
                    },
                  },
                ]}
              />
            </FormControl>
          </ModalBody>

          <ModalFooter>
            <Button
              onClick={modalResend.onClose}
              color={"white"}
              bgColor={"#2394E5"}
              mr={3}
            >
              Cancel
            </Button>
            <Button
              isLoading={loading_resend_webhook}
              bgColor={"white"}
              color={"#2394E5"}
              border={"solid 1px #2394E5"}
              onClick={() => {
                resendWebhookTransaction(transaction);
              }}
            >
              Send Webhook
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  }

  function modalUpdateStatus(transaction: SendMoneyTransaction) {
    return (
      <Modal
        isOpen={modalUpdate.isOpen}
        onClose={modalUpdate.onClose}
        isCentered
      >
        <ModalOverlay />
        <ModalContent>
          <Flex py={6}>
            <Image
              src={"/icons/icon-popup-url-circle.svg"}
              mr={3}
              width={"80px"}
              pl={6}
            ></Image>
            <Text my={"auto"} fontWeight={"bold"} fontSize={"xl"}>
              Update Status
            </Text>
          </Flex>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <FormControl>
              <XForm
                forms={[
                  {
                    type: "text",
                    key: "callback_url",
                    placeholder: "If you want to change the callback url",
                    label: "URL Webhook (Optional)",
                    required: false,
                    value: callback_url,
                    onChange(url_webhook: string) {
                      setCallbackUrl(url_webhook);
                    },
                  },
                ]}
              />
            </FormControl>
          </ModalBody>

          <ModalFooter>
            <Button
              onClick={modalUpdate.onClose}
              color={"white"}
              bgColor={"#2394E5"}
              mr={3}
            >
              Cancel
            </Button>
            <Button
              isLoading={loading_update_status}
              bgColor={"white"}
              color={"#2394E5"}
              border={"solid 1px #2394E5"}
              onClick={() => {
                updateStatusTransaction(transaction);
              }}
            >
              Update Status
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  }

  function modalUpdateFraud(transaction: SendMoneyTransaction) {
    console.log(transaction);
    return (
      <Modal isOpen={modalFraud.isOpen} onClose={modalFraud.onClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <Flex py={6}>
            <Image
              src={"/icons/update-status-fraud.svg"}
              mr={3}
              width={"80px"}
              pl={6}
            ></Image>
            <Text my={"auto"} fontWeight={"bold"} fontSize={"xl"}>
              Transaction Failed
            </Text>
          </Flex>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <Text fontSize={"sm"} mb={5}>
              Has the recent transaction with reference number{" "}
              {transaction.partner_reff} been detected as suspicious activity?
            </Text>
            <FormControl>
              <XForm
                forms={[
                  {
                    type: "text",
                    key: "description_fraud",
                    placeholder: "type description..",
                    label: "Description (Optional)",
                    required: false,
                    value: description_fraud,
                    onChange(description: string) {
                      setDescriptionFraud(description);
                    },
                  },
                ]}
              />
            </FormControl>
          </ModalBody>

          <ModalFooter>
            <Button
              onClick={modalFraud.onClose}
              color={"white"}
              bgColor={"#2394E5"}
              mr={3}
            >
              Cancel
            </Button>
            <Button
              isLoading={loading_update_fraud}
              bgColor={"white"}
              color={"#2394E5"}
              border={"solid 1px #2394E5"}
              onClick={() => {
                updateStatusFraud(transaction);
              }}
            >
              Fraud
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  }

  function modalLogStatus(transaction: SendMoneyTransaction) {
    return (
      <Modal
        isOpen={modalLog.isOpen}
        onClose={modalLog.onClose}
        size="5xl" // Increased modal size to fit the additional column
      >
        <ModalOverlay />
        <ModalContent>
          <Flex pt={10} pb={5}>
            <Text my={"auto"} fontWeight={"bold"} fontSize={"3xl"} pl={5}>
              Log Status
            </Text>
            <Text my={"auto"} fontSize={"m"} ml={4}>
              {transaction.partner_reff}
            </Text>
          </Flex>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <XTable
              loading={loading}
              data={{
                header: [
                  {
                    label: "To",
                    key: "from",
                    renderValue(log: CoreLog) {
                      if (log.url.includes("oyindonesia")) {
                        return "OY";
                      } else if (log.url.includes("paylabs")) {
                        return "PAYLABS";
                      } else if (log.url.includes("onebrick")) {
                        return "ONEBRICK";
                      } else if (log.url.includes("1-pay")) {
                        return "ONEPAY";
                      } else {
                        return "MERCHANT";
                      }
                    },
                  },
                  {
                    label: "Date Created",
                    key: "id",
                    renderValue(log: CoreLog) {
                      return moment(log.created_at).format("DD MMMM YYYY, HH:mm");
                    },
                  },
              {
                label: "Method",
                key: "method",
                renderValue(log: CoreLog) {
                  switch (log.method?.toUpperCase()) {
                    case 'GET':
                      return <Badge colorScheme="blue">{log.method}</Badge>;
                    case 'POST':
                      return <Badge colorScheme="green">{log.method}</Badge>; 
                    case 'PUT':
                      return <Badge colorScheme="orange">{log.method}</Badge>;
                    case 'DELETE':
                      return <Badge colorScheme="red">{log.method}</Badge>;
                    case 'PATCH':
                      return <Badge colorScheme="purple">{log.method}</Badge>;
                    default:
                      return <Badge>{log.method || 'UNKNOWN'}</Badge>;
                  }
                },
                },
                {
                  label: "Request Body", 
                  key: "request_body",
                    renderValue(log: CoreLog) {
                      if (!log?.request_body) return "-";
                      
                      try {
                        const data = JSON.parse(log.request_body || "{}");
                        return (
                          <ChakraJsonDisplay data={data} />
                        );
                      } catch (error) {
                        return (
                          <Box color="red.500" p={2} fontSize="sm">
                            <Text fontWeight="bold">Error parsing JSON</Text>
                            <Code
                              colorScheme="gray"
                              p={2}
                              mt={1}
                              borderRadius="md"
                              whiteSpace="pre-wrap"
                              display="block"
                              maxH="150px"
                              overflowY="auto"
                              width="100%"
                              fontSize="xs"
                            >
                              {log.request_body}
                            </Code>
                          </Box>
                        );
                      }
                    },
                  },
                  {
                    label: "Response Body",
                    key: "response_data",
                    renderValue(log: CoreLog) {
                      if (!log?.response_data) return "-";
                      
                      try {
                        let data;
                        
                        // Parse and format JSON data based on source
                        if (log.url.includes("onebrick")) {
                          const rawData = JSON.parse(log.response_data || "{}");
                          // Structure the data for better readability
                          data = {
                            status: rawData.status,
                            data: rawData.data
                          };
                        } else {
                          data = JSON.parse(log.response_data || "{}");
                        }
                        
                        return (
                          <ChakraJsonDisplay data={data} />
                        );
                      } catch (error) {
                        return (
                          <Box color="red.500" p={2} fontSize="sm">
                            <Text fontWeight="bold">Error parsing JSON</Text>
                            <Code
                              colorScheme="gray"
                              p={2}
                              mt={1}
                              borderRadius="md"
                              whiteSpace="pre-wrap"
                              display="block"
                              maxH="150px"
                              overflowY="auto"
                              width="100%"
                              fontSize="xs"
                            >
                              {log.response_data}
                            </Code>
                          </Box>
                        );
                      }
                    },
                  },
                  {
                    label: "URL",
                    key: "url",
                    renderValue(log: CoreLog) {
                      return (
                        <Box maxW="250px" overflow="hidden" textOverflow="ellipsis">
                          <Tooltip label={log?.url || ""}>
                            <Text>{log?.url || ""}</Text>
                          </Tooltip>
                        </Box>
                      );
                    },
                  },
                  {
                    label: "Status",
                    key: "status",
                    renderValue(log: CoreLog) {
                      if (log?.status === 'success') {
                        return <Badge colorScheme="green">SUCCESS</Badge>;
                      } else if (log?.status === 'pending') {
                        return <Badge colorScheme="yellow">PENDING</Badge>;
                      } else if (log?.status === 'failed') {
                        return <Badge colorScheme="red">FAILED</Badge>;
                      } else if (log?.status === 'error') {
                        return <Badge colorScheme="red">ERROR</Badge>;
                      } else {
                        return <Badge colorScheme="red">{(log?.status ?? 'UNKNOWN').toUpperCase()}</Badge>;
                      }
                    },
                  },
                ],
                data: core_log.data,
              }}
            />
          </ModalBody>
          <ModalFooter>
            <Button
              onClick={modalLog.onClose}
              color={"white"}
              bgColor={"grey"}
              mx={"auto"}
            >
              Close
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  }
}
