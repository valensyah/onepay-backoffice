import { TemplateAuth } from "@/template-auth";
import { Flex, Text, useToast } from "@chakra-ui/react";
import { PageStep } from "@/components/page-step/PageStep";
import { ShadowContainer } from "@/components/shadow-container/ShadowContainer";
import { TableSearchFilter } from "@/components/table-search-filter/TableSearchFilter";
import { generateGetServerSideProps, WithAdminPageProps } from "../../../../cookies.util";
import { useEffect, useState } from "react";
import {
  AdminLogData,
    defaultErrorToastProps,
  } from "@/util";
import { FiDownload } from "react-icons/fi";
import moment from "moment";
import axios from "axios";
import { XTable } from "@/components/table/XTable";
import { AButton } from "@/components/button/AButton";
import { Pagination } from "@/components/pagination/Pagination";
import TimeSearchFilter from "@/components/table-search-filter/TimeSearchFilter";
import { ModalInfo, OnModalReady } from "@/components/modal/ModalInfo";

export const getServerSideProps =
  generateGetServerSideProps("Activities Log");

interface Admin {
  id: number;
  role: string;
  name: string;
  email: string;
}

interface User extends AdminLogData {
  id: number;
  name: string;
  role: string;
  request_method: string;
  description?: string;
  created_at: string;
}

interface AdminLogResponse {
  total: number;
  data: User[]; 
}

interface Options {
  label: string;
  value: string;
}
interface Time {
  hour: string;
  minute: string;
}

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
];

export default function ActivitiesLog(props: WithAdminPageProps) {
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [userLog, setUserLog] = useState<UserLog>({ total: 0, data: [] });
  const [role, setRole] = useState<string>("");
  const [method, setMethod] = useState<string>("");
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [modalExport, setModalExport] = useState<OnModalReady | null>(null);
  const [progressExport, setProgressExport] = useState<number>(0);
  const total_page = Math.ceil(userLog.total / limit);
  const toast = useToast();

  const [q, setQ] = useState<string>("");
  const [queryRole, setQueryRole] = useState<string>("");
  const [queryMethod, setQueryMethod] = useState<string>("");
  const [range_date, setRangeDate] = useState<Date[]>([
    moment().startOf("month").toDate(),
    moment().endOf("month").toDate(),
  ]);
  const [current_time, setCurrentTime] = useState<Time>({
    hour: "00",
    minute: "00",
  });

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
      const response = await axios.get("/admin-log", {
        params: {
          limit,
          offset: page * limit,
          start_date: moment(range_date[0]).format("YYYY-MM-DD"),
          end_date: moment(range_date[1]).format("YYYY-MM-DD"),
          role: queryRole,
          method: queryMethod,
        },
      });

      setUserLog(response.data);

      if (response.data.total === 0) {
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
          <Text fontSize={"1.9em"} fontWeight={900} color={"#555770"}>
            Activities Log
          </Text>
        </Flex>
        <ShadowContainer p={"12px"}>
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
              <TimeSearchFilter
                currentTime={current_time}
                onTimeChange={setCurrentTime}
              />
              <AButton
                isLoading={loading}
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
                      label: "Ref ID",
                      key: "ref",
                      renderValue: (user: User) => user.id,
                    },
                    {
                      label: "Name",
                      key: "name",
                      renderValue: (user: User) => user.admin?.name ?? "IT Support",
                    },
                    {
                      label: "Role",
                      key: "role",
                      renderValue: (user: User) => user.admin?.role.name ?? "-",
                    },
                    {
                      label: "IP",
                      key: "ip",
                      renderValue: (user: User) => user.ip,
                    },
                    {
                      label: "Request Method",
                      key: "method",
                      renderValue: (user: User) => user.request_method,
                    },
                    {
                      label: "Description",
                      key: "description",
                      renderValue: (user: User) => user.action_category,
                    },
                    {
                      label: "Path",
                      key: "path",
                      renderValue: (user: User) => user.request_url,
                    },
                    {
                      label: "Date Created",
                      key: "date_created",
                      renderValue: (user: User) => user.created_at,
                    },
                  ],
                  data: userLog.data,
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
    </TemplateAuth>
  );
}
