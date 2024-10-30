import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { TemplateAuth } from '@/template-auth';
import { Box, Flex, Image, Link, Text, useToast } from '@chakra-ui/react';
import axios from 'axios';
import { GroupRole } from 'data-design/src/entity/GroupRole.entity';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  initAuthorizationToken,
  useTokenCookie,
  WithAdminPageProps,
} from '../../../../cookies.util';
import { defaultErrorToastProps } from '@/util';
import { da } from 'date-fns/locale';
export const getServerSideProps =
  generateGetServerSideProps('Detail GroupRole');

export namespace GroupRoleUpdateDTO {
  export interface GroupRoleUpdateRequestData {
    name?: string;
    email?: string;
    password?: string;
  }
}

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const [group_role, setGroupRole] =
    useState<GroupRoleUpdateDTO.GroupRoleUpdateRequestData>({});
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState<boolean>(false);
  const toast = useToast();

  async function init() {
    setLoading(true);
    try {
      const group_role: GroupRole = (await axios.get(`/partner/${id}`)).data;
      setGroupRole({
        ...group_role,
        password: '',
      });
    } catch (err: any) {
      console.log(err);
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function updateGroupRole() {
    setLoading(true);
    const current_errors: { [key: string]: string } = {};
    if (!group_role.name || group_role.name.length < 5)
      current_errors['name'] =
        'Name can not be empty and must be at least 5 characters long';
    if (
      !group_role.email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(group_role.email)
    )
      current_errors['email'] = 'Invalid email format';
    if (
      group_role.password &&
      (group_role.password.length < 8 ||
        !/[!@#$%^&*(),.?":{}|<>]/g.test(group_role.password) ||
        !/\d/g.test(group_role.password))
    )
      current_errors['password'] =
        'Password cannot be empty, and must be at least 8 characters long, contain at least one number and one special character';
     if (Object.keys(current_errors).length > 0) {
       setErrors(current_errors);
       setLoading(false);
       return;
     }
    try {
      const data_group_role = {...group_role};
      await axios.put(`/partner/${id}`, data_group_role);
      window.location.href = '/main/partner';
    } catch (err: any) {
      if (Object.keys(errors).length === 0) {
        toast({
          description: err.response.data.toString(),
          ...defaultErrorToastProps,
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
    <TemplateAuth admin={props.admin}>
      <Flex direction={'column'} gap={'12px'}>
        <Flex align={'center'} gap={'12px'}>
          <Link onClick={() => window.history.back()}>
            <Image
              src={'/icons/icon-arrow-down-2.svg'}
              w={'40px'}
              h={'40px'}
              p={'8px'}
              transform={'rotate(90deg)'}
            />
          </Link>
          <Text fontSize={'1.9em'} fontWeight={900}>
            Edit Partner
          </Text>
        </Flex>
        <Flex
          direction={'column'}
          bg={'#FFF'}
          p={'24px 24px'}
          gap={'8px'}
          borderRadius={12}
        >
          <XForm
            gap={'8px'}
            forms={[
              {
                label: `Name`,
                isRequired: true,
                key: 'name',
                placeholder: 'Name',
                type: 'text',
                error: errors['name'],
                value: group_role.name,
                onChange(name: string) {
                  setGroupRole({
                    ...group_role,
                    name,
                  });
                  setErrors({
                    ...errors,
                    name: '',
                  });
                },
              },
              {
                label: 'Email',
                key: 'email',
                isRequired: true,
                placeholder: 'Email',
                type: 'text',
                error: errors['email'],
                value: group_role.email,
                onChange(email: string) {
                  setGroupRole({
                    ...group_role,
                    email,
                  });
                  setErrors({
                    ...errors,
                    email: '',
                  });
                },
              },
              {
                label: 'Password',
                key: 'password',
                placeholder: 'Password',
                type: 'password',
                error: errors['password'],
                value: group_role.password,
                onChange(password: string) {
                  setGroupRole({
                    ...group_role,
                    password,
                  });
                  setErrors({
                    ...errors,
                    password: '',
                  });
                },
              },
            ]}
          />
          <Flex mt={'8px'}>
            <AButton isLoading={loading} onClick={updateGroupRole}>
              Simpan
            </AButton>
          </Flex>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
