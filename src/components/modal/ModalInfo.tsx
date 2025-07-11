import { Box, Button, Modal, ModalBody, ModalCloseButton, ModalContent, ModalFooter, ModalHeader, ModalOverlay, Stack, Text, useDisclosure } from "@chakra-ui/react"
import { useEffect } from "react"
import { AButton } from "../button/AButton"

export interface OnModalReady {
  close(): void
  open(): void
}

interface ModalInfoProps {
  trigger?: any
  title: any
  titleColor?: any
  children: any
  setOnModalReady?(cb: OnModalReady): void
  mdWidth?: number | string
  withoutClose?: boolean
  headerBorder?: boolean
  isFooter?:boolean
  footerContent?:string
  footerWidth?:string
  footerOkTitle?:string
  handleFooterOk?():void
  footerCancelTitle?:string
  handleFooterCancel?():void
  setThemeSecondary?: any
  setThemePrimary?: any
}

export function ModalInfo(props: ModalInfoProps) {
  const { isOpen, onOpen, onClose } = useDisclosure();

  useEffect(() => {
    if (props.setOnModalReady) {
      props.setOnModalReady({
        close: onClose,
        open: onOpen
      });
    }
  }, [onClose]);

  return (
    <>
      { props.trigger && <Box onClick={onOpen}>
        { props.trigger }
      </Box> }
      <Modal blockScrollOnMount={false} isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent
          w={{ base: '100vw', md: props.mdWidth ?? '90vw' }}
          maxW={{ base: '100vw', md: props.mdWidth ?? '90vw' }}
          >
          { props.title && <ModalHeader
            color={props.titleColor}
            borderBottom={props.headerBorder ? 'solid 1px #EEE' : ''}>
            { props.title }
          </ModalHeader> }
          { !props.withoutClose && <ModalCloseButton /> }
          <ModalBody w={'100%'} pb={'24px'}>
            { props.children }
          </ModalBody>
          {props.isFooter && (
      <ModalFooter justifyContent={props.footerContent}>
        <Stack direction={'row'} spacing={4} justifyContent={props.footerContent} w={props.footerWidth}>
          {/* This button is now styled as primary */}
          <AButton variant={ props.setThemeSecondary ? 'outline' : 'solid'} onClick={props.handleFooterCancel ? props.handleFooterCancel : onClose} w={props.footerWidth}>{props.footerCancelTitle}</AButton>
          {/* This button is now styled as secondary */}
          <AButton variant={ !props.setThemePrimary ? 'outline' : 'solid'} onClick={props.handleFooterOk} w={props.footerWidth}>{props.footerOkTitle}</AButton>
        </Stack>
      </ModalFooter>
    )}
        </ModalContent>
      </Modal>
    </>
  )
}
