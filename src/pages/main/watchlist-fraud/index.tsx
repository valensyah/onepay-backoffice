import { PageStep } from "@/components/page-step/PageStep";
import { ShadowContainer } from "@/components/shadow-container/ShadowContainer";
import { TemplateAuth } from "@/template-auth";
import { defaultErrorToastProps } from "@/util";
import axios from "axios";
import { SendMoneyTransaction as Trx } from "data-design/src/entity/SendMoneyTransaction.entity";
import moment from "moment";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from "../../../../cookies.util";
import { FraudCard } from "@/components/watchlist-fraud-card/FraudCard";
import { ModalExportLoading } from "@/components/modal/ModalExportLoading";
import { TabGeneral } from "@/components/tab-general/TabGeneral";
import PotentialFraud from "@/components/watchlist/potential-fraud";
import Fraud from "@/components/watchlist/fraud";
import { Flex, Text, useToast } from "@chakra-ui/react";

export const getServerSideProps = generateGetServerSideProps(
  "watchlist-fraud",
);

interface SendMoneyTransaction extends Trx { }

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
  const toast = useToast();
  const [fraudlist, setFraudList] = useState<{
    counts: { transaction: number | undefined; transfer: number | undefined; potentialFraud: number | undefined; withdraw: number | undefined };
  }
  >();
  const [active_tab, setActiveTab] = useState<ActivitesTabType>();
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf("month").toDate(),
    moment().endOf("month").toDate(),
  ]);

  const getSummaryWatchlist = async () => {
    try {
      const response = (await axios.get('/summary/watchlist-fraud', {
        params: {
          start_date: range_date[0],
          end_date: range_date[1],
        }
      })).data
      console.log(response);
      setFraudList(response);
    } catch (error: any) {
      console.log('error')
      toast({
        ...defaultErrorToastProps,
        title: "Error",
        description: error?.response?.data?.toString() || "Failed to get watchlist summary",
      });
    }
  }

  useEffect(() => {
    setActiveTab(ActivitesTabType.POTENTIAL_FRAUD);
  }, []);

  useEffect(() => {
    getSummaryWatchlist();
  }, [])

  useEffect(() => {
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
      return;
    }

    getSummaryWatchlist();
  }, [range_date]);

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
            count={fraudlist?.counts.potentialFraud}
            icon="/icons/potential-fraud.svg"
            color="#E47A00"
          />
          <FraudCard
            title="Transaction Fraud"
            count={fraudlist?.counts.transaction}
            icon="/icons/download.svg"
            color="#48BB78"
          />
          <FraudCard
            title="Transfer Fraud"
            count={fraudlist?.counts.transfer}
            icon="/icons/pesawat.svg"
            color="#E70000"
          />
          <FraudCard
            title="Withdraw Fraud"
            count={fraudlist?.counts.withdraw}
            icon="/icons/pesawat-blue.svg"
            color="#0085E4"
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
                <PotentialFraud setDate={setRangeDate} onRefund={getSummaryWatchlist} />
              ) : (
                <Fraud setDate={setRangeDate} />
              )
            }
          </Flex>
        </ShadowContainer>
      </Flex>
    </TemplateAuth>
  );
}
