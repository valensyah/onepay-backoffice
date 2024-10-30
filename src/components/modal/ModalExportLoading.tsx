import { Flex, Modal, ModalBody, ModalContent, ModalHeader, ModalOverlay, Progress, Text, useDisclosure } from "@chakra-ui/react"
import { useEffect } from "react"

export interface OnModalReady {
  close(): void
  open(): void
}

interface ModalExportLoadingProps {
  setOnModalReady?(cb: OnModalReady): void
  progressExport?: number
}

export function ModalExportLoading(props: ModalExportLoadingProps) {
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
      <Modal
        blockScrollOnMount={false}
        isOpen={isOpen}
        onClose={onClose}
        closeOnOverlayClick={false}
        closeOnEsc={false}
        isCentered={true}
      >
        <ModalOverlay />
        <ModalContent
          w={500}
          maxW={500}>
          <ModalHeader>
            <Text fontWeight="extrabold" fontSize="20px">
              Export On Progress
            </Text>
          </ModalHeader>
          <ModalBody w={'100%'} pb={'24px'}>
            <Flex direction={'column'} justify={'center'} alignItems={'center'} mb={4}>
              <Text>
                Please be patient while we load the content. This may take a few moments. Do not close or refresh the page.
              </Text>
            </Flex>
            <Progress hasStripe value={props.progressExport} isAnimated={true} />
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  )
}
