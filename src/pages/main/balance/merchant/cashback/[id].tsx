import { AButton } from "@/components/button/AButton";
import { PageStep } from "@/components/page-step/PageStep";
import { ShadowContainer } from "@/components/shadow-container/ShadowContainer";
import { TemplateAuth } from "@/template-auth";
import { defaultErrorToastProps } from "@/util";
import {
  Box,
  createIcon,
  Flex,
  IconButton,
  Input,
  Text,
  useToast,
} from "@chakra-ui/react";
import axios, { AxiosError } from "axios";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from "../../../../../../cookies.util";
import { currencyFormatter } from "@/components/input-number";
import { Back } from "@/components/back/Back";

export const getServerSideProps = generateGetServerSideProps("Cashback");

const BackIcon = createIcon({
  displayName: "BackIcon",
  viewBox: "0 0 38 38",
  path: (
    <svg
      width="38"
      height="38"
      viewBox="0 0 38 38"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M22.168 30.0833L11.1429 19.0583L22.168 8.03327"
        stroke="#252525"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  ),
});

export default function CashbackPage(props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const toast = useToast();
  const [loading, setLoading] = useState<boolean>(false);
  const [dataMerchant, setDataMerchant] = useState<Merchant>();
  const [amount, setAmount] = useState<string>("");
  const [fee, setFee] = useState<string>("");
  const [availableBalance, setAvailableBalance] = useState<number>(0);
  console.log(amount);

  async function getDataMerchant() {
    setLoading(true);
    try {
      const response = await axios.get(`/merchant/${id}`);
      setDataMerchant(response.data);
    } catch (err: any) {
      toast({
        ...defaultErrorToastProps,
        title: "Error Get Data",
        description: err.response?.data?.toString(),
      });
    } finally {
      setLoading(false);
    }
  }

  async function getMerchantAvailableBalance() {
    try {
      const response = await axios.get("/finance/merchant-balance-transfer", {
        params: {
          merchant_id: id,
        },
      });
      setAvailableBalance(response.data.balance);
    } catch (err: any) {
      toast({
        ...defaultErrorToastProps,
        title: "Error",
        description: err.response?.data?.toString(),
      });
    }
  }

  async function handleTransfer() {
    if (!amount || !fee) {
      toast({
        ...defaultErrorToastProps,
        title: "Validation Error",
        description: "Please fill in all required fields",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post("/cashback", {
        merchant_id: id,
        amount: Number(amount.replace(/[^0-9]/g, "")),
        fee: Number(fee.replace(/[^0-9]/g, "")),
      });

      toast({
        title: "Success",
        description: response.data.message,
        status: "success",
        duration: 5000,
        isClosable: true,
        position: "top",
      });

      router.push("/main/balance/merchant");
    } catch (err: any) {
      if (err instanceof AxiosError) {
        if (err.response?.data) {
          if (err.response?.data?.message) {
            toast({
              ...defaultErrorToastProps,
              title: "Error",
              description:
                err.response?.data?.message || err.response?.data?.toString(),
            });
          } else {
            toast({
              ...defaultErrorToastProps,
              title: "Error",
              description: err.response?.data?.toString(),
            });
          }
        }
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getDataMerchant();
    getMerchantAvailableBalance();
  }, []);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction="column" gap="20px">
        <PageStep
          items={[
            {
              label: "Balance",
              href: "/main/balance",
            },
            {
              label: "Merchants",
              href: "/main/balance/merchant",
            },
            {
              label: "Cashback",
              href: `/main/balance/merchant/cashback/${id}`,
            },
          ]}
        />

        <Flex direction={"row"} alignItems="center">
          <IconButton
            icon={<BackIcon boxSize="32px" />}
            aria-label="Back"
            p={0}
            m={0}
            onClick={() => router.back()}
          />
          <Text fontSize="32px" fontWeight={800}>
            Cashback
          </Text>
        </Flex>


        <Flex direction="column" gap="24px">
          <ShadowContainer>
            <Flex
              direction={"row"}
              justifyContent={"space-between"}
              p={"24px 16px"}
              w={"full"}
            >
              <Flex direction="column" gap="4px">
                <Text color="gray.500" fontSize="sm">
                  Merchant
                </Text>
                <Text fontSize="md" fontWeight="500">
                  {dataMerchant?.name}
                </Text>
              </Flex>

              <Flex direction="column" gap="4px">
                <Text color="gray.500" fontSize="sm">
                  Current Balance
                </Text>
                <Text fontSize="md" fontWeight="500">
                  {currencyFormatter.format(availableBalance)}
                </Text>
              </Flex>
            </Flex>
          </ShadowContainer>
          <ShadowContainer>

            <Flex direction={"column"} gap="24px" p={"24px 16px"} w={"full"}>
              <Flex dir="row" gap="20px">
                <Flex direction="column" gap="2" flex={1}>
                  <Text mb="2" fontWeight="500">
                    Amount (IDR)
                    <Text as="span" color="red">
                      *
                    </Text>
                  </Text>
                  <Input
                    placeholder="EG: 20.000.000"
                    value={amount}
                    onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                      const value = event.target.value.replace(/[^0-9]/g, "")
                      setAmount(value)
                    }}
                    size="lg"
                  />
                </Flex>

                <Flex direction="column" gap="2" flex={1}>
                  <Text mb="2" fontWeight="500">
                    Fee (IDR)
                    <Text as="span" color="red">
                      *
                    </Text>
                  </Text>
                  <Input
                    placeholder="EG: 0"
                    value={fee}
                    onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                      const value = event.target.value.replace(/[^0-9]/g, "")
                      setFee(value)
                    }}
                    size="lg"
                  />
                </Flex>
              </Flex>
              <Box>
                <AButton
                  isLoading={loading}
                  onClick={handleTransfer}
                  width="120px"
                >
                  Transfer
                </AButton>
              </Box>
            </Flex>

          </ShadowContainer>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
