import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { TemplateAuth } from '@/template-auth';
import {Box, Flex, Image, Link, Text, useToast} from '@chakra-ui/react';
import axios from 'axios';
import { Permission } from 'data-design/src/entity/Permission.entity';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, initAuthorizationToken, useTokenCookie, WithAdminPageProps } from '../../../../cookies.util';
import {defaultErrorToastProps} from "@/util";
export const getServerSideProps = generateGetServerSideProps('Tambah Group Role');

export namespace AdminCreateDTO {
  export interface AdminCreateRequestData {
    name: string
  }
}

export default function(props: WithAdminPageProps) {
  const [group_role, setGroupRole] = useState<AdminCreateDTO.AdminCreateRequestData>({
    name: ''
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const toast = useToast();

  async function init() {
    //
  }

  async function createAdmin() {
    setLoading(true);
    try {
      await axios.post(`/group-role`, group_role);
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
            Add New Group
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
            }
          }]} />
          <Flex mt={'8px'}>
            <AButton
              isLoading={loading}
              onClick={createAdmin}>
              Simpan
            </AButton>
          </Flex>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
