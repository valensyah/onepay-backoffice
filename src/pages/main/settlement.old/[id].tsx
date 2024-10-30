import {PageStep} from '@/components/page-step/PageStep';
import {XTable} from '@/components/table/XTable';
import {TemplateAuth} from '@/template-auth';
import {Flex, Text} from '@chakra-ui/react';
import axios from 'axios';
import {useEffect, useState} from 'react';
import {generateGetServerSideProps, WithAdminPageProps} from '../../../../cookies.util';
import {useRouter} from 'next/router';
import {Settlement} from "../../../../data-design/src/entity/Settlement.entity";

export const getServerSideProps = generateGetServerSideProps('Daftar Disbursement');

export default function (props: WithAdminPageProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(false);
  const [listSettlement, setListSettlement] = useState<Settlement[]>([]); // Change the initialization to an empty array
  const {id} = router.query;
  const {name} = router.query;

  async function getListDisbursement() {
    setLoading(true);
    try {
      const response = await axios.get(`/settlement/${id}`);
      setListSettlement(response.data);
      console.log(response.data)
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }


  useEffect(() => {
    getListDisbursement();
  }, []);


  return (
      <TemplateAuth
          admin={props.admin}>
        <Flex
            direction={'column'}
            gap={'20px'}>
          <PageStep
              items={[{
                label: 'Settlement',
                href: '/main/settlement/final'
              }, {
                label: `${name}`
              }]}/>
          <Flex
              justify={'space-between'}>
            <Text
                fontSize={'1.9em'}
                fontWeight={900}>
              Settlement Detail
            </Text>

          </Flex>

          <Flex
              borderRadius={'12px'}
              bg={'#FFF'}
              p={'18px'}
              direction={'column'}
              gap={'12px'}>
            <XTable loading={loading} data={{
              header: [
                {
                  label: 'Transaction Number',
                  key: 'id',
                },
                {
                  label: 'Date Created',
                  key: 'date',
                },
                {
                  label: 'Payment Type',
                  key: 'payment_method',
                },
                {
                  label: 'Fee',
                  key: 'fee',
                },
                {
                  label: 'Additional Fee',
                  key: 'additional_fee',
                },
                {
                  label: 'Amount',
                  key: 'ammount',
                },


              ],
              data: listSettlement,
            }}/>
          </Flex>
        </Flex>
      </TemplateAuth>
  );
}
