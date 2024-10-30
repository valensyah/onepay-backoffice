import { AButton } from '@/components/button/AButton';
import { Box, Flex, Image, Input, Progress, Text } from '@chakra-ui/react';
import { useEffect, useRef } from 'react';
import { useState } from 'react';
import { IoClose } from 'react-icons/io5';

interface UplaodZoneProps {
  onFileChange?(file: any): void;
  parser(): void;
  modal?: any;
  callbackFile?(file: any): void;
}

export function UploadZone(props: UplaodZoneProps) {
  const [fileName, setFileName] = useState<string>('');
  const [isUpload, setIsUpload] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [uploading, setUploading] = useState<boolean>(false)
  const [file, setFile] = useState<any>();
  const file_ref = useRef<any>(null);

  function onFileChange(event: any) {
    setProgress(0);
    const file = file_ref.current.files[0];
    setFile(file);
    setFileName(file.name);
    setIsUpload(true);
    setUploading(true)

    setTimeout(() => {
      setProgress(50);
    }, 500);

    setTimeout(() => {
      setProgress(100);
      setUploading(false)
    }, 1000);

    if (!file) {
      return;
    }

    if (props.callbackFile) {
      props.callbackFile(file);
    }

    event.target.value = '';
  }

  function handleDrag(event: any) {
    event.preventDefault();
  }

  function handleDrop(event: any) {
    setIsUpload(true);
    event.preventDefault();
    let file = event.dataTransfer.files[0];
    file_ref.current.files = event.dataTransfer.files;
    setFile(file);
    setFileName(file.name);
    setUploading(true)

    setTimeout(() => {
      setProgress(50);
    }, 500);

    setTimeout(() => {
      setProgress(100);
      setUploading(false)
    }, 1000);

    if (props.callbackFile) {
      props.callbackFile(file);
    }
  }

  function upload() {
    if (props.onFileChange) {
      props.onFileChange(file);
      props.modal.close();
    }
  }

  return (
    <Flex direction={'column'}>
      <Box
        border={'dashed 1px'}
        w={'100%'}
        display={'flex'}
        flexDirection={'column'}
        alignItems={'center'}
        p={'24px'}
        onDragOver={(e) => handleDrag(e)}
        onDrop={(e) => handleDrop(e)}
      >
        <Image src="/icons/icon-file-csv-green.svg" />
        <Text mt={'48px'} mb={'32px'}>
          Drag & drop your .CSV file here or
        </Text>
        <Input onChange={onFileChange} ref={file_ref} type={'file'} hidden />
        <AButton onClick={() => file_ref.current.click()} variant={'outline'}>
          Select File
        </AButton>
      </Box>

      {isUpload && (
        <Flex direction={'column'}>
          <Box
            bg={'#E3FEFF'}
            p={'16px 24px'}
            margin={'10px 0'}
            flexDirection={'row'}
            display={'flex'}
            gap={'16px'}
          >
            <Image src="/icons/icon-warning-blue.svg" />
            <Text color={'#005BD4'} fontSize={'16px'} fontWeight={700}>
              Please do not close or refresh this page while uploading
            </Text>
          </Box>

          <Flex direction={'column'}>
            <Flex alignItems={'center'}>
              <Text mr={'5px'}>{fileName}</Text>
              <Text color={'#005BD4'} fontSize={12}>
                {uploading ? 'uploading...' : 'uploaded'}
              </Text>
            </Flex>

            <Flex alignItems={'center'}>
              <Progress
                value={progress}
                width={'100%'}
                height={'5px'}
                borderRadius={'10px'}
              />
              <IoClose fontSize={22} color={'#005BD4'} cursor={'pointer'} />
            </Flex>
          </Flex>
        </Flex>
      )}
    </Flex>
  );
}
