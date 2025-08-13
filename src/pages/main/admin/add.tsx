import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { TemplateAuth } from '@/template-auth';
import { Flex, Image, Link, Text, useToast } from '@chakra-ui/react';
import axios from 'axios';
import { Role } from 'data-design/src/entity/Role.entity';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../cookies.util';
import {defaultErrorToastProps} from "@/util";

export const getServerSideProps = generateGetServerSideProps('admin');


export namespace AdminCreateDTO {
  export interface AdminCreateRequestData {
    name: string;
    email: string;
    password: string;
    role_id: number;
  }
}

export default function(props: WithAdminPageProps) {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminCreateDTO.AdminCreateRequestData>({
    name: '',
    email: '',
    password: '',
    role_id: '' as any
  });
  const [list_role, setListRole] = useState<Role[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const toast = useToast();

  async function init() {
    setLoading(true);
    try {
      setListRole((await axios.get('/role/filter', {
        params: {
          offset: 0,
          limit: 9999
        }
      })).data.data);
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps
      });
    } finally {
      setLoading(false);
    }
  }

  async function createAdmin() {
    setLoading(true);
    const current_errors: { [key: string]: string } = {};
  
    if (!admin.name || admin.name.length < 3) {
      current_errors['name'] = 'Name must be at least 3 characters long';
    }
  
    if (!admin.email || !/\S+@\S+\.\S+/.test(admin.email)) {
      current_errors['email'] = 'Email must be a valid email';
    }
  
    if (!admin.password) {
      current_errors['password'] = 'Password cannot be empty';
    } else if (
      admin.password &&
      (admin.password.length < 8 ||
        !/[!@#$%^&*(),.?":{}|<>]/g.test(admin.password) ||
        !/\d/g.test(admin.password))
    ) {
      current_errors['password'] =
        'Password must be at least 8 characters long and contain at least one symbol and one number';
    }
  
    if (!admin.role_id) {
      current_errors['role_id'] = 'Role cannot be empty';
    }
  
    if (Object.keys(current_errors).length > 0) {
      setErrors(current_errors);
      setLoading(false);
      return;
    }
  
    try {
      await axios.post(`/admin`, admin);
      window.location.href = '/main/admin';
    } catch (err: any) {
      toast({
        description: err.response.data.toString(),
        ...defaultErrorToastProps,
      });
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
            Add New User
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
            value: admin.name,
            error: errors['name'],
            onChange(name: string) {
              setAdmin({
                ...admin,
                name
              });
              setErrors({
                ...errors,
                name: '', // Clear name error when typing
              })
            }
          }, {
            label: 'Email',
            key: 'email',
            placeholder: 'Email',
            type: 'text',
            value: admin.email,
            error: errors['email'],
            onChange(email: string) {
              setAdmin({
                ...admin,
                email
              });
              setErrors({
                ...errors,
                email: '', // Clear email error when typing
              })
            }
          }, {
            label: 'Password',
            key: 'password',
            placeholder: 'Password',
            type: 'password',
            error: errors['password'], // Check for an empty password and display error
            value: admin.password,
            onChange(password: string) {
              setAdmin({
                ...admin,
                password
              });
          
              setErrors({
                ...errors,
                password: '', // Clear password error when typing
              });
            }
          }
          , {
            label: 'Role',
            key: 'type',
            placeholder: 'Role',
            type: 'dropdown',
            error: errors['role_id'],
            options: list_role.map((role: Role) => ({
              label: role.name,
              value: role.id
            })),
            value: admin.role_id,
            onChange(role_id: number) {
              setAdmin({
                ...admin,
                role_id
              });
              setErrors({
                ...errors,
                role_id: '', // Clear role_id error when typing
              })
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
