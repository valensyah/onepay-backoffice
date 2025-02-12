import { AButton } from "@/components/button/AButton";
import { XForm } from "@/components/form/XForm";
import { TemplateAuth } from "@/template-auth";
import {
  Box,
  Button,
  Flex,
  FormErrorMessage,
  IconButton,
  Image,
  Input,
  Link,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tooltip,
  Tr,
  useToast,
} from "@chakra-ui/react";
import axios from "axios";
import { Permission } from "data-design/src/entity/Permission.entity";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import {
  generateGetServerSideProps,
  initAuthorizationToken,
  useTokenCookie,
  WithAdminPageProps,
} from "../../../../cookies.util";
import { defaultErrorToastProps } from "@/util";
import { ConnectionStatus } from "@/components/form/interface";
import { XTable } from "@/components/table/XTable";
import { DeleteIcon } from "@chakra-ui/icons";
import { MasterPG } from "data-design/src/entity/MasterPG.entity";
export const getServerSideProps =
  generateGetServerSideProps("Detail Multi Biller PG");

export namespace AdminCreateDTO {
  export interface AdminCreateRequestData {
    hostname: string;
    pg_name: string;
    pg_code: string;
    pg_status: string;
    max_daily_amount: string;
    credential_pg: object;
  }
}

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const [multibill, setMultibill] =
    useState<AdminCreateDTO.AdminCreateRequestData>({
      hostname: "",
      pg_name: "",
      pg_code: "",
      pg_status: "",
      max_daily_amount: "",
      credential_pg: {},
    });
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [label, setLabel] = useState("");
  const [value, setValue] = useState("");
  const [labelError, setLabelError] = useState("");
  const [valueError, setValueError] = useState("");
  const [data, setData] = useState<{ label: string; value: string }[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = () => {
    let hasError = false;
    if (!label) {
      setLabelError("Label cannot be empty");
      hasError = true;
    }

    if (!value) {
      setValueError("Value cannot be empty");
      hasError = true;
    }

    if (!hasError) {
      setData([...data, { label, value }]);
      setLabel("");
      setValue("");
      setLabelError("");
      setValueError("");
    }

    if (hasError) {
      return;
    }
  };

  const handleDelete = (index: any) => {
    const newData = [...data];
    newData.splice(index, 1);
    setData(newData);
  };
  const toast = useToast();

  console.log("data:", data); // Add this line

  const credentialPG = data.reduce((obj: any, item: any) => {
    obj[item.label] = item.value;
    return obj;
  }, {});

  console.log("credentialPG:", credentialPG); // Add this line

  const payload = {
    ...multibill,
    credential_pg: JSON.stringify(credentialPG),
  };

  console.log("payload:", payload); // Add this line

  console.log("payload : ", payload);

  async function init() {
    setLoading(true);
    try {
      const response = await axios.get(`/multi-biller/pg/${id}`);
      const group_role = response.data;

      let parsedCredentials = {};
      try {
        parsedCredentials = JSON.parse(group_role.credential_pg);
      } catch (err) {
        console.error(
          "Failed to parse credential_pg:",
          group_role.credential_pg
        );
      }

      const credentialArray = Object.entries(parsedCredentials).map(
        ([label, value]) => ({
          label,
          value,
        })
      );
      const maxDailyAmount = group_role.max_daily_amount.split(".")[0];

      setMultibill({
        hostname: group_role.hostname,
        pg_name: group_role.name,
        pg_code: group_role.pg_code,
        pg_status: group_role.status,
        credential_pg: parsedCredentials,
        max_daily_amount: maxDailyAmount,
      });

      setData(
        credentialArray.map((item) => ({
          label: item.label,
          value: item.value as string,
        }))
      ); // Set the array for table display
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
    } finally {
      setLoading(false);
    }
  }

  async function createAdmin() {
    if (isSubmitted) return; // Prevent function from running if already submitted
    setIsSubmitted(true); // Disable button immediately
    setLoading(true);

    const current_errors: { [key: string]: string } = {};
    if (!multibill.pg_status)
      current_errors["status"] = "Status can not be empty";
    else if (!multibill.pg_name)
      current_errors["pg_name"] = "PG Name can not be empty";
    else if (
      !multibill.hostname ||
      !/^https:\/\/[a-zA-Z0-9\-\.]+\.[a-zA-Z]{2,}(\/\S*)?$/.test(
        multibill.hostname
      )
    )
      current_errors["hostname"] =
        "Hostname must be a valid https:// URL and cannot be empty";
    else if (!multibill.pg_code)
      current_errors["pg_code"] = "PG Code can not be empty";
    if (Object.keys(current_errors).length > 0) {
      setErrors(current_errors);
      setLoading(false);
      setIsSubmitted(false); // Re-enable button if there are errors
      return;
    }
    if (data.length === 0) {
      toast({
        description: "Detail Data PG cannot be empty",
        status: "error",
        position: "top",
        duration: 1000,
        isClosable: true,
      });
      setLoading(false);
      setIsSubmitted(false); // Re-enable button if there are errors
      return;
    } else if (!multibill.max_daily_amount) {
      toast({
        description: "Limit Amount of Daily cannot be empty",
        status: "error",
        position: "top",
        duration: 1000,
        isClosable: true,
      });
      setLoading(false);
      setIsSubmitted(false);
      return;
    }
    try {
      await axios.put(`/multi-biller/pg/${id}`, payload);
      toast({
        description: "PG successfully updated",
        status: "success",
        duration: 500,
        isClosable: true,
        position: "top",
        onCloseComplete: () => {
          window.location.href = "/main/multi-biller-pg";
        },
      });
    } catch (err: any) {
      toast({
        description: err.response.data,
        isClosable: true,
        duration: 5000,
        position: "top",
        status: "error",
      });
      setIsSubmitted(false); // Re-enable button if request fails
    } finally {
      setLoading(false);
    }
  }

  console.log("multibill : ", multibill);

  useEffect(() => {
    init();
  }, []);

  return (
    <TemplateAuth admin={props.admin}>
      <Flex direction={"column"} gap={"12px"}>
        <Flex align={"center"} gap={"12px"}>
          <Link onClick={() => window.history.back()}>
            <Image
              src={"/icons/icon-arrow-down-2.svg"}
              w={"40px"}
              h={"40px"}
              p={"8px"}
              transform={"rotate(90deg)"}
            />
          </Link>
          <Text fontSize={"1.9em"} fontWeight={900}>
            Edit PG
          </Text>
        </Flex>
        <Flex
          direction={"column"}
          bg={"#FFF"}
          p={"24px 24px"}
          gap={"8px"}
          borderRadius={12}
        >
          <XForm
            gap={"8px"}
            forms={[
              {
                labelSwith: "Master PG",
                key: "switch",
                type: "switch",
                value: multibill.pg_status as ConnectionStatus | undefined,
                error: errors["status"],
                onChange(status: ConnectionStatus | undefined) {
                  setMultibill({
                    ...multibill,
                    pg_status: status?.toString() || "",
                  });
                  setErrors({
                    ...errors,
                    status: "",
                  });
                },
              },
              {
                label: "PG Name",
                isRequired: true,
                key: "pg_name",
                placeholder: "PG Name",
                type: "text",
                error: errors["pg_name"],
                value: multibill.pg_name,
                onChange(name: string) {
                  setMultibill({
                    ...multibill,
                    pg_name: name,
                  });
                },
              },
              {
                label: "Hostname",
                isRequired: true,
                key: "Hostname",
                placeholder: "Hostname",
                type: "text",
                error: errors["hostname"],
                value: multibill.hostname,
                onChange(hostname: string) {
                  setMultibill({
                    ...multibill,
                    hostname,
                  });
                },
              },
              {
                label: "PG Code",
                isRequired: true,
                key: "pg_code",
                placeholder: "PG Code",
                type: "text",
                error: errors["pg_code"],
                value: multibill.pg_code,
                onChange(pg_code: string) {
                  setMultibill({
                    ...multibill,
                    pg_code,
                  });
                },
              },
              {
                label: "Limit Amount of Daily",
                isRequired: true,
                warning:
                  "fill the form will limit the cumulative total amount of transactions for all merchants to the specified threshold.",
                key: "max_daily_amount",
                placeholder: "EG: 2.000.000.000.000",
                type: "text",
                error: errors["max_daily_amount"],
                value: multibill.max_daily_amount,
                onChange(max_daily_amount: string) {
                  if (
                    /^[1-9]\d*$/.test(max_daily_amount) ||
                    max_daily_amount === ""
                  ) {
                    setMultibill({
                      ...multibill,
                      max_daily_amount,
                    });
                  }
                },
              },
            ]}
          />
          <Flex mt={"8px"}>
            <Text fontSize={"1.2em"} fontWeight={600}>
              Detail Data PG <span style={{ color: "red" }}>*</span>
            </Text>
          </Flex>
          <Flex
            borderRadius={"12px"}
            bg={"#FFF"}
            direction={"column"}
            gap={"12px"}
          >
            <Table>
              <Thead background={"#EFF0F6"}>
                <Tr>
                  <Th>Label</Th>
                  <Th>Value</Th>
                  <Th>Action</Th>
                </Tr>
              </Thead>
              <Tbody>
                {data.map((item: any, index: any) => (
                  <Tr key={index}>
                    <Td>{item.label}</Td>
                    <Td
                      style={{
                        maxWidth: "200px", // Set a max width for the cell
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap", // Prevent text from wrapping
                      }}
                    >
                      <Tooltip label={item.value} placement="top">
                        <span>{item.value}</span>
                      </Tooltip>
                    </Td>
                    <Td>
                      <IconButton
                        aria-label="Delete"
                        icon={<DeleteIcon />}
                        color={"red"}
                        onClick={() => handleDelete(index)}
                      />
                    </Td>
                  </Tr>
                ))}
                <Tr>
                  <Td>
                    <Input
                      placeholder="Enter label"
                      value={label}
                      onChange={(e) => {
                        setLabel(e.target.value);
                        setLabelError("");
                      }}
                      isInvalid={!!labelError}
                      errorBorderColor="crimson"
                    />
                    {valueError && (
                      <FormErrorMessage>{valueError}</FormErrorMessage>
                    )}
                  </Td>
                  <Td>
                    <Input
                      placeholder="Enter value"
                      value={value}
                      onChange={(e) => {
                        setValue(e.target.value);
                        setValueError("");
                      }}
                      isInvalid={!!valueError}
                      errorBorderColor="crimson"
                    />
                    {valueError && (
                      <FormErrorMessage>{valueError}</FormErrorMessage>
                    )}
                  </Td>
                  <Td></Td>
                </Tr>
              </Tbody>
            </Table>
            <Flex justifyContent="flex-end">
              <AButton
                mt={4}
                onClick={handleSubmit}
                isDisabled={!label || !value}
                width="100px"
                marginRight="50px"
              >
                Add
              </AButton>
            </Flex>
          </Flex>
          <Flex mt={"8px"}>
            <AButton
              isLoading={loading}
              onClick={createAdmin}
              disabled={isSubmitted}
            >
              Submit
            </AButton>
          </Flex>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
