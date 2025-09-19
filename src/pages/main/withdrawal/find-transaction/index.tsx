import { AButton } from '@/components/button/AButton';
import { PageStep } from '@/components/page-step/PageStep';
import { Pagination } from '@/components/pagination/Pagination';
import { XTable } from '@/components/table/XTable';
import { TemplateAuth } from '@/template-auth';
import { IPagination } from '@/util';
import { Flex, Image, Text } from '@chakra-ui/react';
import axios from 'axios';
import { GeneralConstant } from 'data-design/src/entity/GeneralConstant.entity';
import { useEffect, useState } from 'react';
import { generateGetServerSideProps, WithAdminPageProps } from '../../../../../cookies.util';

export const getServerSideProps = generateGetServerSideProps('constants');

export default function(props: WithAdminPageProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [list_general_constant, setListGeneralConstant] = useState<IPagination<GeneralConstant>>({
    total: 0,
    data: []
  });
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const total_page = Math.ceil(list_general_constant.total / limit);


  useEffect(() => {
  }, [page, limit]);

  return (
    <TemplateAuth
      admin={props.admin}>
      <Flex 
        direction={'column'}
        gap={'20px'}>
        <PageStep
          items={[
            {
              label: 'Wthdrawal',
              href: '/main/withdrawal',
            },
             {
              label: 'Find Transaction',
            },
          ]}
        />
        <Flex
          justify={'space-between'}>
          <Text 
            fontSize={'1.9em'}
            fontWeight={900}>
            Find Withdrawal
          </Text>
          
        </Flex>
        <Flex 
          borderRadius={'12px'}
          bg={'#FFF'}
          p={'18px'}
          direction={'column'}
          gap={'12px'}>Content</Flex>
      </Flex>
    </TemplateAuth>
  );
}
