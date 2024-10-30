import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { TemplateAuth } from '@/template-auth';
import { Box, Flex, Image, Link, Text } from '@chakra-ui/react';
import axios from 'axios';
import { Permission } from 'data-design/src/entity/Permission.entity';
import { Role } from 'data-design/src/entity/Role.entity';
import { RolePermission } from 'data-design/src/entity/RolePermission.entity';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, initAuthorizationToken, useTokenCookie, WithAdminPageProps } from '../../../../cookies.util';
export const getServerSideProps = generateGetServerSideProps('Detail Setting');

export namespace RoleUpdateDTO {
  export interface RoleUpdateRequestData {
    name?: string;
    list_role_permission_id?: number[];
  }
}

export default function(props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const [role, setRole] = useState<RoleUpdateDTO.RoleUpdateRequestData>({});
  const [list_permission, setListPermission] = useState<Permission[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  async function init() {
    setLoading(true);
    try {
      setListPermission((await axios.get('/permission')).data.data);
      const role: Role = (await axios.get(`/role/${id}`)).data;
      setRole({
        ...role,
        list_role_permission_id: role.list_role_permission.map((rp: RolePermission) => rp.permission.id)
      });
    } catch (err: any) {
      console.log(err);
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function updateRole() {
    setLoading(true);
    try {
      await axios.put(`/role/${id}`, role);
      window.location.href = '/main/role';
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
            Update Role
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
            value: role.name,
            onChange(name: string) {
              setRole({
                ...role,
                name
              });
            },
          }, {
            label: 'Permission',
            key: 'name',
            placeholder: 'Permission',
            type: 'multiple-check',
            options: list_permission.map((p: Permission) => ({
              label: p.label,
              value: p.id
            })),
            values: role.list_role_permission_id ?? [],
            onChange(list_role_permission_id: number[]) {
              setRole({
                ...role,
                list_role_permission_id
              });
            }
          }]} />
          <Flex mt={'8px'}>
            <AButton 
              isLoading={loading}
              onClick={updateRole}>
              Simpan
            </AButton>
          </Flex>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
