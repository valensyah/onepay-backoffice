import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { TemplateAuth } from '@/template-auth';
import { Box, Flex, Image, Link, Text, useToast, Alert, AlertDescription, AlertTitle } from '@chakra-ui/react';
import {chakra} from "@chakra-ui/system";
import {defaultErrorToastProps} from '@/util';
import axios from 'axios';
import { GeneralConstantType } from 'data-design/src/entity/GeneralConstant.entity';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, initAuthorizationToken, useTokenCookie, WithAdminPageProps } from '../../../../cookies.util';
export const getServerSideProps = generateGetServerSideProps('Tambah Konstanta');

export namespace GeneralConstantCreateDTO {
  export interface GeneralConstantCreateRequestData {
    label: string
    type: GeneralConstantType
  }
}

export default function(props: WithAdminPageProps) {
  const [general_constant, setGeneralConstant] = useState<GeneralConstantCreateDTO.GeneralConstantCreateRequestData>({
    label: '',
    type: '' as any
  });
  const [loading, setLoading] = useState<boolean>(false);
  const toast = useToast();

  async function createGeneralConstant() {
    setLoading(true);
    try {
      await axios.post(`/general-constant`, general_constant);
      window.location.href = '/main/constants ';
    } catch (err: any) {
      if (Array.isArray(err.response.data)) {
        const list_data: string[] = err.response.data
        toast({
          render: () => (
            <Alert status='error' addRole={false} alignItems="start" borderRadius="md" boxShadow="lg" paddingEnd={8}
                   textAlign="start" width="auto">
              <chakra.div flex="1" maxWidth="100%">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription display={'block'}>
                  <ul>
                    {list_data.map(d => (
                      <li>{d}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </chakra.div>
            </Alert>
          ),
          ...defaultErrorToastProps
        })
      } else {
        toast({
          description: err.response.data.toString(),
          ...defaultErrorToastProps
        });
      }
    } finally {
      setLoading(false);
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
            Create Constants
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
              label: 'Company Type',
              value: GeneralConstantType.COMPANY_TYPE
            }, {
              label: 'Line of Business',
              value: GeneralConstantType.LINE_OF_BUSINESS
            }, {
              label: 'Number of Employees',
              value: GeneralConstantType.NUMBER_OF_EMPLOYEES
            }, {
              label: 'PIC Role',
              value: GeneralConstantType.PIC_ROLE
            }, {
              label: 'Transaction Size Monthly',
              value: GeneralConstantType.TRANSACTION_SIZE_MONTHLY
            }, {
              label: 'Bank Name',
              value: GeneralConstantType.BANK_NAME
            }],
            value: general_constant.type,
            onChange(type: GeneralConstantType) {
              setGeneralConstant({
                ...general_constant,
                type
              });
            }
          }, {
            label: 'Label',
            key: 'label',
            placeholder: 'Label',
            type: 'text',
            value: general_constant.label,
            onChange(label: string) {
              setGeneralConstant({
                ...general_constant,
                label
              });
            }
          }]} />
          <Flex mt={'8px'}>
            <AButton 
              isLoading={loading}
              onClick={createGeneralConstant}>
              Simpan
            </AButton>
          </Flex>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
