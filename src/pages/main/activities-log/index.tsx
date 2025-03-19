import { TemplateAuth } from "@/template-auth";
import { Flex, Text, useToast } from "@chakra-ui/react";
import { PageStep } from "@/components/page-step/PageStep";
import { ShadowContainer } from "@/components/shadow-container/ShadowContainer";
import { TableSearchFilter } from "@/components/table-search-filter/TableSearchFilter";
import {
  generateGetServerSideProps,
  WithAdminPageProps,
} from "../../../../cookies.util";
import { useEffect, useState } from "react";
import { AdminLogData, defaultErrorToastProps } from "@/util";
import { FiDownload } from "react-icons/fi";
import moment from "moment";
import axios from "axios";
import { XTable } from "@/components/table/XTable";
import { AButton } from "@/components/button/AButton";
import { Pagination } from "@/components/pagination/Pagination";
import TimeSearchFilter from "@/components/table-search-filter/TimeSearchFilter";
import { ModalInfo, OnModalReady } from "@/components/modal/ModalInfo";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { AdminLog } from "data-design/src/entity/AdminLog.entity";

export const getServerSideProps = generateGetServerSideProps("Activities Log");

interface Admin {
  id: number;
  role: string;
  name: string;
  email: string;
}

interface AdminLogResponse {
  total: number;
  data: AdminLog[];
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
  const [userLog, setUserLog] = useState<AdminLogResponse>({
    total: 0,
    data: [],
  });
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
          search: q,
          offset: page * limit,
          start_date: moment(range_date[0]).format("YYYY-MM-DD"),
          end_date: moment(range_date[1]).format("YYYY-MM-DD"),
          role_name: queryRole,
          request_method: queryMethod,
          time: `${current_time.hour}:${current_time.minute}:00`,
          search: q,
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
      const totalData = userLog.total ?? 0;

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
        const data = await axios.get("/admin-log/export", {
          params: {
            limit: take,
            search: q,
            offset: skip,
            start_date: moment(range_date[0]).format("YYYY-MM-DD"),
            end_date: moment(range_date[1]).format("YYYY-MM-DD"),
            role_name: queryRole,
            request_method: queryMethod,
            time: `${current_time.hour}:${current_time.minute}`,
            search: q,
          },
        });

        bufferList.push(data.data.buffer);
        skip = skip + take;
        setProgressExport((i / totalFile) * 100);
      }

      const zip = new JSZip();

      let i = 1;
      bufferList.forEach((file: any) => {
        zip.file(`Activites Log Part ${i}.xlsx`, file.data);
        i = i + 1;
      });

      const content = await zip.generateAsync({ type: "blob" });
      setTimeout(() => {
        saveAs(
          content,
          `Activites Log List ${moment().format("DD-MM-YYYY HH-mm-ss")}.zip`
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

  useEffect(() => {
    getListUserActivity();
    setPage(0);
  }, [q, queryRole, queryMethod, range_date, current_time]);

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
                onClick={exportList}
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
                      renderValue: (user: AdminLog) => user.id,
                    },
                    {
                      label: "Name",
                      key: "name",
                      renderValue: (user: AdminLog) =>
                        user.admin?.name ?? "IT Support",
                    },
                    {
                      label: "Role",
                      key: "role",
                      renderValue: (user: AdminLog) =>
                        user.admin?.role.name ?? "-",
                    },
                    {
                      label: "IP",
                      key: "ip",
                      renderValue: (user: AdminLog) => user.ip,
                    },
                    {
                      label: "Request Method",
                      key: "method",
                      renderValue: (user: AdminLog) => user.request_method,
                    },
                    {
                      label: "Description",
                      key: "description",
                      renderValue: (user: AdminLog) => user.action_category,
                    },
                    {
                      label: "Path",
                      key: "path",
                      renderValue: (user: AdminLog) => user.request_url,
                    },
                    {
                      label: "Date Created",
                      key: "date_created",
                      renderValue: (user: AdminLog) => user.created_at,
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
                    getListUserActivity();
                  }}
                  onPageChange={(newPage) => {
                    setPage(newPage);
                    getListUserActivity();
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
