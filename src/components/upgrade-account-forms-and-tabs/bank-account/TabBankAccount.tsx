import { Flex, Tooltip } from '@chakra-ui/react';
import { Merchant } from 'data-design/src/entity/Merchant.entity';
import { FormBankAccount } from './FormBankAccount';

interface TabBankAccountProps {
  merchant?: Merchant;
}

export function TabBankAccount(props: TabBankAccountProps) {
  return (
    <Flex direction={'column'} gap={'16px'}>
      <Tooltip label="Phone Number" fontSize={'md'}>
        <FormBankAccount merchant={props.merchant} />
      </Tooltip>
    </Flex>
  );
}
