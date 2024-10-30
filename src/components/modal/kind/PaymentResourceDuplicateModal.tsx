import { AButton } from "@/components/button/AButton";
import { Checkbox, Flex, Image, Modal, Text } from "@chakra-ui/react";
import { AssignPaymentMethod } from "data-design/src/entity/AssignPaymentMethod.entity";
import { ChannelStatus } from "data-design/src/entity/MasterChannel.entity";
import { useEffect, useState } from "react";

interface PaymentResourceDuplicateModalProps {
  data: AssignPaymentMethod[]
  merchant_base_url?: string
  disabled_logo?: boolean
  onConfirm?(remove_id: number[]): void
  onCancel?(): void
  loading?: boolean
}

export function PaymentResourceDuplicateModal(props: PaymentResourceDuplicateModalProps) {
  const [dataModal, setDataModal] = useState<AssignPaymentMethod[]>([])
  const [dataModalIDInit, setDataModalIDInit] = useState<number[]>([]);
  const [dataModalID, setDataModalID] = useState<number[]>([]);
  const [buttonSubmitDisabled, setButtonSubmitDisabled] = useState<boolean>(true)

  function onClick(param_id: number) {
    const index = dataModalID.indexOf(param_id);

    if (index !== -1) {
      const updatedDataModalID = [...dataModalID.slice(0, index), ...dataModalID.slice(index + 1)];
      setDataModalID(updatedDataModalID);
    } else {
      setDataModalID([...dataModalID, param_id]);
    }
  }

  function onSubmit() {
    const updatedDataModalIDInit = dataModalIDInit.filter(id => !dataModalID.includes(id));
    props.onConfirm && props.onConfirm(updatedDataModalIDInit)
  }

  useEffect(() => {
    setDataModal(props.data)
    const ids: number[] = props.data.map(item => item.id);
    setDataModalIDInit(ids);
    setDataModalID(ids);
  }, [])

  useEffect(() => {
    const filteredDataModal = dataModal.filter(item => dataModalID.includes(item.id));

    const channelIds = filteredDataModal.map(item => item.channel.id);
    const duplicateChannelIds = new Set(channelIds).size !== channelIds.length;

    setButtonSubmitDisabled(duplicateChannelIds);
  }, [dataModalID]);

  return (
    <Flex maxHeight={'80vh'}
      direction={'column'}
      pt={8}
      pb={5}
      px={8}>
      <Text fontWeight={800} fontSize={'24px'}>
        Warning: Payment channels cannot be the same
      </Text>
      <Text fontWeight={400} fontSize={'24px'} color={'#7E8587'}>
        The payment channel assigned to the merchant cannot be the same
      </Text>
      <Flex direction={'column'} overflow={'auto'} mt={10} gap={'40px'}>
        {
          props.data.map((data: AssignPaymentMethod, j: number) => (
            <Flex key={j} p={'8px 16px'} borderWidth={'0.5px'} borderColor={'#D9DBE9'}>
              <Flex align={'center'} marginRight={'10px'}>
                <Checkbox
                  fontWeight={700}
                  isChecked={dataModalID?.includes(data.id)}
                  onChange={() => onClick(data.id)}
                />
              </Flex>
              {
                !props.disabled_logo && (
                  <Flex align={'center'} marginRight={'17px'}>
                    <Image
                      w={'50px'}
                      h={'30px'}
                      objectFit={'contain'}
                      src={`${props.merchant_base_url}/logos/${data.channel?.photo_file_name}`}
                    />
                  </Flex>
                )
              }
              <Flex direction={'column'}>
                <Flex direction={'row'} align={'center'}>
                  <Text textAlign="left" fontSize={'17px'} fontWeight={'600'} textTransform={"uppercase"}>
                    {data.channel?.name}
                  </Text>
                  <Text
                    ml={'5px'}
                    align={'center'}
                    gap={'10px'}
                    bg={'#EFF6F7'}
                    p={'2px 4px'}
                    borderRadius={8}
                    fontWeight={600}
                    color={'#7E8587'}
                    fontSize={'12px'}>
                    {data.pg.name}
                  </Text>
                </Flex>
                <Flex mt={'6px'}>
                  <Text
                    bg={data.channel.status === ChannelStatus.ACTIVE ? 'rgba(21, 197, 147, 0.08)' : 'rgba(255, 51, 85, 0.05)'}
                    color={data.channel.status === ChannelStatus.ACTIVE ? '#15C593' : 'E70000'}
                    p={'2px 4px'}
                    borderRadius={8}
                    fontWeight={600}
                    fontSize={'12px'}>
                    {data.channel.status}
                  </Text>
                </Flex>
              </Flex>
            </Flex>
          ))
        }
      </Flex>

      <Flex
        mt={'40px'}
        gap={'12px'}>
        <AButton variant={'outline'}
          flex={1}
          onClick={props.onCancel}>
          Close
        </AButton>
        <AButton
          flex={1}
          onClick={buttonSubmitDisabled ? undefined : onSubmit}
          bgColor={buttonSubmitDisabled ? '#D7E1E4' : '#e70000'}
          cursor={buttonSubmitDisabled ? 'not-allowed' : undefined}
        >
          Submit Channel
        </AButton>
      </Flex>
    </Flex>
  );
}
