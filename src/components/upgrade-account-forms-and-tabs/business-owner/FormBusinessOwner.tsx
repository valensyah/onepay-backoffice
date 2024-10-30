import { Flex, Text } from "@chakra-ui/react";
import axios from "axios";
import { GeneralConstant, GeneralConstantType } from "data-design/src/entity/GeneralConstant.entity";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { useEffect, useState } from "react";
import { XForm } from "../../form/XForm";

interface FormBusinessOwnerProps {
  merchant?: Merchant
}

export function FormBusinessOwner(props: FormBusinessOwnerProps) {
  const [list_pic_role, setPICRole] = useState<GeneralConstant[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  async function init() {
    setLoading(true);
    try {
      const params = {
        limit: Number.MAX_SAFE_INTEGER,
        offset: 0
      };
      setPICRole((await axios.get('/general-constant', { params: { ...params, type: GeneralConstantType.PIC_ROLE } })).data.data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    init();
  }, []);

  return (
    <Flex 
      p={'8px 24px'}
      direction={'column'}
      gap={'6px'}>
      <Text
        fontWeight={600}>
        Business Owner
      </Text>
      <XForm 
        type={'spec1'}
        gap={0}
        forms={[{
          label: 'Role within Company',
          key: '',
          prefix: ':',
          type: 'constant',
          value: props.merchant?.merchant_legal_entity_detail[0]?.pic_role.label ?? props.merchant?.merchant_personal_detail[0]?.pic_role.label,
          placeholder: 'Role within Company'
        }]} />
    </Flex>
  );
}
