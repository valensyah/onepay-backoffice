import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { TemplateAuth } from '@/template-auth';
import { Box, Flex, Image, Link, Text } from '@chakra-ui/react';
import axios from 'axios';
import { MerchantType } from 'data-design/src/entity/Merchant.entity';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, initAuthorizationToken, useTokenCookie, WithAdminPageProps } from '../../../../cookies.util';
export const getServerSideProps = generateGetServerSideProps('Tambah Merchant Sandbox');

export namespace MerchantCreateDTO {
  export interface MerchantCreateRequestData {
    type: MerchantType
    verified: boolean;
    name: string;
    email: string;
    password: string;
    logo: string;
  }
}

export default function(props: WithAdminPageProps) {
  const [merchant, setMerchant] = useState<MerchantCreateDTO.MerchantCreateRequestData>({
    type: MerchantType.PRODUCTION,
    verified: false,
    name: '',
    email: '',
    password: '',
    logo: '',
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [loading_upload, setLoadingUplaod] = useState<boolean>(false);

  async function submitMerchant() {
    setLoading(true);
    try {
      await axios.post(`/merchant`, merchant);
      window.location.href = '/main/merchant-sandbox';
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function uploadFile(file: any, _setLoading: (_: boolean) => void) {
    _setLoading(true);
    try {
      const form_data = new FormData();
      form_data.append('file', file);
      const filename: string = (await axios.post('/upload', form_data)).data;
      return filename;
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      _setLoading(false);
    }
  }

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
            Tambah Merchant Sandbox
          </Text>
        </Flex>
        <Flex
          direction={'column'} 
          bg={'#FFF'}
          p={'24px 24px'}
          gap={'8px'}
          borderRadius={12}>
          <XForm gap={'8px'} forms={[{
            label: 'Type',
            key: 'type',
            placeholder: 'Type',
            type: 'dropdown',
            options: [{
              value: MerchantType.PRODUCTION,
              label: 'Production'
            }, {
              value: MerchantType.SANDBOX,
              label: 'Sandbox'
            }],
            value: merchant.type,
            onChange(type: MerchantType) {
              setMerchant({
                ...merchant,
                type
              });
            }
          }, {
            label: 'Name',
            key: 'name',
            placeholder: 'Name',
            type: 'text',
            value: merchant.name,
            onChange(name: string) {
              setMerchant({
                ...merchant,
                name
              });
            }
          }, {
            label: 'Status',
            key: 'verified',
            placeholder: 'Status',
            type: 'dropdown',
            options: [{
              label: 'VERIFIED',
              value: true
            }, {
              label: 'NOT VERIFIED',
              value: false
            }],
            value: merchant.verified,
            onChange(verified: boolean) {
              setMerchant({
                ...merchant,
                verified
              });
            }
          }, {
            label: 'Email',
            key: 'email',
            placeholder: 'Email',
            type: 'text',
            value: merchant.email,
            onChange(email: string) {
              setMerchant({
                ...merchant,
                email
              });
            }
          }, {
            label: 'Logo',
            key: 'bank_branch',
            placeholder: 'Logo',
            type: 'file',
            value: merchant.logo,
            loading: loading_upload,
            async onChange(file: any) {
              if (!file) {
                return;
              }
              const logo: string = (await uploadFile(file, setLoadingUplaod))!;
              setMerchant({
                ...merchant,
                logo
              });
            }
          }, {
            label: 'Password',
            key: 'password',
            placeholder: 'Password',
            type: 'password',
            value: merchant.password,
            onChange(password: string) {
              setMerchant({
                ...merchant,
                password
              });
            }
          }]} />
          <Flex mt={'8px'}>
            <AButton 
              isLoading={loading}
              onClick={submitMerchant}>
              Simpan
            </AButton>
          </Flex>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
