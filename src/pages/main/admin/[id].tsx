import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { ModalInfo, OnModalReady } from '@/components/modal/ModalInfo';
import { DeletedAdminYesNoModal } from '@/components/modal/kind/DeletedAdminYesNoModal';
import { TemplateAuth } from '@/template-auth';
import { defaultErrorToastProps } from "@/util";
import { Flex, Image, Link, Text, useToast } from '@chakra-ui/react';
import axios from 'axios';
import { Admin } from 'data-design/src/entity/Admin.entity';
import { Role } from 'data-design/src/entity/Role.entity';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../cookies.util';

export const getServerSideProps = generateGetServerSideProps('admin');

export namespace AdminUpdateDTO {
  export interface AdminUpdateRequestData {
    name?: string;
    email?: string;
    password?: string;
    role_id?: number;
    deleted_at?: Date;
  }
}

export default function(props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const [admin, setAdmin] = useState<AdminUpdateDTO.AdminUpdateRequestData>({});
  const [list_role, setListRole] = useState<Role[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [passwordChanged, setPasswordChanged] = useState<boolean>(false);
  const [oldPassword, setOldPassword] = useState<string>('');
  const [modal, setModal] = useState<OnModalReady>();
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
      const admin: Admin = (await axios.get(`/admin/${id}`)).data;
      setAdmin({
        ...admin,
        password: '',
        role_id: admin.role?.id
      });
      setOldPassword(admin.password);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function updateAdmin() {
    setLoading(true);
    const current_errors: { [key: string]: string } = {};
    if(!admin.name || admin.name.length < 3) {
      current_errors['name'] = 'Name must be at least 3 characters long';
    }
    if (!admin.email || !/\S+@\S+\.\S+/.test(admin.email)) {
      current_errors['email'] = 'Email must be a valid email';
    }

    if (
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
      const updatedAdmin = { ...admin };
      await axios.put(`/admin/${id}`, updatedAdmin);
      setAdmin({ ...updatedAdmin, password: '' });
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

  async function deleteAdmin() {
    modal?.open()
  }

  async function deleteAdminConfirm() {
    setLoading(true);
    try {
      await axios.delete(`/admin/${id}`);
      window.location.href = '/main/admin';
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
            Edit User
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
                name: ''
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
                email: ''
              })
            }
          }, {
  label: 'Password',
  key: 'password',
  placeholder: 'Password',
  type: 'password',
  value: passwordChanged ? admin.password : '',
  error: errors['password'],
  onChange(password: string) {
    setAdmin({
      ...admin,
      password
    });
    setPasswordChanged(true);
  }
}, {
            label: 'Role',
            key: 'type',
            placeholder: 'Role',
            type: 'dropdown',
            options: list_role.map((role: Role) => ({
              label: role.name,
              value: role.id
            })),
            value: admin.role_id,
            error: errors['role_id'],
            onChange(role_id: number) {
              setAdmin({
                ...admin,
                role_id
              });
            }
          }]} />
          <Flex flexDirection={'row'} justifyContent={'space-between'}>
            <Flex mt={'8px'}>
              <AButton
                isLoading={loading}
                onClick={updateAdmin}>
                Simpan
              </AButton>
            </Flex>
            <Flex mt={'8px'}>
            { admin.deleted_at === null && <AButton
                variant={'outline'}
                borderColor={'#FF3B3B'}
                color={'#FF3B3B'}
                isLoading={loading}
                onClick={deleteAdmin}>
                Delete
              </AButton> }
            </Flex>
          </Flex>
        </Flex>
      </Flex>

      <ModalInfo
        withoutClose
        mdWidth={450}
        setOnModalReady={setModal}
        title={''}
      >
        <DeletedAdminYesNoModal
          loading={loading}
          onCancel={() => modal?.close()}
          onConfirm={deleteAdminConfirm} />
      </ModalInfo>
    </TemplateAuth>
  );
}
