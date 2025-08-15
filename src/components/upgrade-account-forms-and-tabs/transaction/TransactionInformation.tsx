import { Flex, Text } from "@chakra-ui/react";
import { Transaction } from "data-design/src/entity/Transaction.entity";
import { XForm } from "../../form/XForm";
import moment from "moment";
import { formatRupiah } from "@/components/input-number";
import { XFormItem } from "@/components/form/interface";

interface FormTransactionInformationProps {
  transaction?: Transaction;
  merchant_base_url: String;
}

export function FormTransactionInformation(
  props: FormTransactionInformationProps,
) {
  let unique_number, status, label;
  let typeform = "link";

  function getReferenceIDThirdParty(transaction: any) {
    const dataSources = [
      transaction?.data_ewallet,
      transaction?.data_virtual_account,
      transaction?.data_qris,
      transaction?.data_ovo,
    ];

    for (const dataSource of dataSources) {
      if (dataSource?.length > 0 && dataSource[0]?.reference_id_third_party) {
        return dataSource[0].reference_id_third_party;
      }
    }

    return "";
  }

  const referenceIdThirdParty = getReferenceIDThirdParty(props.transaction);

  if (props.transaction?.data_ovo.length! > 0) {
    if (
      moment.utc(moment()).isAfter(props.transaction?.expiry_date) &&
      props.transaction?.success !== true &&
      props.transaction?.data_ovo[0].status === "WAITING_FOR_PAYMENT"
    ) {
      status = "EXPIRED";
    } else if (
      props.transaction?.success === true &&
      props.transaction?.data_ovo[0].status === "SETTLED"
    ) {
      status = "PAID & SETTLED";
    } else if (
      props.transaction?.success === false &&
      props.transaction?.data_ovo[0].status === "PAID"
    ) {
      status = "PAID";
    } else if (
      props.transaction?.success === false &&
      props.transaction?.data_ovo[0].status === "FAILED"
    ) {
      status = "FAILED";
    } else {
      status = "UNPAID";
    }
    unique_number = props.transaction?.data_ovo[0].payment_code;
    label = "OVO";
    typeform = "constant";
  }

  if (props.transaction?.data_ewallet.length! > 0) {
    if (
      moment.utc(moment()).isAfter(props.transaction?.expiry_date) &&
      props.transaction?.success !== true &&
      props.transaction?.data_ewallet[0].status === "WAITING_FOR_PAYMENT"
    ) {
      status = "EXPIRED";
    } else if (
      props.transaction?.success === true &&
      props.transaction?.data_ewallet[0].status === "SETTLED"
    ) {
      status = "PAID & SETTLED";
    } else if (
      props.transaction?.success === false &&
      props.transaction?.data_ewallet[0].status === "PAID"
    ) {
      status = "PAID";
    } else if (
      props.transaction?.success === false &&
      props.transaction?.data_ewallet[0].status === "FAILED"
    ) {
      status = "FAILED";
    } else {
      status = "UNPAID";
    }
    unique_number = props.transaction?.data_ewallet[0].payment_code;
    label = "E-Wallet";
    typeform = "constant";
  }

  if (props.transaction?.data_qris.length! > 0) {
    if (
      moment.utc(moment()).isAfter(props.transaction?.expiry_date) &&
      props.transaction?.success !== true &&
      props.transaction?.data_qris[0].status === "WAITING_FOR_PAYMENT"
    ) {
      status = "EXPIRED";
    } else if (
      props.transaction?.success === true &&
      props.transaction?.data_qris[0].status === "SETTLED"
    ) {
      status = "PAID & SETTLED";
    } else if (
      props.transaction?.success === false &&
      props.transaction?.data_qris[0].status === "PAID"
    ) {
      status = "PAID";
    } else if (
      props.transaction?.success === false &&
      props.transaction?.data_qris[0].status === "FAILED"
    ) {
      status = "FAILED";
    } else {
      status = "UNPAID";
    }
    unique_number = ``;
    label = "QR Image";
    typeform = "link";
  }

  // Virtual Account
  if (props.transaction?.data_virtual_account.length! > 0) {
    if (
      moment.utc(moment()).isAfter(props.transaction?.expiry_date) &&
      props.transaction?.success !== true &&
      props.transaction?.data_virtual_account[0].status ===
        "WAITING_FOR_PAYMENT"
    ) {
      status = "EXPIRED";
    } else if (
      props.transaction?.success === true &&
      props.transaction?.data_virtual_account[0].status === "SETTLED"
    ) {
      status = "PAID & SETTLED";
    } else if (
      props.transaction?.success === false &&
      props.transaction?.data_virtual_account[0].status === "PAID"
    ) {
      status = "PAID";
    } else if (
      props.transaction?.success === false &&
      props.transaction?.data_virtual_account[0].status === "FAILED"
    ) {
      status = "FAILED";
    } else {
      status = "UNPAID";
    }
    unique_number =
      props.transaction?.data_virtual_account[0].virtual_account_number;
    label = "Virtual Account";
    typeform = "constant";
  }
  const paymentDetailForm: XFormItem[] = [
    {
      label: "Identifier ID",
      key: "",
      prefix: ":",
      type: "constant",
      value: String(props.transaction?.identifier_id ?? "-"),
      placeholder: "Reference",
    },
    {
      label: "Reference ID Third Party",
      key: "",
      prefix: ":",
      type: "constant",
      value: String(referenceIdThirdParty ?? "-"),
      placeholder: "Reference",
    },
    {
      label: "Partner Reff",
      key: "",
      prefix: ":",
      type: "constant",
      value: props.transaction?.partner_reff ?? "-",
    },
    {
      label: "Payment Gateway",
      key: "",
      prefix: ":",
      type: "badge",
      value: String(
        props.transaction?.pg_name ||
          props.transaction?.type?.assign_payment_method?.pg?.name ||
          "-",
      ),
      placeholder: "Reference",
    },
    {
      label: "PG Code",
      key: "",
      prefix: ":",
      type: "constant",
      value: String(
        props.transaction?.type.assign_payment_method.pg.pg_code ?? "-",
      ),
      placeholder: "Reference",
    },
    {
      label: "Payment Type",
      key: "",
      prefix: ":",
      type: "constant",
      value: String(
        props.transaction?.type.assign_payment_method.channel.name ?? "-",
      ),
      placeholder: "Reference",
    },
  ];
  if (
    props.transaction?.type.assign_payment_method.channel.name ===
    "VIRTUAL_ACCOUNT"
  ) {
    paymentDetailForm.push({
      label: "Virtual Account Number",
      key: "",
      prefix: ":",
      type: "constant",
      value: String(
        props.transaction?.data_virtual_account[0].virtual_account_number ??
          "-",
      ),
    });
  }

  return (
    <Flex p={"8px 24px"} direction={"column"} gap={"6px"}>
      <Text fontWeight={"bold"}>Payment Detail</Text>
      <XForm type={"spec1"} gap={0} forms={paymentDetailForm} />
      <Text fontWeight={"bold"}>Transaction Detail</Text>
      <XForm
        type={"spec1"}
        gap={0}
        forms={[
          {
            label: "Reference",
            key: "",
            prefix: ":",
            type: "constant",
            value: String(props.transaction?.id ?? "-"),
            placeholder: "Reference",
          },
          {
            label: "Amount (IDR)",
            key: "",
            prefix: ":",
            type: "constant",
            value: formatRupiah(
              Number(props.transaction?.amount ?? 0),
            ),
            placeholder: "Reference",
          },
          {
            label: "Fee",
            key: "",
            prefix: ":",
            type: "constant",
            value: formatRupiah(Number(props.transaction?.fee_final ?? 0)).toString(),
          },
          {
            label: "Additional Fee",
            key: "",
            prefix: ":",
            type: "constant",
            value: formatRupiah(Number(
              props.transaction?.aditional_fee_final ?? 0,
            )).toString(),
          },
          {
            label: "Fee Final",
            key: "",
            prefix: ":",
            type: "constant",
            value: formatRupiah(
              Number(props.transaction?.aditional_fee_final ?? 0) +
              Number(props.transaction?.fee_final ?? 0)
            ).toString(),
          },
          {
            label: "Transaction Date ",
            key: "",
            prefix: ":",
            type: "constant",
            value: moment(String(props.transaction?.created_at)).isValid()
              ? moment(String(props.transaction?.created_at)).format(
                  "YYYY-MM-DD HH:mm:ss",
                )
              : "-",
            placeholder: "Reference",
          },
          {
            label: "Status",
            key: "",
            prefix: ":",
            type: "badge",
            color:
              // First check for void/refund
              props.transaction?.void_refund &&
              props.transaction?.void_refund.length > 0 &&
              props.transaction?.void_refund[0].type === "VOID"
                ? "purple"
                : props.transaction?.void_refund &&
                  props.transaction?.void_refund.length > 0 &&
                  props.transaction?.void_refund[0].type === "REFUND"
                ? "cyan"
                : status === "PAID & SETTLED"
                ? "green"
                : status === "PAID"
                ? "blue"
                : status === "FAILED" || status === "EXPIRED"
                ? "red"
                : "gray",
            value:
              // First check for void/refund
              props.transaction?.void_refund &&
              props.transaction?.void_refund.length > 0 &&
              props.transaction?.void_refund[0].type === "VOID"
                ? "VOID"
                : props.transaction?.void_refund &&
                  props.transaction?.void_refund.length > 0 &&
                  props.transaction?.void_refund[0].type === "REFUND"
                ? "REFUND"
                : String(status) || "-",
            placeholder: "Reference",
          },
        ]}
      />
      <Text fontWeight={"bold"}>Customer Detail</Text>
      <XForm
        type={"spec1"}
        gap={0}
        forms={[
          {
            label: "Merchant",
            key: "",
            prefix: ":",
            type: "constant",
            value: String(props.transaction?.merchant.name ?? "-"),
            placeholder: "Reference",
          },
          {
            label: "Customer Name",
            key: "",
            prefix: ":",
            type: "constant",
            value: String(props.transaction?.customer_name ?? "-"),
            placeholder: "Reference",
          },
          {
            label: "Telephone",
            key: "",
            prefix: ":",
            type: "constant",
            value: String(props.transaction?.customer_phone ?? "-"),
            placeholder: "Reference",
          },
          {
            label: "Email",
            key: "",
            prefix: ":",
            type: "constant",
            value: String(props.transaction?.customer_email ?? "-"),
            placeholder: "Reference",
          },
        ]}
      />
      <Text fontWeight={"bold"}>Transaction Date</Text>
      <XForm
        type={"spec1"}
        gap={0}
        forms={[
          {
            label: "Transaction",
            key: "",
            prefix: ":",
            type: "constant",
            value: moment(props.transaction?.created_at).isValid()
              ? moment(props.transaction?.created_at).format(
                  "YYYY-MM-DD HH:mm:ss",
                )
              : "-",
            placeholder: "Reference",
          },
          {
            label: "Payment",
            key: "",
            prefix: ":",
            type: "constant",
            value: moment(props.transaction?.payment_date).isValid()
              ? moment(props.transaction?.payment_date).format(
                  "YYYY-MM-DD HH:mm:ss",
                )
              : "-",
            placeholder: "Reference",
          },
          {
            label: "Settled",
            key: "",
            prefix: ":",
            type: "constant",
            value: moment(props.transaction?.settlement_date).isValid()
              ? moment(props.transaction?.settlement_date).format(
                  "YYYY-MM-DD HH:mm:ss",
                )
              : "-",
            placeholder: "Reference",
          },
          {
            label: "Expired",
            key: "",
            prefix: ":",
            type: "constant",
            value: props.transaction?.expired_date
              ? moment(props.transaction?.expired_date).format(
                  "YYYY-MM-DD HH:mm:ss",
                )
              : moment(props.transaction?.expiry_date).format(
                  "YYYY-MM-DD HH:mm:ss",
                ) || "-",
            placeholder: "Reference",
          },
          {
            label: "Failed",
            key: "",
            prefix: ":",
            type: "constant",
            value: moment(props.transaction?.failed_date).isValid()
              ? moment(props.transaction?.failed_date).format(
                  "YYYY-MM-DD HH:mm:ss",
                )
              : "-",
            placeholder: "Reference",
          },
        ]}
      />
    </Flex>
  );
}
