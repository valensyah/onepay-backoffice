export interface CompanyData {
  business_name: string;
  company_name: string;
  website: string;
  role: string;
  phone_number: string;
  industry: string;
  employee_count: string;
  transaction_size: string;
  province_id: string;
  province_name: string;
  district_id: string;
  district_name: string;
  city_id: string;
  city_name: string;
  subdistrict_id: string;
  subdistrict_name: string;
  address: string;
  akta_pendirian: string;
  surat_izin_operasional: string;
  nib_perusahaan: string;
  nib_number: string;
  npwp_perusahaan: string;
  npwp_company: string;
  surat_kuasa: string;
  akta_perubahan: string;
  identitas_komisaris: string;
  npwp_komisaris: string;
  nama_komisaris: string;
  ktp_komisaris: string;
  nama_lengkap: string;
  nomor_ktp: string;
  foto_selfie_ktp: string;
  foto_ktp: string;
  akta_pendirian_pdf: string;
  nomor_pokok_wajib_pajak: string;
  npwp: string;
}

export interface PICData {
  business_name: string;
  business_email: string;
  business_phone: string;
  technical_name: string;
  technical_email: string;
  technical_phone: string;
  finance_name: string;
  finance_email: string;
  finance_phone: string;
}

export interface MerchantFormData {
  company: CompanyData;
  pic: PICData;
}

export interface DropdownOption {
  label: string;
  value: string;
}

export interface LocationData {
  id: string;
  value: string;
}

export interface MerchantPartnerTabProps {
  data: MerchantFormData;
  setData: (data: MerchantFormData) => void;
  businessType: 'LEGAL_ENTITY' | 'PERSONAL';
  setBusinessType: (type: 'LEGAL_ENTITY' | 'PERSONAL') => void;
  entityType: string;
  setEntityType: (type: string) => void;
  isApproved: boolean;
  merchantData: any;
  loading_province: boolean;
  loading_district: boolean;
  loading_city: boolean;
  loading_subdistrict: boolean;
  list_province: LocationData[];
  list_district: LocationData[];
  list_city: LocationData[];
  list_subdistrict: LocationData[];
}