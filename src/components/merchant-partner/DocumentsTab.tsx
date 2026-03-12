import { XForm } from '@/components/form/XForm';
import { Box, Flex, Text, Button, Input, Link } from '@chakra-ui/react';
import { useState } from 'react';

interface DocumentsTabProps {
  businessType: 'LEGAL_ENTITY' | 'PERSONAL';
  isApproved: boolean;
  merchantData: any;
  data?: any;
  setData?: (data: any) => void;
  uploadFile?: (file: any, setLoading: (loading: boolean) => void, notSecure?: boolean) => Promise<string | undefined>;
}

export function DocumentsTab({
  businessType,
  isApproved,
  merchantData,
  data,
  setData,
  uploadFile
}: DocumentsTabProps) {
  const [uploadingFiles, setUploadingFiles] = useState<{[key: string]: boolean}>({});
  
  console.log('DocumentsTab received:', { businessType, data: data?.personal, company: data?.company, merchantData });

  const handleDocumentChange = async (fieldName: string, file: any, uploadFile?: any) => {
    if (!setData || !data) return;
    
    const currentData = businessType === 'LEGAL_ENTITY' ? data.company : data.personal;
    
    if (!file) {
      setData({
        ...data,
        company: {
          ...data.company,
          [fieldName]: '',
        },
        personal: {
          ...data.personal,
          [fieldName]: '',
        }
      });
      return;
    }

    if (uploadFile) {
      setUploadingFiles(prev => ({ ...prev, [fieldName]: true }));
      
      try {
        const uploadedFile: string = (await uploadFile(
          file,
          (loading: boolean) => setUploadingFiles(prev => ({ ...prev, [fieldName]: loading })),
          true,
        ))!;
        
        setData({
          ...data,
          company: {
            ...data.company,
            [fieldName]: uploadedFile
          },
          personal: {
            ...data.personal,
            [fieldName]: uploadedFile
          }
        });
      } catch (error) {
        console.error('Upload failed:', error);
      } finally {
        setUploadingFiles(prev => ({ ...prev, [fieldName]: false }));
      }
    } else {
      // For text inputs, update both company and personal data
      setData({
        ...data,
        company: {
          ...data.company,
          [fieldName]: file
        },
        personal: {
          ...data.personal,
          [fieldName]: file
        }
      });
    }
  };

  const handleFileUpload = async (file: File, fieldName: string) => {
    if (!setData || !data) return;
    
    setUploadingFiles(prev => ({ ...prev, [fieldName]: true }));
    
    // Simulate upload delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Update the data with the new file name for both company and personal
    setData({
      ...data,
      company: {
        ...data.company,
        [fieldName]: file.name
      },
      personal: {
        ...data.personal,
        [fieldName]: file.name
      }
    });
    
    setUploadingFiles(prev => ({ ...prev, [fieldName]: false }));
  };

  // Custom file input component for approved status
  const FileInputField = ({ 
    label, 
    fieldName, 
    value, 
    required = true 
  }: { 
    label: string; 
    fieldName: string; 
    value?: string; 
    required?: boolean;
  }) => {
    if (!isApproved) {
      // Use XForm for pending status
      return (
        <XForm
          forms={[
            {
              label,
              key: fieldName,
              required,
              type: 'file',
              value: businessType === 'LEGAL_ENTITY' ? (data?.company?.[fieldName] || '') : (data?.personal?.[fieldName] || ''),
              disabled: false,
              accept: '.pdf,.jpg,.jpeg,.png',
              style: { height: '48px' },
              loading: uploadingFiles[fieldName] || false,
              onChange: (newValue: any) => uploadFile && handleDocumentChange(fieldName, newValue, uploadFile)
            }
          ]}
        />
      );
    }

    // Custom layout for approved status
    return (
      <Box>
        <Text fontSize="sm" fontWeight="500" color="#6C757D" mb={2}>
          {label}
        </Text>
        <Box 
          border="1px solid #E2E8F0"
          borderRadius="md"
          p={3}
          bg="#F9FAFB"
          height="48px"
          opacity={0.6}
        >
        <Flex align="center" justify="space-between" height="100%">
          <Link
            href={
              businessType === 'LEGAL_ENTITY'
                ? (data?.company?.[fieldName] || '')
                : (data?.personal?.[fieldName] || '')
            }
            isExternal
            flex={1}
            ml={4}
          >
            <Text fontSize="sm" color="#2394E5">
              {label}
            </Text>
          </Link>
        </Flex>
        </Box>
      </Box>
    );
  };
  return (
    <Box p={4}>
      {businessType === 'LEGAL_ENTITY' ? (
        // Legal Entity Documents
        <>
          {/* Your Business Documents Section */}
          <Flex mb={12} gap={5}>
            <Text 
              fontSize={'18px'}
              fontWeight={600}
              mb={6}
              color="#333"
              width={"210px"}
              minWidth={"210px"}
            >
              Your Business Documents
            </Text>
            
            {/* Documents Grid */}
            <Box 
              display="grid" 
              gridTemplateColumns="repeat(2, 1fr)" 
              gap={6}
              width={"100%"}
            >
              <FileInputField 
                label="Akta Pendirian" 
                fieldName="akta_pendirian" 
                value={merchantData?.legal_entity_document?.[0]?.akta_pendirian}
              />
              <FileInputField 
                label="Surat Izin Operasional" 
                fieldName="surat_izin_operasional" 
                value={merchantData?.legal_entity_document?.[0]?.surat_izin_operasional}
              />
              <FileInputField 
                label="NIB Perusahaan" 
                fieldName="nib_perusahaan" 
                value={merchantData?.legal_entity_document?.[0]?.nib_perusahaan}
              />
              <FileInputField 
                label="NPWP Perusahaan" 
                fieldName="npwp_perusahaan" 
                value={merchantData?.legal_entity_document?.[0]?.npwp_perusahaan}
              />
              <XForm
                forms={[
                  {
                    label: 'Nomor NIB/TDP/SIUP',
                    key: 'nib_number',
                    required: true,
                    type: 'text',
                    value: data?.company?.nomor_nib_tdp_siup || '',
                    disabled: isApproved,
                    style: { height: '48px' },
                    onChange: (value: any) => handleDocumentChange('nomor_nib_tdp_siup', value)
                  }
                ]}
              />
              <XForm
                forms={[
                  {
                    label: 'Nomor Pokok Wajib Pajak Perusahaan',
                    key: 'npwp_company',
                    required: true,
                    type: 'text',
                    value: data?.company?.nomor_npwp_perusahaan || '',
                    disabled: isApproved,
                    style: { height: '48px' },
                    onChange: (value: any) => handleDocumentChange('nomor_npwp_perusahaan', value)
                  }
                ]}
              />
              <FileInputField 
                label="Surat Kuasa" 
                fieldName="surat_kuasa" 
                value={merchantData?.legal_entity_document?.[0]?.surat_kuasa}
              />
              <FileInputField 
                label="Akta Perubahan (Optional)" 
                fieldName="akta_perubahan" 
                value={merchantData?.legal_entity_document?.[0]?.akta_perubahan}
                required={false}
              />
            </Box>
          </Flex>

          {/* Data Komesiaris/Direksi Section */}
          <Flex gap={5}>
            <Text 
              fontSize={'18px'}
              fontWeight={600}
              mb={6}
              color="#333"
              width={"210px"}
              minWidth={"210px"}
            >
              Data Komesiaris/Direksi
            </Text>
            
            {/* Komisaris Grid */}
            <Box 
              display="grid" 
              gridTemplateColumns="repeat(2, 1fr)" 
              gap={6}
              width={"100%"}
            >
              <XForm
                forms={[
                  {
                    label: 'Nama Lengkap',
                    key: 'nama_lengkap',
                    required: true,
                    type: 'text',
                    value: data?.company?.nama_lengkap || '',
                    disabled: isApproved,
                    style: { height: '48px' },
                    onChange: (value: any) => handleDocumentChange('nama_lengkap', value)
                  }
                ]}
              />
              
              <FileInputField 
                label="NPWP Komisaris/Direksi" 
                fieldName="npwp_komisaris_direksi" 
                value={merchantData?.legal_entity_document?.[0]?.npwp_komisaris_direksi}
              />
              
              <XForm
                forms={[
                  {
                    label: 'Nomor KTP',
                    key: 'nik',
                    required: true,
                    type: 'text',
                    value: data?.company?.nik || '',
                    disabled: isApproved,
                    style: { height: '48px' },
                    onChange: (value: any) => handleDocumentChange('nik', value),
                  }
                ]}
              />
              
              <FileInputField 
                label="Identitas Pribadi Komisaris/Direksi" 
                fieldName="identitas_pribadi_komisaris_direksi" 
                value={merchantData?.legal_entity_document?.[0]?.identitas_pribadi_komisaris_direksi}
              />
            </Box>
          </Flex>
        </>
      ) : (
        // Personal Documents
        <>
          {/* Personal Business Documents Section */}
          <Flex mb={12} gap={5}>
            <Text 
              fontSize={'18px'}
              fontWeight={600}
              mb={6}
              color="#333"
              minWidth={"210px"}
            >
              Your Business Documents
            </Text>
            
            {/* Personal Documents Grid */}
            <Box 
              display="grid" 
              gridTemplateColumns="repeat(2, 1fr)" 
              gap={6}
              width={"100%"}
            >
              <XForm
                forms={[
                  {
                    label: 'Nama Lengkap',
                    key: 'nama_lengkap',
                    required: true,
                    type: 'text',
                    value: data?.personal?.nama_lengkap || '',
                    disabled: isApproved,
                    style: { height: '48px' },
                    onChange: (value: any) => handleDocumentChange('nama_lengkap', value)
                  }
                ]}
              />
              
              <FileInputField 
                label="Foto Selfie dengan KTP" 
                fieldName="foto_selfie_ktp" 
                value={merchantData?.personal_document?.[0]?.ktp_selfie}
              />
              
              <XForm
                forms={[
                  {
                    label: 'Nomor KTP',
                    key: 'nomor_ktp',
                    required: true,
                    type: 'text',
                    value: data?.personal?.nomor_ktp || '',
                    disabled: isApproved,
                    style: { height: '48px' },
                    onChange: (value: any) => handleDocumentChange('nomor_ktp', value)
                  }
                ]}
              />
              
              <FileInputField 
                label="Foto KTP" 
                fieldName="foto_ktp" 
                value={merchantData?.personal_document?.[0]?.ktp}
              />
              
              <XForm
                forms={[
                  {
                    label: 'Nomor Pokok Wajib Pajak',
                    key: 'nomor_pokok_wajib_pajak',
                    required: true,
                    type: 'text',
                    value: data?.personal?.nomor_pokok_wajib_pajak || '',
                    disabled: isApproved,
                    style: { height: '48px' },
                    onChange: (value: any) => handleDocumentChange('nomor_pokok_wajib_pajak', value)
                  }
                ]}
              />
              
              <FileInputField 
                label="NPWP" 
                fieldName="npwp" 
                value={merchantData?.personal_document?.[0]?.npwp}
                required={false}
              />
            </Box>
          </Flex>
        </>
      )}
    </Box>
  );
}
