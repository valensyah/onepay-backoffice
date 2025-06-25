import {
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalCloseButton,
    ModalBody,
    Box,
    Text,
    Button,
    Input,
    ModalFooter,
    Icon,
} from '@chakra-ui/react';
import { FiCheckCircle, FiTrash } from 'react-icons/fi'; // Import file icons
import { RiFileExcel2Fill } from "react-icons/ri";

interface FileUploadModalProps {
    isOpen: boolean;
    onClose: () => void;
    onFileChange: (file: File | null) => void;
    handleUpload: () => void;
    selectedFile: File | null;
    pgName: string;
}

const FileUploadModal = ({
    isOpen,
    onClose,
    onFileChange,
    handleUpload,
    selectedFile,
    pgName,
}: FileUploadModalProps) => {
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;
        onFileChange(e.target.files[0]);
    };
    

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <ModalOverlay />
            <ModalContent>
                <ModalHeader color="gray.700">Upload File Settlement</ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                    <Box
                        border="1px dashed"
                        borderColor="gray.300"
                        borderRadius="md"
                        p={6}
                        mb={4}
                    >
                        <Box display="flex" alignItems="center" gap={3}>
                            <Icon as={RiFileExcel2Fill} boxSize={6} color="gray.400" />
                            {selectedFile ? (
                                <>
                                    <Text color="gray.700">{selectedFile.name}</Text>
                                    <Icon as={FiCheckCircle} color="green.500" />
                                </>
                            ) : (
                                <>
                                    <Text color="gray.700">Please select your file</Text>
                                    <Text color="red.500">*</Text>
                                    <Input
                                        type="file"
                                        onChange={handleFileChange}
                                        display="none"
                                        id="file-input"
                                        accept='.csv'
                                    />
                                    <label htmlFor="file-input">
                                        <Button
                                            as="span"
                                            size="sm"
                                            colorScheme="blue"
                                            variant="outline"
                                        >
                                            Select File
                                        </Button>
                                    </label>
                                </>
                            )}
                            {selectedFile ? (
                                <Box ml="auto">
                                    <Icon as={FiTrash} onClick={() => onFileChange(null)} cursor="pointer" />
                                </Box>
                            ) : null}
                        </Box>
                    </Box>
                    <Text fontSize="sm" color="gray.500" display="flex" alignItems="center" gap={2}>
                        <Icon as={RiFileExcel2Fill} />
                        You can retrieve the settlement file from {pgName}.
                    </Text>
                </ModalBody>
                <ModalFooter gap={2}>
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button colorScheme="blue" onClick={handleUpload}>
                        Upload
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
};

export default FileUploadModal;