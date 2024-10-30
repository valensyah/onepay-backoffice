import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { TemplateAuth } from '@/template-auth';
import { Box, Flex, Image, Link, Text, useToast } from '@chakra-ui/react';
import axios from 'axios';
import { Permission } from 'data-design/src/entity/Permission.entity';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  initAuthorizationToken,
  useTokenCookie,
  WithAdminPageProps,
} from '../../../../cookies.util';
import { defaultErrorToastProps } from '@/util';
export const getServerSideProps =
  generateGetServerSideProps('Tambah Group Role');

export namespace AdminCreateDTO {
  export interface AdminCreateRequestData {
    name: string;
    email: string;
    password: string;
    type: string;
  }
}

export default function (props: WithAdminPageProps) {
  const [group_role, setGroupRole] =
    useState<AdminCreateDTO.AdminCreateRequestData>({
      name: '',
      email: '',
      password: '',
      type: '',
    });
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const toast = useToast();

  async function init() {
    //
  }

  async function createAdmin() {
    setLoading(true);

    const current_errors: { [key: string]: string } = {};
    if (!group_role.name || group_role.name.length < 5)
      current_errors['name'] =
        'Name can not be empty and must be at least 5 characters long';
    else if (
      !group_role.email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(group_role.email)
    )
      current_errors['email'] = 'Invalid email format';
    else if (
      !group_role.password ||
      !/^(?=.*\d)(?=.*[!@#$%^&*])(?=.*[a-z])(?=.*[A-Z]).{8,}$/.test(
        group_role.password,
      )
    )
      current_errors['password'] =
        'Password cannot be empty, and must be at least 8 characters long, contain at least one number and one special character';
    else if (!group_role.type) current_errors['type'] = 'Type can not be empty';
    if (Object.keys(current_errors).length > 0) {
      setErrors(current_errors);
      setLoading(false);
      return;
    }
    try {
      await axios.post(`/partner`, group_role);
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
            Add New Partner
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
                label: 'Name',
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
                },
              },
              {
                label: 'Type',
                isRequired: true,
                key: 'type',
                placeholder: 'Type',
                type: 'dropdown',
                error: errors['type'],
                value: group_role.type,
                options: [
                  { label: 'Third Party', value: 'THIRD_PARTY' },
                  { label: 'Partner', value: 'PARTNER' },
                  { label: 'Aggregator', value: 'AGGREGATOR' },
                  { label: 'Team', value: 'TEAM' },
                ],
                onChange(type: string) {
                  setGroupRole({
                    ...group_role,
                    type,
                  });
                },
              },
              {
                label: 'Email',
                isRequired: true,
                key: 'email',
                placeholder: 'Email',
                type: 'text',
                error: errors['email'],
                value: group_role.email,
                onChange(email: string) {
                  setGroupRole({
                    ...group_role,
                    email,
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
                },
              },
            ]}
          />
          <Flex mt={'8px'}>
            <AButton isLoading={loading} onClick={createAdmin}>
              Simpan
            </AButton>
          </Flex>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
