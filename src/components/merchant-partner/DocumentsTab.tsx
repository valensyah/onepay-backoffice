import { XForm } from '@/components/form/XForm';
import { Box, Flex, Text, Button, Input } from '@chakra-ui/react';
import { useState } from 'react';

interface DocumentsTabProps {
  businessType: 'LEGAL_ENTITY' | 'PERSONAL';
  isApproved: boolean;
  merchantData: any;
  data?: any;
  setData?: (data: any) => void;
}

export function DocumentsTab({
  businessType,
  isApproved,
  merchantData,
  data,
  setData
}: DocumentsTabProps) {
  const [uploadingFiles, setUploadingFiles] = useState<{[key: string]: boolean}>({});

  const handleDocumentChange = (fieldName: string, value: any) => {
    if (!setData || !data) return;
    
    setData({
      ...data,
      company: {
        ...data.company,
        [fieldName]: value
      }
    });
  };

  const handleFileUpload = async (file: File, fieldName: string) => {
    if (!setData || !data) return;
    
    setUploadingFiles(prev => ({ ...prev, [fieldName]: true }));
    
    // Simulate upload delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Update the data with the new file name
    setData({
      ...data,
      company: {
        ...data.company,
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
              value: data?.company?.[fieldName] || value || '',
              disabled: false,
              accept: '.pdf,.jpg,.jpeg,.png',
              style: { height: '48px' },
              onChange: (newValue: any) => handleDocumentChange(fieldName, newValue)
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
            <Text fontSize="sm" color="#2394E5" ml={4} flex={1}>
              {data?.company?.[fieldName] || value || 'no file selected'}
            </Text>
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
                value={merchantData?.documents?.akta_pendirian}
              />
              <FileInputField 
                label="Surat Izin Operasional" 
                fieldName="surat_izin_operasional" 
                value={merchantData?.documents?.surat_izin_operasional}
              />
              <FileInputField 
                label="NIB Perusahaan" 
                fieldName="nib_perusahaan" 
                value={merchantData?.documents?.nib_perusahaan}
              />
              <FileInputField 
                label="NPWP Perusahaan" 
                fieldName="npwp_perusahaan" 
                value={merchantData?.documents?.npwp_perusahaan}
              />
              <XForm
                forms={[
                  {
                    label: 'Nomor NIB/TDP/SIUP',
                    key: 'nib_number',
                    required: true,
                    type: 'text',
                    value: data?.company?.nib_number || merchantData?.documents?.nib_number || '',
                    disabled: isApproved,
                    style: { height: '48px' },
                    onChange: (value: any) => handleDocumentChange('nib_number', value)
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
                    value: data?.company?.npwp_company || merchantData?.documents?.npwp_company || '',
                    disabled: isApproved,
                    style: { height: '48px' },
                    onChange: (value: any) => handleDocumentChange('npwp_company', value)
                  }
                ]}
              />
              <FileInputField 
                label="Surat Kuasa" 
                fieldName="surat_kuasa" 
                value={merchantData?.documents?.surat_kuasa}
              />
              <FileInputField 
                label="Akta Perubahan (Optional)" 
                fieldName="akta_perubahan" 
                value={merchantData?.documents?.akta_perubahan}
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
                    key: 'nama_komisaris',
                    required: true,
                    type: 'text',
                    value: data?.company?.nama_komisaris || merchantData?.documents?.nama_komisaris || '',
                    disabled: isApproved,
                    style: { height: '48px' },
                    onChange: (value: any) => handleDocumentChange('nama_komisaris', value)
                  }
                ]}
              />
              
              <FileInputField 
                label="NPWP Komisaris/Direksi" 
                fieldName="npwp_komisaris" 
                value={merchantData?.documents?.npwp_komisaris}
              />
              
              <XForm
                forms={[
                  {
                    label: 'Nomor KTP',
                    key: 'ktp_komisaris',
                    required: true,
                    type: 'text',
                    value: data?.company?.ktp_komisaris || merchantData?.documents?.ktp_komisaris || '',
                    disabled: isApproved,
                    style: { height: '48px' },
                    onChange: (value: any) => handleDocumentChange('ktp_komisaris', value),
                  }
                ]}
              />
              
              <FileInputField 
                label="Identitas Pribadi Komisaris/Direksi" 
                fieldName="identitas_komisaris" 
                value={merchantData?.documents?.identitas_komisaris}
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
                    value: data?.company?.nama_lengkap || merchantData?.documents?.nama_lengkap || '',
                    disabled: isApproved,
                    style: { height: '48px' },
                    onChange: (value: any) => handleDocumentChange('nama_lengkap', value)
                  }
                ]}
              />
              
              <FileInputField 
                label="Foto Selfie dengan KTP" 
                fieldName="foto_selfie_ktp" 
                value={merchantData?.documents?.foto_selfie_ktp}
              />
              
              <XForm
                forms={[
                  {
                    label: 'Nomor KTP',
                    key: 'nomor_ktp',
                    required: true,
                    type: 'text',
                    value: data?.company?.nomor_ktp || merchantData?.documents?.nomor_ktp || '',
                    disabled: isApproved,
                    style: { height: '48px' },
                    onChange: (value: any) => handleDocumentChange('nomor_ktp', value)
                  }
                ]}
              />
              
              <FileInputField 
                label="Foto KTP" 
                fieldName="foto_ktp" 
                value={merchantData?.documents?.foto_ktp}
              />
              
              <XForm
                forms={[
                  {
                    label: 'Nomor Pokok Wajib Pajak',
                    key: 'nomor_pokok_wajib_pajak',
                    required: true,
                    type: 'text',
                    value: data?.company?.nomor_pokok_wajib_pajak || merchantData?.documents?.nomor_pokok_wajib_pajak || '',
                    disabled: isApproved,
                    style: { height: '48px' },
                    onChange: (value: any) => handleDocumentChange('nomor_pokok_wajib_pajak', value)
                  }
                ]}
              />
              
              <FileInputField 
                label="NPWP" 
                fieldName="npwp" 
                value={merchantData?.documents?.npwp_personal}
                required={false}
              />
            </Box>
          </Flex>
        </>
      )}
    </Box>
  );
}
