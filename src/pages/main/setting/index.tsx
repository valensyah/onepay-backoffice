import { TemplateAuth } from '@/template-auth';
import { Flex, Text, Textarea } from '@chakra-ui/react';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../cookies.util';
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css';
import { EditorState } from 'react-draft-wysiwyg';
import { AButton } from '@/components/button/AButton';
import { Setting } from 'data-design/src/entity/Setting.entity';
import { PageStep } from '@/components/page-step/PageStep';
export const getServerSideProps = generateGetServerSideProps('Daftar Setting');

export default function(props: WithAdminPageProps) {
  const [loading_tnc, setLoadingTNC] = useState<boolean>(false);
  const [loading_pp, setLoadingPP] = useState<boolean>(false);
  const [tnc, setTNC] = useState<string>('');
  const [pp, setPP] = useState<string>('');

  async function getSettingData() {
    setLoadingTNC(true);
    try {
      const _tnc: Setting = (await axios.get('/setting/terms-and-condition')).data;
      const _pp: Setting = (await axios.get('/setting/privacy-policy')).data;
      setTNC(_tnc.value ?? '');
      setPP(_pp.value ?? '');
    } catch (err: any) {
      console.log(err);
      alert(err.response.data.toString());
    } finally {
      setLoadingTNC(false);
    }
  }

  async function updateTNC() {
    setLoadingTNC(true);
    try {
      await axios.put('/setting/terms-and-condition', {
        value: tnc
      });
    } catch (err: any) {
      console.log(err);
      alert(err.response.data.toString());
    } finally {
      setLoadingTNC(false);
    }
  }

  async function updatePP(value: any) {
    setLoadingPP(true);
    try {
      await axios.put('/setting/privacy-policy', {
        value: pp
      });
    } catch (err: any) {
      console.log(err);
      alert(err.response.data.toString());
    } finally {
      setLoadingPP(false);
    }
  }

  useEffect(() => {
    getSettingData();
  }, []);

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex 
        direction={'column'}
        gap={'20px'}>
        <PageStep 
          items={[{
            label: 'Setting'
          }]} />
        <Flex
          justify={'space-between'}>
          <Text 
            fontSize={'1.9em'}
            fontWeight={900}>
            Setting
          </Text>
        </Flex>
        <Flex 
          borderRadius={'12px'}
          bg={'#FFF'}
          p={'18px'}
          direction={'column'}>
          <Text 
            fontSize={'24px'}
            mb={'12px'}>
            Terms &amp; Condition
          </Text>
          <Textarea 
            value={tnc}
            w={'100%'}
            rows={9}
            placeholder={'Terms & Condition'}
            onChange={e => setTNC(e.target.value)} />
          <Flex mt={'24px'}>
            <AButton 
              isLoading={loading_tnc}
              onClick={updateTNC}>
              Save
            </AButton>
          </Flex>
        </Flex>
        <Flex 
          borderRadius={'12px'}
          bg={'#FFF'}
          p={'18px'}
          direction={'column'}>
          <Text 
            fontSize={'24px'}
            mb={'12px'}>
            Privacy Policy
          </Text>
          <Textarea 
            value={pp}
            w={'100%'}
            rows={9}
            placeholder={'Privacy Policy'}
            onChange={e => setPP(e.target.value)} />
          <Flex mt={'24px'}>
            <AButton 
              isLoading={loading_pp}
              onClick={updatePP}>
              Save
            </AButton>
          </Flex>
        </Flex>
      </Flex>
    </TemplateAuth>
  );
}
