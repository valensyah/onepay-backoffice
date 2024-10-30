import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { TemplateAuth } from '@/template-auth';
import { Box, Flex, Heading, Image, Link, Text } from '@chakra-ui/react';
import axios from 'axios';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import {
  generateGetServerSideProps,
  initAuthorizationToken,
  useTokenCookie,
  WithAdminPageProps,
} from '../../../../cookies.util';
import React from 'react';
import dynamic from 'next/dynamic';
// import 'suneditor/dist/css/suneditor.min.css';
import 'suneditor/src/assets/css/suneditor.css';
import { Tnc, TncType } from 'data-design/src/entity/TNC.entity';

const SunEditor = dynamic(() => import('suneditor-react'), {
  ssr: false,
});

export const getServerSideProps =
  generateGetServerSideProps('Tambah Konstanta');

export namespace TncCreateDTO {
  export interface TncCreateRequestData {
    text: string;
    type: TncType;
  }
}

export default function (props: WithAdminPageProps) {
  const [text, setText] = useState<string>('');
  const [type, setType] = useState<TncType>();
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  async function createTnc() {
    setLoading(true);

    // validate form
    const current_errors: { [key: string]: string } = {};
    if (!type) current_errors['type'] = 'Type cannot be empty';
    if (!text) current_errors['text'] = 'Text can not be empty';
    if (Object.keys(current_errors).length > 0) {
      setErrors(current_errors);
      setLoading(false);
      return;
    }

    try {
      await axios.post(`/tnc`, {
        text,
        type
      });
      window.location.href = '/main/tnc ';
    } catch (err: any) {
      alert(err.response.data.toString());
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
            Create TnC
          </Text>
        </Flex>
        <Flex
          direction={'column'}
          bg={'#FFF'}
          p={'24px 24px'}
          gap={'8px'}
          borderRadius={12}
        >
          <Text fontWeight={400} fontSize={'.9em'}>
            Text
          </Text>
          <SunEditor
            defaultValue={text}
            onChange={(text: string) => {
              setText(text);
              setErrors({ ...errors, text: '' });
            }}
            height='400'
            setOptions={{
              buttonList: [
                [
                  'undo',
                  'redo',
                  'font',
                  'fontSize',
                  'formatBlock'
                ],
                [
                  'paragraphStyle',
                  'blockquote',
                  'bold',
                  'underline',
                  'italic',
                  'strike',
                  'subscript',
                  'superscript',
                  'fontColor',
                  'hiliteColor',
                  'textStyle',
                  'removeFormat'
                ],
                [
                  'outdent',
                  'indent',
                  'align',
                  'horizontalRule',
                  'list',
                  'lineHeight',
                  'table',
                  'link',
                  'image',
                  'video'
                ],
                [
                  'fullScreen',
                  'showBlocks',
                  'codeView',
                  'preview',
                  'print',
                  'save',
                  'template',
                ],
              ],
            }}
          />
          {errors.text && (
            <div style={{ color: 'red' }}>{errors.text}</div>
          )}
          <XForm
            gap={'8px'}
            forms={[
              {
                label: 'Type',
                key: 'type',
                placeholder: 'Type',
                type: 'dropdown',
                options: [
                  {
                    label: 'TNC_INDONESIA',
                    value: TncType.TNC_INDONESIA,
                  },
                  {
                    label: 'TNC_ENGLISH',
                    value: TncType.TNC_ENGLISH,
                  },
                  {
                    label: 'PRIVACY_POLICY_INDONESIA',
                    value: TncType.PRIVACY_POLICY_INDONESIA,
                  },
                  {
                    label: 'PRIVACY_POLICY_ENGLISH',
                    value: TncType.PRIVACY_POLICY_ENGLISH,
                  },
                ],
                value: type,
                error: errors['type'],
                onChange(type: TncType) {
                  setType(type);
                },
              },
            ]}
          />
          <Flex mt={'8px'}>
            <AButton isLoading={loading} onClick={createTnc}>
              Simpan
            </AButton>
          </Flex>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
