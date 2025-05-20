"use client"
import { AButton } from "@/components/button/AButton";
import { Flex, Image, Text, Card, CardBody, Badge, border } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { useState, useEffect } from "react";
import axios from "axios";
import { MasterPG } from "data-design/src/entity/MasterPG.entity";

interface SalesApproveModalProps {
  merchant?: Merchant
  onConfirm?(): void
  onCancel?(): void
  setPG: (item: any) => void
  loading?: boolean
}

export function SwitchPGModal(props: SalesApproveModalProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [pgList, setPGList] = useState<Array<MasterPG>>([]);
  
    const getListPG = async () => {
      try {
          await axios.get('/master-pg')
          .then(res => {
              console.log(res.data)
              setPGList(res.data)
          })
      } catch (error) {
          console.log(error);
      }
    }
  
    useEffect(() => {
      getListPG();
    }, [])
  return (
    <Flex
      px={"40px"}
      pt={"40px"}
      direction={'column'}
    >
        {
            pgList.length > 0 && pgList.map((item, i) => {
                return <Card 
                    key={i} 
                    padding={"0px"} 
                    mb={"16px"} 
                    cursor={"pointer"} 
                    border={selected === i ? "1px" : "none"}
                    borderColor={selected === i ? "#2394E5" : "transparent"}
                    color={selected === i ? "#2394E5" : "initial"}
                    _hover={{ border: "1px", borderColor: "#2394E5", color: "#2394E5" }}
                    onClick={() => {
                            setSelected((prev) => (prev === i ? null : i))
                            props.setPG(item);
                        }
                    }
                >
                    <CardBody padding={"16px"}>
                        <Flex direction={"row"} justify={"space-between"} alignItems={"center"}>
                            <Flex direction={"column"}>
                                <Text 
                                    fontWeight={"semibold"}
                                    fontSize={"17px"}
                                    mb={"4px"}
                                >
                                    { item.name }
                                </Text>
                                <Text
                                    fontWeight={"light"}
                                    color={"#555770"}
                                    fontSize={"12px"}
                                >
                                    { item.pg_code }
                                </Text>
                            </Flex>
                            
                            <Badge bg={"#15C59314"} color={"#15C593"} height={"fit-content"}>{ item.status }</Badge>
                        </Flex>
                    </CardBody>
                </Card>
            })
        }
    </Flex>
  );
}
