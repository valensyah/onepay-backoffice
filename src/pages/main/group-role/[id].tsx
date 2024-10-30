import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { TemplateAuth } from '@/template-auth';
import { Box, Flex, Image, Link, Text, useToast } from '@chakra-ui/react';
import axios from 'axios';
import { GroupRole } from 'data-design/src/entity/GroupRole.entity';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, initAuthorizationToken, useTokenCookie, WithAdminPageProps } from '../../../../cookies.util';
import {defaultErrorToastProps} from "@/util";
export const getServerSideProps = generateGetServerSideProps('Detail GroupRole');

export namespace GroupRoleUpdateDTO {
  export interface GroupRoleUpdateRequestData {
    name?: string
  }
}

export default function(props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const [group_role, setGroupRole] = useState<GroupRoleUpdateDTO.GroupRoleUpdateRequestData>({});
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState<boolean>(false);
  const toast = useToast();


  async function init() {
    setLoading(true);
    try {
      const group_role: GroupRole = (await axios.get(`/group-role/${id}`)).data;
      setGroupRole(group_role);
    } catch (err: any) {
      console.log(err);
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function updateGroupRole() {
    setLoading(true);
    try {
      await axios.put(`/group-role/${id}`, group_role);
      window.location.href = '/main/group-role';
    } catch (err: any) {
      if(!group_role.name){
        const current_errors: { [key: string]: string } = {};
        current_errors['name'] = 'Name can not be empty';
        setErrors(current_errors);
        return;
      }if (Object.keys(errors).length === 0) {
        // No empty fields, handle other errors (if any) here
        toast({
          description: err.response.data.toString(),
          ...defaultErrorToastProps
        });
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    init();
  }, []);

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex 
        direction={'column'}
        gap={'12px'}>
        <Flex 
          align={'center'}
          gap={'12px'}>
          <Link onClick={() => window.history.back()}>
            <Image 
              src={'/icons/icon-arrow-down-2.svg'}
              w={'40px'}
              h={'40px'}
              p={'8px'}
              transform={'rotate(90deg)'} />
          </Link>
          <Text 
            fontSize={'1.9em'}
            fontWeight={900}>
            Edit Group
          </Text>
        </Flex>
        <Flex
          direction={'column'} 
          bg={'#FFF'}
          p={'24px 24px'}
          gap={'8px'}
          borderRadius={12}>
          <XForm gap={'8px'} forms={[{
            label: 'Name',
            key: 'name',
            placeholder: 'Name',
            type: 'text',
            error: errors['name'],
            value: group_role.name,
            onChange(name: string) {
              setGroupRole({
                ...group_role,
                name
              });
              setErrors({
                ...errors,
                name: ''
              })
            },
          }]} />
          <Flex mt={'8px'}>
            <AButton 
              isLoading={loading}
              onClick={updateGroupRole}>
              Simpan
            </AButton>
          </Flex>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
