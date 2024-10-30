import { Template } from '@/template';
import { Flex } from '@chakra-ui/react';

export default function NotFoundPage() {
  return (
    <Template>
      <Flex p={'24px'}>
        There is technical issue, we'll come back soon
      </Flex>
    </Template>
  );
}
