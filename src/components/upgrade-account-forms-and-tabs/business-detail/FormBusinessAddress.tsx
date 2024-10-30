import { Flex, Text } from "@chakra-ui/react";
import axios from "axios";
import { Merchant } from "data-design/src/entity/Merchant.entity";
import { useEffect, useState } from "react";
import { XForm } from "../../form/XForm";

interface FormBusinessAddressProps {
  merchant?: Merchant
}

export interface DataProvinsi {
  id: number
  value: string
}

export interface DataKotaKab extends DataProvinsi {
  province_id: number
}

export interface DataKecamatan extends DataKotaKab {
  regency_id: number
}

export interface DataKelurahan extends DataKecamatan {
  district_id: number
}

export function FormBusinessAddress(props: FormBusinessAddressProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [loading_province, setLoadingProvince] = useState<boolean>(false);
  const [loading_city, setLoadingCity] = useState<boolean>(false);
  const [loading_district, setLoadingDistrict] = useState<boolean>(false);
  const [loading_subdistrict, setLoadingSubdistrict] = useState<boolean>(false);

  const [list_province, setListProvince] = useState<DataProvinsi[]>([]);
  const [list_city, setListCity] = useState<DataKotaKab[]>([]);
  const [list_district, setListDistrict] = useState<DataKecamatan[]>([]);
  const [list_subdistrict, setListSubdistrict] = useState<DataKelurahan[]>([]);

  async function init() {
    setLoading(true);
    try {
      setListProvince((await axios.get('/address/province')).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoading(false);
    }
  }

  async function getCityData() {
    setLoadingCity(true);
    try {
      const province_id = props.merchant?.business_address[0]?.province_id;
      setListCity((await axios.get(`address/${province_id}`)).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoadingCity(false);
    }
  }

  async function getDistrictData() {
    setLoadingDistrict(true);
    try {
      const province_id = props.merchant?.business_address[0]?.province_id;
      const city_id = props.merchant?.business_address[0]?.city_id;
      setListDistrict((await axios.get(`/address/${province_id}/${city_id}`)).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoadingDistrict(false);
    }
  }

  async function getSubdistrictData() {
    setLoadingSubdistrict(true);
    try {
      const province_id = props.merchant?.business_address[0]?.province_id;
      const city_id = props.merchant?.business_address[0]?.city_id;
      const district_id = props.merchant?.business_address[0]?.district_id;
      setListSubdistrict((await axios.get(`/address/${province_id}/${city_id}/${district_id}`)).data);
    } catch (err: any) {
      alert(err.response.data.toString());
    } finally {
      setLoadingSubdistrict(false);
    }
  }

  useEffect(() => {
    if (!props.merchant?.business_address[0]?.province_id) {
      return;
    }
    getCityData();
  }, [props.merchant?.business_address[0]?.province_id]);

  useEffect(() => {
    if (!props.merchant?.business_address[0]?.city_id) {
      return;
    }
    getDistrictData();
  }, [props.merchant?.business_address[0]?.city_id]);

  useEffect(() => {
    if (!props.merchant?.business_address[0]?.district_id) {
      return;
    }
    getSubdistrictData();
  }, [props.merchant?.business_address[0]?.district_id]);

  useEffect(() => {
    init();
  }, []);

  return (
    <Flex 
      p={'8px 24px'}
      direction={'column'}
      gap={'6px'}>
      <Text
        fontWeight={600}>
        Business Address
      </Text>
      <XForm 
        type={'spec1'}
        gap={0}
        forms={[{
          label: 'Province',
          key: '',
          prefix: ':',
          type: 'dropdown',
          options: list_province.map((item: DataProvinsi) => ({
            label: item.value,
            value: item.id
          })),
          value: props.merchant?.business_address[0]?.province_id,
          placeholder: 'Province',
          disabled: true
        }, {
          label: 'City',
          key: '',
          prefix: ':',
          type: 'dropdown',
          options: list_city.map((item: DataProvinsi) => ({
            label: item.value,
            value: item.id
          })),
          value: props.merchant?.business_address[0]?.city_id,
          placeholder: 'City',
          disabled: true
        }, {
          label: 'District',
          key: '',
          prefix: ':',
          type: 'dropdown',
          options: list_district.map((item: DataProvinsi) => ({
            label: item.value,
            value: item.id
          })),
          value: props.merchant?.business_address[0]?.district_id,
          placeholder: 'District',
          disabled: true
        }, {
          label: 'Sub District',
          key: '',
          prefix: ':',
          type: 'dropdown',
          options: list_subdistrict.map((item: DataProvinsi) => ({
            label: item.value,
            value: item.id
          })),
          value: props.merchant?.business_address[0]?.subdistrict_id,
          placeholder: 'Sub District',
          disabled: true
        }, {
          label: 'Address detail',
          key: '',
          prefix: ':',
          type: 'textarea',
          value: props.merchant?.business_address[0]?.address,
          placeholder: 'Address detail',
          disabled: true
        }]} />
    </Flex>
  );
}
