import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { TemplateAuth } from '@/template-auth';
import { Flex, Image, Link, Text, useToast } from '@chakra-ui/react';
import axios from 'axios';
import { useState } from 'react';
import {
  generateGetServerSideProps,
  initAuthorizationToken,
  useTokenCookie,
  WithAdminPageProps,
} from '../../../../cookies.util';
import { defaultErrorToastProps } from '@/util';
import { ConnectionStatus } from '@/components/form/interface';
export const getServerSideProps =
  generateGetServerSideProps('Tambah Multi Biller Channel');

export namespace AdminCreateDTO {
  export interface AdminCreateRequestData {
    status: string;
    channel_name: string;
    channel_code: string;
    group_roles: string;
    photo_file_name: string;
  }
}

export default function (props: WithAdminPageProps) {
  const [group_role, setGroupRole] =
    useState<AdminCreateDTO.AdminCreateRequestData>({
      status: '' as ConnectionStatus,
      channel_name: '',
      channel_code: '',
      group_roles: '',
      photo_file_name: '',
    });
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const toast = useToast();

  async function createAdmin() {
    setLoading(true);
    const current_errors: { [key: string]: string } = {};
    if (!group_role.channel_name)
      current_errors['channel_name'] = 'Channel Name can not be empty';
    else if (!group_role.group_roles)
      current_errors['group_roles'] = 'Group Role can not be empty';
    else if (!group_role.channel_code)
      current_errors['channel_code'] = 'Channel Code can not be empty';
    else if (!group_role.photo_file_name)
      current_errors['photo_file_name'] = 'Photo File Name can not be empty';
    else if (!/\.(jpg|png|svg|jpeg)$/i.test(group_role.photo_file_name))
      current_errors['photo_file_name'] =
        'Photo File must be a .jpg or .png or svg and jpeg format';
    if (Object.keys(current_errors).length > 0) {
      setErrors(current_errors);
      setLoading(false);
      return;
    }
    try {
      await axios.post(`/multi-biller/channel`, group_role);
      toast({
        description: 'Success create new master channel',
        isClosable: true,
        duration: 5000,
        position: 'top',
        status: 'success',
      });
      window.location.href = '/main/multi-biller-channel';
    } catch (err: any) {
      toast({
        description: err.response.data,
        isClosable: true,
        duration: 5000,
        position: 'top',
        status: 'error',
      });
    } finally {
      setLoading(false);
    }
  }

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
            Add New Master Channel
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
                labelSwith: 'Master Channel',
                key: 'switch',
                type: 'switch',
                value: group_role.status as ConnectionStatus,
                onChange(status: ConnectionStatus) {
                  setGroupRole({
                    ...group_role,
                    status: status?.toString(),
                  });
                },
              },
              {
                label: 'Channel Name',
                isRequired: true,
                key: 'Channel Name',
                placeholder: 'Channel Name',
                type: 'text',
                error: errors['channel_name'],
                value: group_role.channel_name,
                onChange(channel_name: string) {
                  setGroupRole({
                    ...group_role,
                    channel_name,
                  });
                },
              },
              {
                label: 'Group Role',
                isRequired: true,
                key: 'Group Role',
                placeholder: 'Group Role',
                type: 'dropdown',
                error: errors['group_roles'],
                value: group_role.group_roles,
                options: [
                  { label: 'Virtual Account', value: 'VIRTUAL_ACCOUNT' },
                  { label: 'QRIS', value: 'QRIS' },
                  { label: 'E-Wallet', value: 'EWALLET' },
                  { label: 'Debit Card', value: 'DEBIT' },
                  { label: 'Credit Card', value: 'CREDIT' },
                  { label: 'Top Up', value: 'TOP_UP' },
                  { label: 'Transfer', value: 'TRANSFER' },
                  { label: 'Transfer VA', value: 'TRANSFER_VA' },
                  { label: 'OTC', value: 'OTC' },
                  { label: 'Withdraw', value: 'WITHDRAW' },
                ],
                onChange(group_roles: string) {
                  setGroupRole({
                    ...group_role,
                    group_roles,
                  });
                },
              },
              {
                label: 'Channel Code',
                isRequired: true,
                key: 'Channel Code',
                placeholder: 'Channel Code',
                type: 'text',
                error: errors['channel_code'],
                value: group_role.channel_code,
                onChange(channel_code: string) {
                  setGroupRole({
                    ...group_role,
                    channel_code,
                  });
                },
              },
              {
                label: 'Photo File Name',
                key: 'Photo File Name',
                isRequired: true,
                placeholder: 'Photo File Name',
                type: 'text',
                error: errors['photo_file_name'],
                value: group_role.photo_file_name,
                onChange(photo_file_name: string) {
                  setGroupRole({
                    ...group_role,
                    photo_file_name,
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
