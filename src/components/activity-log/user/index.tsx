import { Box, Code, Flex, Text, useToast } from "@chakra-ui/react";
import { TableSearchFilter } from "@/components/table-search-filter/TableSearchFilter";
import { generateGetServerSideProps } from "../../../../cookies.util";
import { useEffect, useState } from "react";
import { defaultErrorToastProps, openExcelBuffer } from "@/util";
import { FiDownload } from "react-icons/fi";
import moment from "moment";
import axios from "axios";
import { XTable } from "@/components/table/XTable";
import { AButton } from "@/components/button/AButton";
import { Pagination } from "@/components/pagination/Pagination";
import TimeSearchFilter from "@/components/table-search-filter/TimeSearchFilter";
import { OnModalReady } from "@/components/modal/ModalInfo";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { AdminLog } from "data-design/src/entity/AdminLog.entity";
import TimeRangeSearchFilter from "@/components/table-search-filter/TimeSearchRangeFilter";
import { ChakraJsonDisplay } from "@/components/json/json-formatter";

export const getServerSideProps = generateGetServerSideProps("Activities Log");

interface TimeRange {
  start: {
    hour: string;
    minute: string;
  };
  end: {
    hour: string;
    minute: string;
  };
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
enum ActivitesTabType {
  ACTIVITIES_USER = "ACTIVITIES_USER",
  ACTIVITIES_CORE = "ACTIVITIES_CORE",
}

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

export default function ActivityUser() {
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
    moment().startOf("day").toDate(),
    moment().endOf("day").toDate(),
  ]);
  const [timeRange, setTimeRange] = useState<TimeRange>({
    start: { hour: "00", minute: "00" },
    end: { hour: "23", minute: "59" },
  });
  const [timeFilterEnabled, setTimeFilterEnabled] = useState<boolean>(false);
  const [optionsRole, setOptionsRole] = useState<Options[]>([]);

  const handleQueryChange = (newQuery: string) => {
    setQ(newQuery.trim());
  };

  const buildRequestParams = () => {
    const params: any = {
      limit,
      search: q,
      offset: page * limit,
      start_date: moment(range_date[0]).format("YYYY-MM-DD"),
      end_date: moment(range_date[1]).format("YYYY-MM-DD"),
      role_name: queryRole,
      request_method: queryMethod,
    };

    if (timeFilterEnabled) {
      params.start_time = `${timeRange.start.hour}:${timeRange.start.minute}`;
      params.end_time = `${timeRange.end.hour}:${timeRange.end.minute}`;
    }

    return params;
  };

  async function getRoleList() {
    try {
      const response = await axios.get("/role");
      const data = response.data.data;
      const optionsRole = data.map((role: any) => ({
        label: role.name,
        value: role.name,
      }));
      setOptionsRole(optionsRole);
      return optionsRole;
    } catch (err: any) {
      const errorDescription =
        err.response?.data?.toString() || err.message || "An unexpected error occurred.";
      toast({
        description: errorDescription,
        ...defaultErrorToastProps,
      });
    }
  }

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
        params: buildRequestParams(),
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

  // async function exportList() {
  //   setLoading(true);

  //   if (!range_date[0] || !range_date[1]) {
  //     return;
  //   }

  //   if (moment(range_date[1]).diff(range_date[0], "days") >= 90) {
  //     toast({
  //       description: "Date cannot be over than 3 months",
  //       ...defaultErrorToastProps,
  //     });
  //     return;
  //   }

  //   try {
  //     const totalData = userLog.total ?? 0;

  //     if (totalData === 0) {
  //       console.log(process.env.LIMIT_EXPORT_DATA ?? 25000);
  //       toast({
  //         description: "No transactions found for export.",
  //         ...defaultErrorToastProps,
  //       });
  //       return;
  //     }

  //     modalExport?.open();
  //     const limitData: number | any = process.env.LIMIT_EXPORT_DATA ?? 25000;
  //     const totalFile = Math.ceil(totalData / limitData);

  //     const take = parseInt(limitData);
  //     let skip = 0;

  //     const bufferList = [];

  //     for (let i = 1; i <= totalFile; i++) {
  //       const data = await axios.get("/admin-log-export", {
  //         params: buildRequestParams(),
  //         responseType: "arraybuffer",
  //       });

  //       bufferList.push(data.data.buffer);
  //       skip = skip + take;
  //       setProgressExport((i / totalFile) * 100);
  //     }

  //     const zip = new JSZip();

  //     let i = 1;
  //     bufferList.forEach((file: any) => {
  //       zip.file(`Activites Log Part ${i}.xlsx`, file.data);
  //       i = i + 1;
  //     });

  //     const content = await zip.generateAsync({ type: "blob" });
  //     setTimeout(() => {
  //       saveAs(
  //         content,
  //         `Activites Log List ${moment().format("DD-MM-YYYY HH-mm-ss")}.zip`
  //       );
  //     }, 1000);
  //   } catch (err: any) {
  //     let errorDescription = "";
  //     if (err.response?.data instanceof ArrayBuffer) {
  //       const decodedString = new TextDecoder().decode(
  //         new Uint8Array(err.response.data)
  //       );
  //       errorDescription = decodedString;
  //     } else if (err.response?.data) {
  //       errorDescription = err.response.data.toString();
  //     } else {
  //       errorDescription = err.message || "An unexpected error occurred.";
  //     }
  //     toast({
  //       description: errorDescription,
  //       ...defaultErrorToastProps,
  //     });
  //   } finally {
  //     setTimeout(() => {
  //       setLoading(false);
  //       setProgressExport(0);
  //       modalExport?.close();
  //     }, 1000);
  //   }
  // }

  async function exportList() {
    setLoading(true);

    try {
      const data = await axios.get('/admin-log-export', {
        params: {
        },
        responseType: 'arraybuffer'
      })
      openExcelBuffer(data.data, `User Activity Export ${moment().toISOString()}` )
    } catch(err: any) {
      alert(err.toString())
    } finally {
      setLoading(false)
    }
  }


  const handleStartTimeChange = (time: { hour: string; minute: string }) => {
    setTimeRange((prev) => ({
      ...prev,
      start: time,
    }));
    setTimeFilterEnabled(true);
  };

  const handleEndTimeChange = (time: { hour: string; minute: string }) => {
    setTimeRange((prev) => ({
      ...prev,
      end: time,
    }));
    setTimeFilterEnabled(true);
  };

  const resetTimeFilter = () => {
    setTimeRange({
      start: { hour: "00", minute: "00" },
      end: { hour: "23", minute: "59" },
    });
    setTimeFilterEnabled(false);
  };

  useEffect(() => {
    getListUserActivity();
    getRoleList();
    setPage(0);
  }, [q, queryRole, queryMethod, range_date, timeRange, timeFilterEnabled]);

  useEffect(() => {
    getListUserActivity();
    setPage(0);
  }, [q, queryRole, queryMethod, range_date]);

  useEffect(() => {
    if (isLoadedDataInit) {
      getListUserActivity();
    }
  }, [page, limit, range_date]);

  return (
    <>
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
        <TimeRangeSearchFilter
          startTime={timeRange.start}
          endTime={timeRange.end}
          onStartTimeChange={handleStartTimeChange}
          onEndTimeChange={handleEndTimeChange}
          onReset={resetTimeFilter}
          enabled={timeFilterEnabled}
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
      <Flex borderRadius={"12px"} bg={"#FFF"} direction={"column"} gap={"12px"}>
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
                renderValue: (user: AdminLog) => user.admin?.role.name ?? "-",
              },
              {
                label: "IP",
                key: "ip",
                renderValue: (user: AdminLog) => user.ip,
              },
              {
                label: "Device",
                key: "device",
                renderValue: (user: AdminLog) => user.device,
              },
              {
                label: "Browser",
                key: "browser",
                renderValue: (user: AdminLog) => user.browser,
              },
              {
                label: "Request Method",
                key: "method",
                renderValue: (user: AdminLog) => user.request_method,
              },
              {
                label: "DTO",
                key: "DTO",
                renderValue: (user: AdminLog) => {
                  if (!user?.log) return "-";

                  try {
                    const data = JSON.parse(user.log || "{}");
                    return (
                      <ChakraJsonDisplay data={data} isLimit maxChars={50} />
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
                          maxH="50px"
                          maxW="100px"
                          overflowY="auto"
                          width="100%"
                          fontSize="xs"
                        >
                          {user.request_body}
                        </Code>
                      </Box>
                    );
                  }
                },
              },
              {
                label: "Response Data",
                key: "response_data",
                renderValue: (user: AdminLog) => {
                  if (!user?.response_body) return "-";

                  try {
                    const data = JSON.parse(user.response_body || "{}");
                    return (
                      <ChakraJsonDisplay data={data} isLimit maxChars={50} />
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
                          maxH="50px"
                          maxW="100px"
                          overflowY="auto"
                          width="100%"
                          fontSize="xs"
                        >
                          {user.request_body}
                        </Code>
                      </Box>
                    );
                  }
                },
              },
              {
                label: "Description",
                key: "description",
                renderValue: (user: AdminLog) => user.action_category,
              },
              {
                label: "Date Created",
                key: "date_created",
                renderValue: (user: AdminLog) =>
                  moment(user.created_at).format("DD-MM-YYYY HH:mm:ss"),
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
    </>
  );
}
