import { Flex, Image, Link, Text } from "@chakra-ui/react";
import { Icon } from '@chakra-ui/react'
import { FaFilePdf } from 'react-icons/fa'

interface DocumentCardProps {
  label?: string
  url?: string
}

function Gambar(props: {url:string|undefined}) {
  if(props.url?.endsWith('.pdf')) {
    return (
      <Icon
        w={'60px'} h={'60px'}
        color={'red'}
        as={FaFilePdf} />
    )
  } else {
    return (
      <Image
        w={'60px'} h={'60px'}
        bg={'#EEE'}
        objectFit={'cover'}
        borderRadius={12}
        src={props.url}
        fallbackSrc='/default_document.png'
      />
    )
  }
}

export function DocumentCard(props: DocumentCardProps) {
  return (
    <Flex
      direction={'column'}
      gap={'8px'}>
      <Text
        mt={'4px'}
        fontSize={'.9em'}>
        { props.label }
      </Text>
      <Flex
        gap={'8px'}>
        <Gambar url={props.url} />
        <Flex
          direction={'row'}
          gap={'4px'} align='center'>
          <Link
            target="_blank"
            fontSize={'.9em'}
            href={(props.url)}>
            Download
          </Link>
          {/* <Flex
            gap={'8px'}>
            <Link
              fontSize={'.85em'}
              color={'#005BD4'}>
              Change
            </Link>
            <Link
              fontSize={'.85em'}
              color={'#CA024F'}>
              Delete
            </Link>
          </Flex> */}
        </Flex>
      </Flex>
    </Flex>
  );
}
