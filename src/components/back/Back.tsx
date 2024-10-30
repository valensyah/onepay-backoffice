import { Flex, Image, Link, Text } from "@chakra-ui/react";
import { ArrowBackIcon } from "@chakra-ui/icons";
import { useRouter } from "next/router";

interface BackProps {
  href?: string
}

export function Back(props: BackProps) {
  const router = useRouter();
  return (
      <Link onClick={() => router.back()}>
        <Flex
            align={'center'}
            gap={'8px'}>
          <ArrowBackIcon/>
          <Text
              fontSize={'1.1em'}
              fontWeight={700}
              >
            Back
          </Text>
        </Flex>
      </Link>
  );
}
