import { Flex, Text } from "@chakra-ui/react";
import axios from "axios";
import { Merchant, MerchantType } from "data-design/src/entity/Merchant.entity";
import { useTokenCookie } from "cookies.util";
import { useState } from "react";
import { AButton } from "../button/AButton";

interface BadgeUpgradeAccountProps {
  merchant: Merchant
  hasOnboarding: boolean
}

export function BadgeUpgradeAccount(props: BadgeUpgradeAccountProps) {
  const cookie = useTokenCookie();
  const [loading, setLoading] = useState<boolean>(false);

  async function upgradeAccount() {
    if (props.merchant.type === MerchantType.PRODUCTION) {
      window.location.href = '/onboarding';
      return;
    }

    setLoading(true);
    try {
      const jwt: string = (await axios.post('/switch-mode')).data;
      cookie.setToken(jwt);
      window.location.href = '/onboarding';
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  return (
    <Flex
      bg={'#FFDF9A'}
      borderLeft={'solid 4px #EE6D00'}
      p={'24px'}
      justify={'space-between'}
      align={'center'}>
      <Flex direction={'column'}>
        <Text 
          fontSize={'20px'}
          fontWeight={700}>
          Upgrade Account
        </Text>
        <Text fontSize={'.9em'}>
          {
            props.hasOnboarding
            ? 'Thank you for submitting, your document is being processed'
            : 'Complete regsitration form to upgrade your account.'
          }
        </Text>
      </Flex>
      { !props.hasOnboarding && <AButton 
        isLoading={loading}
        onClick={upgradeAccount}
        bg={'#272727 !important'}
        color={'#FCFCFC'}>
        Upgrade Now
      </AButton> }
    </Flex>
  );
}
