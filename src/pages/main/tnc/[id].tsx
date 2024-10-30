import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { TemplateAuth } from '@/template-auth';
import { Box, Flex, Image, Link, Text, Textarea } from '@chakra-ui/react';
import axios from 'axios';
import { Tnc, TncType } from 'data-design/src/entity/TNC.entity';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import { generateGetServerSideProps, initAuthorizationToken, useTokenCookie, WithAdminPageProps } from '../../../../cookies.util';
import dynamic from 'next/dynamic';
// import 'suneditor/dist/css/suneditor.min.css';
import 'suneditor/src/assets/css/suneditor.css';
import SunEditorCore from "suneditor/src/lib/core";
export const getServerSideProps = generateGetServerSideProps('Detail Konstanta');

const SunEditor = dynamic(() => import("suneditor-react"), {
  ssr: false,
});

export namespace TncUpdateDTO {
  export interface TncUpdateRequestData {
    text?: string
    type?: TncType
  }
}

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const { id } = router.query;
  const [text, setText] = useState<string>('');
  const [type, setType] = useState<TncType>();
  const [loading, setLoading] = useState<boolean>(false);
  const editor = useRef<SunEditorCore>();
  const getSunEditorInstance = (sunEditor: SunEditorCore) => {
    editor.current = sunEditor;
  };
  let tnc: Tnc;
  async function init() {
    setLoading(true);

    try {
      tnc = (await axios.get(`/tnc/${id}`)).data;
      setText(tnc.text);
      setType(tnc.type);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
      console.log('finally:' + tnc.text);
      editor.current?.setContents(tnc.text);
    }
  }

  async function updateTnc() {
    setLoading(true);
    try {
      await axios.put(`/tnc/${id}`, {
        text,
        type
      });
      window.location.href = '/main/tnc';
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
            Update TnC
          </Text>
        </Flex>
        <Flex
          direction={'column'}
          bg={'#FFF'}
          p={'24px 24px'}
          gap={'8px'}
          borderRadius={12}>
          <Text
            fontWeight={400}
            fontSize={'.9em'}>
            Text
          </Text>
          <SunEditor
            getSunEditorInstance={getSunEditorInstance}
            // defaultValue={text}
            setContents={text}
            onChange={(text: string) => { setText(text) }}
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
          <XForm gap={'8px'} forms={[{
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
            onChange(type: TncType) {
              setType(type)
            }
          }]} />
          <Flex mt={'8px'}>
            <AButton
              isLoading={loading}
              onClick={updateTnc}>
              Simpan
            </AButton>
          </Flex>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
