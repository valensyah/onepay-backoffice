import { ActivityLog } from "data-design/src/entity/ActivityLog.entity";

import { TemplateAuth } from "@/template-auth";
import { Flex, Text, useToast } from "@chakra-ui/react";
import { PageStep } from "@/components/page-step/PageStep";
import { ShadowContainer } from "@/components/shadow-container/ShadowContainer";
import { TableSearchFilter } from "@/components/table-search-filter/TableSearchFilter";
import { generateGetServerSideProps, WithAdminPageProps } from "../../../../cookies.util";
import { useEffect, useState } from "react";
import {
    IPagination,
    defaultErrorToastProps,
    defaultSuccessToastProps,
    openExcelBuffer,
  } from "@/util";
import { FiDownload } from "react-icons/fi"

import moment from "moment";
import axios from "axios";
import { XTable } from "@/components/table/XTable";
import { AButton } from "@/components/button/AButton";
import { Pagination } from "@/components/pagination/Pagination";
import TimeSearchFilter from "@/components/table-search-filter/TimeSearchFilter";

export const getServerSideProps =
  generateGetServerSideProps("Activities Log");

interface UserData extends ActivityLog{
    method?: string;
    description?: string;
    path?: string;
    total: number;
};
interface UserLog {
  total: number;
  data: UserData;
};
interface Options {
  label: string;
  value: string;
};
interface Time {
  hour: string;
  minute: string;
};

const optionsRole: Options[] = [
  {
    label: "Admin",
    value: "Admin",
  },
  {
    label: "ITSupport",
    value: "ITSupport",
  },
];
const optionsMethod: Options[] = [
  {
    label: "GET",
    value: "GET",
  },
  {
    label: "POST",
    value: "POST",
  },
  {
    label: "PUT",
    value: "PUT",
  },
  {
    label: "DELETE",
    value: "DELETE",
  },
  {
    label: "GET",
    value: "GET",
  },
  {
    label: "POST",
    value: "POST",
  },
  {
    label: "PUT",
    value: "PUT",
  },
  {
    label: "DELETE",
    value: "DELETE",
  },
  {
    label: "GET",
    value: "GET",
  },
  {
    label: "POST",
    value: "POST",
  },
  {
    label: "PUT",
    value: "PUT",
  },
  {
    label: "DELETE",
    value: "DELETE",
  },
  {
    label: "GET",
    value: "GET",
  },
  {
    label: "POST",
    value: "POST",
  },
  {
    label: "PUT",
    value: "PUT",
  },
  {
    label: "DELETE",
    value: "DELETE",
  },
  {
    label: "GET",
    value: "GET",
  },
  {
    label: "POST",
    value: "POST",
  },
  {
    label: "PUT",
    value: "PUT",
  },
  {
    label: "DELETE",
    value: "DELETE",
  },
  {
    label: "GET",
    value: "GET",
  },
  {
    label: "POST",
    value: "POST",
  },
  {
    label: "PUT",
    value: "PUT",
  },
  {
    label: "DELETE",
    value: "DELETE",
  },
];

export default function (props: WithAdminPageProps) {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [list_user, setListUser] = useState<
      IPagination<UserLog>
    >({
      total: 0,
      data: [],
  });
  console.log('list_user', list_user);
  const [userLog, setUserLog] = useState<UserLog>({} as any);
  const [role, setRole] = useState<string>("");
  const [method, setMethod] = useState<string>("");
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(userLog.total / limit);
  const toast = useToast();

  // query   
  const [q, setQ] = useState<string>("");
  const [queryRole, setQueryRole] = useState<string>("");
  const [queryMethod, setQueryMethod] = useState<string>("");
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf("month").toDate(),
    moment().endOf("month").toDate(),
  ])
  const [current_time, setCurrentTime] = useState<Time>({
    hour: "00",
    minute: "00",
  });

  // handler   
  const handleQueryChange = (newQuery: string) => {
    setQ(newQuery.trim());
  };



  async function getListUserActivity() {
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
      const response = await axios.get("/transaction", {
        params: {
          limit,
          offset: page * limit,
          start_date: moment(range_date[0]).format("YYYY-MM-DD"),
          end_date: moment(range_date[1]).format("YYYY-MM-DD"),
        },
      });

      setUserLog(response.data);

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
  };
  
  useEffect(() => {
    getListUserActivity();
  }, [role, method, page, limit, range_date, current_time]);

  return (
    <TemplateAuth admin={props.admin}>
    <Flex direction={"column"} gap={"20px"}>
    <PageStep
        items={[
        {
            label: "Activities Log",
        },
        ]}
    />
    <Flex justify={"space-between"}>
        <Text fontSize={"1.9em"} fontWeight={900} color={'#555770'}>
        Activities Log
        </Text>
    </Flex>
        <ShadowContainer p={'12px'}>
        <Flex direction={"column"} w={"100%"} gap={"12px"}>
            <Flex p={"12px"} align={"center"} gap={"10px"} flexWrap={"wrap"}>
              <TableSearchFilter
                query={q}
                onQueryChange={handleQueryChange}
                onDatesChange={setRangeDate}
                placeholder="Search "
                dates={range_date}
                disabledDateFilter={true}
                enableTooltip={true}
                tooltipText="Search by ID, Identifier ID, Partner Reff, VA, or Customer Name"
              />
              <TableSearchFilter
                query={queryRole}
                onQueryChange={setQueryRole}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={"Role"}
                options={optionsRole}
                disabledDateFilter={true}
                clearValue={queryRole === ""}
              />
              <TableSearchFilter
                query={queryMethod}
                onQueryChange={setQueryMethod}
                onDatesChange={setRangeDate}
                dates={range_date}
                enabledDropdownFilter={true}
                placeholder={"Method"}
                options={optionsMethod}
                clearValue={queryMethod === ""}
              />
              <TimeSearchFilter currentTime={current_time} onTimeChange={setCurrentTime}/>
              <AButton
                isLoading={loading}
                // onClick={exportList}
                bgColor={"white"}
                color={"#2394E5"}
                borderWidth={"1px"}
                borderColor={"#2394E5"}
                leftIcon={<FiDownload />}
              >
                Export
              </AButton>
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
                      label: "ID",
                      key: "id",
                      renderValue: (trx: Transaction) => trx.id,
                    },
                    {
                      label: "Identifier ID",
                      key: "identifier_id",
                      renderValue: (trx: Transaction) => trx.identifier_id,
                    },
                    {
                      label: "Role",
                      key: "role",
                      renderValue: (trx: Transaction) => trx.role,  
                    },
                    {
                      label: "Method",
                      key: "method",
                      renderValue: (trx: Transaction) => trx.method,
                    },
                    {
                      label: "Status",
                      key: "status",
                      renderValue: (trx: Transaction) => trx.status,
                    },
                    {
                      label: "Amount",
                      key: "amount",
                      renderValue: (trx: Transaction) => trx.amount,  
                    },
                    {
                      label: "Created At",
                      key: "created_at",
                      renderValue: (trx: Transaction) => trx.created_at,  
                    },
                  ],
                  data: list_user.data,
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
    </TemplateAuth>
  )
}