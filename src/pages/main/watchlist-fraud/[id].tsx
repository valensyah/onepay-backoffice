import { Back } from "@/components/back/Back";
import { PageStep } from "@/components/page-step/PageStep";
import { ShadowContainer } from "@/components/shadow-container/ShadowContainer";
import { Flex } from "@chakra-ui/react";
import axios from "axios";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { generateGetServerSideProps } from "../../../../cookies.util";
import { useToast, Text } from "@chakra-ui/react";
import moment from "moment";
import { TemplateAuth } from "@/template-auth";
import { XForm } from "@/components/form/XForm";
import { FraudList } from "data-design/src/entity/FraudList.entity";
import { type } from "data-design/src/entity/FraudList.entity";
import { formatRupiah } from "@/components/input-number";

export const getServerSideProps = generateGetServerSideProps(
  "watchlist-fraud",
);

export default function (props: any) {
  const router = useRouter();
  const { id } = router.query;
  const toast = useToast();
  const [isGetData, setGetData] = useState<boolean>(false);
  const [fraudlist, setFraudList] = useState<FraudList>();
  const [isDescriptionModalOpen, setDescriptionModalOpen] = useState(false);
  const [fullDescription, setFullDescription] = useState("");

  async function init() {
    try {
      setFraudList((await axios.get(`/watchlist-fraud/${id}`)).data);
    } catch (err: any) {
      toast({
        description: err.toString(),
        status: "error",
        duration: 5000,
        isClosable: true,
        position: "top",
      });
    } finally {
      setGetData(true);
    }
  }

  useEffect(() => {
    init();
  }, []);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={"column"} gap={"20px"}>
        <PageStep
          items={[
            {
              label: "Watchlist Fraud",
              href: "",
            },
            {
              label: "Detail",
            },
          ]}
        />
        <Back />
        <ShadowContainer p={0}>
          <Flex direction={"column"} w={"100%"} gap={"30px"}>
            <Flex p={"8px 24px"} direction={"column"} gap={"6px"}>
              <Text fontWeight={600}>Payment Detail</Text>
              <XForm
                type={"spec1"}
                gap={0}
                forms={[
                  {
                    label: "ID Trx",
                    key: "id",
                    prefix: ":",
                    type: "constant",
                    value: (() => {
                      if (!fraudlist) return "-";
                      switch (fraudlist.type) {
                        case "TRANSACTION" as type.TRANSACTION:
                          return String(fraudlist.identifier_id || "-");
                        case "TRANSFER" as type.TRANSFER:
                          return String(fraudlist.merchant_reff || "-");
                        case "TOPUP" as type.TOPUP:
                          return String(fraudlist.payment_reff || "-");
                        default:
                          return "-";
                      }
                    })(),
                  },
                  {
                    label: "Partner Reff",
                    key: "",
                    prefix: ":",
                    type: "constant",
                    value: String(fraudlist?.partner_reff || "-"),
                  },
                  {
                    label: "Payment Gateway",
                    key: "",
                    prefix: ":",
                    type: "badge",
                    value: String(fraudlist?.pg_name || "-"),
                    placeholder: "Reference",
                  },
                  {
                    label: "PG Code",
                    key: "",
                    prefix: ":",
                    type: "constant",
                    value: String(fraudlist?.pg_code || "-"),
                    placeholder: "Reference",
                  },
                  {
                    label: "Payment Type",
                    key: "",
                    prefix: ":",
                    type: "constant",
                    value: String(fraudlist?.channel || "-"),
                  },
                  {
                    label: "Type",
                    key: "",
                    prefix: ":",
                    type: "constant",
                    value: String(fraudlist?.type || "-"),
                  },
                  {
                    label: "Virtual Account Number",
                    key: "",
                    prefix: ":",
                    type: "constant",
                    value: String(fraudlist?.account_number || "-"),
                  },
                ]}
              />
              <Text fontWeight={600}>Transaction Detail</Text>
              <XForm
                type={"spec1"}
                gap={0}
                forms={[
                  {
                    label: "Amount (IDR)",
                    key: "",
                    prefix: ":",
                    type: "constant",
                    value: formatRupiah(Number(fraudlist?.amount || "-")),
                    placeholder: "Reference",
                  },
                  {
                    label: "Fee (IDR)",
                    key: "",
                    prefix: ":",
                    type: "constant",
                    value: formatRupiah((
                      Number(fraudlist?.fee_final || 0) +
                      Number(fraudlist?.additional_fee_final || 0)
                    )),
                  },
                  {
                    label: "Transaction Date ",
                    key: "",
                    prefix: ":",
                    type: "constant",
                    value: moment(String(fraudlist?.transaction_date)).format(
                      "YYYY-MM-DD HH:mm:ss",
                    ),
                    placeholder: "Reference",
                  },
                  {
                    label: "Fraud Date",
                    key: "",
                    prefix: ":",
                    type: "constant",
                    value: moment(String(fraudlist?.created_at)).format(
                      "YYYY-MM-DD HH:mm:ss",
                    ),
                  },
                  {
                    label: "Description",
                    key: "",
                    prefix: ":",
                    type: "constant",
                    value: String(fraudlist?.description || "-"),
                  },
                ]}
              />
              <Text fontWeight={600}>Customer Detail</Text>
              <XForm
                type={"spec1"}
                gap={0}
                forms={[
                  {
                    label: "Merchant",
                    key: "",
                    prefix: ":",
                    type: "constant",
                    value: String(fraudlist?.merchant.name || "-"),
                    placeholder: "Reference",
                  },
                  {
                    label: "Customer Name",
                    key: "",
                    prefix: ":",
                    type: "constant",
                    value: String(fraudlist?.customer_name || "-"),
                    placeholder: "Reference",
                  },
                  {
                    label: "Telephone",
                    key: "",
                    prefix: ":",
                    type: "constant",
                    value: String(fraudlist?.customer_phone || "-"),
                    placeholder: "Reference",
                  },
                  {
                    label: "Email",
                    key: "",
                    prefix: ":",
                    type: "constant",
                    value: String(fraudlist?.customer_email || "-"),
                    placeholder: "Reference",
                  },
                ]}
              />
            </Flex>
          </Flex>
        </ShadowContainer>
      </Flex>
    </TemplateAuth>
  );
}
