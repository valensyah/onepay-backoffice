import { Accordion, AccordionButton, AccordionIcon, AccordionItem, Image, Box, Flex, AccordionPanel } from '@chakra-ui/react';
import React from 'react'

interface Props {
  title: string;
  children: React.ReactNode;
}

export default function WarningAccordion(
  { title, children}: Props
) {
  return (
    <Accordion flex={1} allowToggle>
      <AccordionItem bg={'#FF335508'} border={'#EB3454 1px solid'} borderRadius={10} px={'24px'} py={'16px'} >
          <AccordionButton>
            <Flex flex={'1'} alignItems={'center'} gap={2} fontSize={'16px'} fontWeight={'700'} color={'#FF3355'}>
              <Image src='icons/icon-warning.svg' w={'24px'} />
              <h2>{title}</h2>
            </Flex>
            <AccordionIcon color={'red'} />
          </AccordionButton>
          <AccordionPanel>
            {children}
          </AccordionPanel>
      </AccordionItem>
    </Accordion>
  )
}
