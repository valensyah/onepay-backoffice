import {AButton} from '@/components/button/AButton';
import {XForm} from '@/components/form/XForm';
import {TemplateAuth} from '@/template-auth';
import {Flex, Image, Link, Text, useToast} from '@chakra-ui/react';
import axios from 'axios';
import {ApprovalLevel} from 'data-design/src/entity/approval.enum';
import {GroupRole} from 'data-design/src/entity/GroupRole.entity';
import {Permission} from 'data-design/src/entity/Permission.entity';
import {FeeManagementLevel, Role} from 'data-design/src/entity/Role.entity';
import {RolePermission} from 'data-design/src/entity/RolePermission.entity';
import {useRouter} from 'next/router';
import {useEffect, useState} from 'react';
import {generateGetServerSideProps, WithAdminPageProps} from '../../../../cookies.util';
import {defaultErrorToastProps} from "@/util";

export const getServerSideProps = generateGetServerSideProps('Detail Role');

export namespace RoleUpdateDTO {
  export interface RoleUpdateRequestData {
    name?: string
    group_role_id?: number
    approval_level?: ApprovalLevel
    fee_management_level?: FeeManagementLevel
    list_role_permission_id?: number[]
  }
}

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const {id} = router.query;
  const [role, setRole] = useState<RoleUpdateDTO.RoleUpdateRequestData>({});
  const [list_permission, setListPermission] = useState<Permission[]>([]);
  const [list_group_role, setListGroupRole] = useState<GroupRole[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const toast = useToast();

  async function init() {
    setLoading(true);
    try {
      setListPermission((await axios.get('/permission')).data.data);
      setListGroupRole((await axios.get('/group-role', {
        params: {
          offset: 0,
          limit: Number.MAX_SAFE_INTEGER
        }
      })).data.data);
      const role: Role = (await axios.get(`/role/${id}`)).data;
      setRole({
        ...role,
        group_role_id: role.group_role?.id,
        list_role_permission_id: role.list_role_permission.map((rp: RolePermission) => rp.permission.id)
      });
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function updateRole() {
    setLoading(true);
    const current_errors: { [key: string]: string } = {};
    if (!role.name) current_errors['name'] = 'Name can not be empty';
    else if (!role.group_role_id) current_errors['group_role_id'] = 'Group Role can not be empty';
    else if (!role.list_role_permission_id || role.list_role_permission_id.length === 0) current_errors['list_role_permission_id'] = 'Permission can not be empty';
    // @ts-ignore
    else if (!role.fee_management_level || role.fee_management_level === 'NONE' || role.fee_management_level === '') current_errors['fee_management_level'] = 'Please select a Fee Management Level';
    // @ts-ignore
    else if (!role.approval_level || role.approval_level === 'NONE' || role.approval_level === '') current_errors['approval_level'] = 'Please select an Approval Level';
    if (Object.keys(current_errors).length > 0) {
      setErrors(current_errors);
      setLoading(false);
      return;
    }
    try {
      await axios.put(`/role/${id}`, role);
      window.location.href = '/main/role';
    } catch (err: any) {
      toast({description: err.response.data.toString(), ...defaultErrorToastProps});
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
              error: errors['name'],
              onChange(name: string) {
                setRole({
                  ...role,
                  name
                });
              },
            }, {
              label: 'Group Role',
              key: 'group-role',
              placeholder: 'Group Role',
              type: 'dropdown',
              options: list_group_role.map((p: GroupRole) => ({
                label: p.name,
                value: p.id
              })),
              value: role.group_role_id,
              error: errors['group_role_id'],
              onChange(group_role_id: number) {
                setRole({
                  ...role,
                  group_role_id
                });
              }
            }, {
              label: 'Approval Level',
              key: 'approval-level',
              placeholder: 'Approval Level',
              type: 'dropdown',
              options: [{
              label: 'NONE',
              value: null
            },
              ...Object.keys(ApprovalLevel).map((value: string) => ({
                label: value,
                value
              }))
            ],
            value: role.approval_level,
            error: errors['approval_level'],
            onChange(approval_level: ApprovalLevel) {
              setRole({
                ...role,
                approval_level
              });
            }
          }, {
            label: 'Fee Management Level',
            key: 'fee-management-level',
            placeholder: 'Fee Management Level',
            type: 'dropdown',
            options: [{
              label: 'NONE',
              value: null
            },
              ...Object.keys(FeeManagementLevel).map((value: string) => ({
                label: value,
                value
              }))
            ],
            value: role.fee_management_level,
            error: errors['fee_management_level'],
            onChange(fee_management_level: FeeManagementLevel) {
              setRole({
                ...role,
                fee_management_level
              });
            }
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
            error: errors['list_role_permission_id'],
            onChange(list_role_permission_id: number[]) {
              setRole({
                ...role,
                list_role_permission_id
              });
            }
          }]}/>
          </Flex>
          <Flex mt={'8px'}>
            <AButton
              isLoading={loading}
              onClick={updateRole}>
              Simpan
            </AButton>    
          </Flex>
        </Flex>
    </TemplateAuth>
  );
}
