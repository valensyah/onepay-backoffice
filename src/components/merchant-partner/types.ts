export interface CompanyData {
  business_name: string;
  company_name: string;
  website: string;
  role: string;
  pic_phone_number: string;
  industry: string;
  employee_count: string;
  transaction_size: string;
  // API-driven fields with IDs
  entity_detail_id?: number | null;
  business_line_id?: number | null;
  number_of_employees_id?: number | null;
  transaction_size_monthly_id?: number | null;
  pic_role_id?: number | null;
  // Bank account fields
  bank_account?: string;
  bank_account_name?: string;
  bank_name?: string;
  bank_name_id?: string;
  province_id: string;
  province_name: string;
  district_id: string;
  district_name: string;
  city_id: string;
  city_name: string;
  subdistrict_id: string;
  subdistrict_name: string;
  address: string;
  business_logo?: string;
  akta_pendirian: string;
  surat_izin_operasional: string;
  nib_perusahaan: string;
  nomor_nib_tdp_siup: string;
  npwp_perusahaan: string;
  npwp_company: string;
  surat_kuasa: string;
  akta_perubahan: string;
  identitas_pribadi_komisaris_direksi: string;
  npwp_komisaris_direksi: string;
  nama_komisaris: string;
  ktp_komisaris: string;
  nama_lengkap: string;
  nik: string;
  foto_selfie_ktp: string;
  foto_ktp: string;
  akta_pendirian_pdf: string;
  nomor_npwp_perusahaan: string;
}

export interface PICData {
  business_staff_name: string;
  business_staff_email: string;
  business_staff_phone: string;
  technical_staff_name: string;
  technical_staff_email: string;
  technical_staff_phone: string;
  finance_staff_name: string;
  finance_staff_email: string;
  finance_staff_phone: string;
  // Bank account fields (synced with company data)
  bank_account?: string;
  bank_account_name?: string;
  bank_name?: string;
  bank_name_id?: string;
}

export interface PersonalData {
  business_name: string;
  website: string;
  role: string;
  pic_phone_number: string;
  industry: string;
  employee_count: string;
  transaction_size: string;
  // API-driven fields with IDs
  entity_detail_id?: number | null;
  business_line_id?: number | null;
  number_of_employees_id?: number | null;
  transaction_size_monthly_id?: number | null;
  pic_role_id?: number | null;
  // Bank account fields
  bank_account?: string;
  bank_account_name?: string;
  bank_name?: string;
  bank_name_id?: string;
  province_id: string;
  province_name: string;
  district_id: string;
  district_name: string;
  city_id: string;
  city_name: string;
  subdistrict_id: string;
  subdistrict_name: string;
  address: string;
  business_logo?: string;
  nama_lengkap: string;
  nomor_ktp: string;
  foto_selfie_ktp: string;
  foto_ktp: string;
  nomor_pokok_wajib_pajak: string;
  npwp: string;
}

export interface MerchantFormData {
  company: CompanyData;
  personal: PersonalData;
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
  uploadFile?: (file: any, setLoading: (loading: boolean) => void, notSecure?: boolean) => Promise<string | undefined>;
}
