import { XForm } from "@/components/form/XForm";
import { Flex, Text, Image } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import moment from "moment";


interface TabHistoryApprovalProps {
  merchant?: Merchant
}

export function TabHistoryApproval(props: TabHistoryApprovalProps) {
  
  return (
    <Flex
        direction={'column'}
        gap={'16px'}>
        <Flex 
            p={'8px 24px'}
            direction={'column'}
            gap={'6px'}>
            <Text
                fontWeight={600}>
                History
            </Text>
            {props.merchant?.list_approval.map((value) => {
                let temp: any = [];
                try {
                  temp = JSON.parse(value.reason!);
                } catch (error) {

                }
                if (temp.includes("Others")) {
                  temp = temp.filter((e: any) => e !== "Others");
                  temp = temp.map((e: any) => {
                    if (e.hasOwnProperty("others")) {
                      return e.others;
                    } else {
                      return e;
                    }
                  })
                }
                return <>
                    <Flex direction={'row'} gap={2} mb={5}>
                      <Image src={'/icons/progress-status.svg'} width={5} height={5} mt={3}/>
                      <Flex direction={'column'}>
                        <Text fontSize={'12px'}>
                          {moment(value.created_at).format("YYYY-MM-DD HH:mm:ss")}
                        </Text>
                        <Text fontWeight={'bold'}>
                          {value.level}
                        </Text>
                        <Text hidden={!(value.admin?.name)}>
                          {value.admin?.name}  {' | ' + value.admin?.role.name}
                        </Text>
                        <Text>
                          {value.reason && 'Reason : ' + temp.join(', ')}
                        </Text>
                      </Flex>
                    </Flex>
                </>
            })}
        </Flex>
    </Flex>
  );
}
