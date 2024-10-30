import { AButton } from "@/components/button/AButton";
import { Checkbox, Flex, Image, Radio, RadioGroup, Stack, Text, Textarea } from "@chakra-ui/react";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { Dispatch, SetStateAction, useEffect, useState } from "react";

interface KYCDeclineModalProps {
  merchant?: Merchant
  onConfirm?(): void
  onCancel?(): void
  loading?: boolean
  onChange?(value: string): void
  reason?: string
}

export function KYCDeclineModal(props: KYCDeclineModalProps) {
  const [checkedItems, setCheckedItems] = useState<boolean[]>(() => {
    let temp: string[] = [];
    try {
      temp = JSON.parse(props.reason!);
    } catch (error) {

    }
    return [temp.includes("Error input basic information"), temp.includes("Bank Account is not valid"), temp.includes("Error upload document"), temp.includes("Others")]
  });
  const [reasonTextArea, setReasonTextArea] = useState<string>('');

  useEffect(() => {
    if (checkedItems[3]) {
      let temp: any = [];
      try {
        temp = JSON.parse(props.reason!);
      } catch (error) {

      }
      temp = temp.filter((e: any) => !e.hasOwnProperty("others"))
      temp.push({ others: reasonTextArea.trim().replace(/\n/g, ', ') });
      props.onChange!(JSON.stringify(temp));
    }
    if (!checkedItems[3]) {
      let temp: any = [];
      try {
        temp = JSON.parse(props.reason!);
      } catch (error) {

      }
      temp = temp.filter((e: any) => !e.hasOwnProperty("others"))
      props.onChange!(JSON.stringify(temp));
    }
  }, [checkedItems, reasonTextArea]);

  return (
    <Flex
      pt={'20px'}
      direction={'column'}>
      <Image
        w={'64px'}
        h={'64px'}
        objectFit={'contain'}
        src={'/icons/icon-modal-block.svg'} />
      <Text
        mt={'12px'}
        fontWeight={700}
        fontSize={'1.3em'}>
        Confirm Decline
      </Text>
      <Text
        mt={'5px'}
        fontSize={'.95em'}
        lineHeight={1.3}>
        You about to decline "{props.merchant?.merchant_legal_entity_detail[0]?.business_name ?? props.merchant?.merchant_personal_detail[0]?.business_name}".
      </Text>
      <Stack mt={'12px'} direction='column'>
        <Checkbox isChecked={checkedItems[0]} onChange={(e) => setCheckedItems(checkedItems.map((value, index) => {
          if (index === 0) {
            const valueto = "Error input basic information";
            let temp: string[] = [];
            try {
              temp = JSON.parse(props.reason!);
            } catch (error) {

            }
            if (e.target.checked) {
              temp.push(valueto);
            } else {
              temp = temp.filter((e) => e !== valueto);
            }
            props.onChange!(JSON.stringify(temp));
            return value = e.target.checked;
          } else {
            return value;
          }
        }))}>
          Error input basic information
        </Checkbox>
        <Checkbox isChecked={checkedItems[1]} onChange={(e) => setCheckedItems(checkedItems.map((value, index) => {
          if (index === 1) {
            const valueto = "Bank Account is not valid";
            let temp: string[] = [];
            try {
              temp = JSON.parse(props.reason!);
            } catch (error) {

            }
            if (e.target.checked) {
              temp.push(valueto);
            } else {
              temp = temp.filter((e) => e !== valueto);
            }
            props.onChange!(JSON.stringify(temp));
            return value = e.target.checked;
          } else {
            return value;
          }
        }))}>
          Bank Account is not valid
        </Checkbox>
        <Checkbox isChecked={checkedItems[2]} onChange={(e) => setCheckedItems(checkedItems.map((value, index) => {
          if (index === 2) {
            const valueto = "Error upload document";
            let temp: string[] = [];
            try {
              temp = JSON.parse(props.reason!);
            } catch (error) {

            }
            if (e.target.checked) {
              temp.push(valueto);
            } else {
              temp = temp.filter((e) => e !== valueto);
            }
            props.onChange!(JSON.stringify(temp));
            return value = e.target.checked;
          } else {
            return value;
          }
        }))}>
          Error upload document
        </Checkbox>
        <Checkbox isChecked={checkedItems[3]} onChange={(e) => setCheckedItems(checkedItems.map((value, index) => {
          if (index === 3) {
            const valueto = "Others";
            let temp: string[] = [];
            try {
              temp = JSON.parse(props.reason!);
            } catch (error) {

            }
            if (e.target.checked) {
              temp.push(valueto);
            } else {
              temp = temp.filter((e) => e !== valueto);
            }
            props.onChange!(JSON.stringify(temp));
            return value = e.target.checked;
          } else {
            return value;
          }
        }))}>
          Others (please explain below)
        </Checkbox>
        <Textarea placeholder='Please tell a reason about your decision' hidden={!checkedItems[3]} value={reasonTextArea}
          onChange={(e) => setReasonTextArea(e.target.value)} />
      </Stack>
      <Flex
        mt={'18px'}
        gap={'12px'}>
        <AButton
          flex={1}
          variant={'outline'}
          borderColor={'#7E8587'}
          color={'#7E8587'}
          onClick={props.onCancel}>
          Cancel
        </AButton>
        <AButton
          flex={1}
          isLoading={props.loading}
          bg={'#E70000'}
          _hover={{
            bg: '#AA0000',
          }}
          color={'#FFF'}
          onClick={props.onConfirm}>
          Confirm Decline
        </AButton>
      </Flex>
    </Flex>
  );
}
