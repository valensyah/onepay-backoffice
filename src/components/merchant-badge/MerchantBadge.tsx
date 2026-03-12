import { IPagination, defaultErrorToastProps } from '@/util';
import {
  Box,
  Button,
  Flex,
  Heading,
  Image,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalOverlay,
  Portal,
  Text,
  useDisclosure,
  useToast,
} from '@chakra-ui/react';
import axios from 'axios';
import {
  Merchant,
  MerchantPaymentMethodStatus,
  MerchantStatus,
} from 'data-design/src/entity/Merchant.entity';
import { MerchantPartner } from 'data-design/src/entity/MerchantPartner.entity';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { AButton } from '../button/AButton';
import { XInputSelect } from '../form/input/XInputSelect';
import { ModalInfo, OnModalReady } from '../modal/ModalInfo';
import { EditEmailModal } from '../modal/kind/EditEmailModal';
import moment from 'moment';

interface MerchantBadgeProps {
  merchant?: Merchant;
}

export function MerchantBadge(props: MerchantBadgeProps) {
  const router = useRouter();
  const { id } = router.query;
  const [isLoadedDataInit, setIsLoadedDataInit] = useState(false);
  const is_verified = props.merchant?.status === MerchantStatus.VERIFIED;
  const is_verified_pm =
    props.merchant?.payment_method_status === MerchantPaymentMethodStatus.VERIFIED;
  const modalUpdate = useDisclosure();
  const [loading, setLoading] = useState<boolean>(false);
  const [list_partner, setListPartner] = useState<IPagination<Merchant>>({
    total: 0,
    data: [],
  });
  const [list_partner_assign, setListPartnerAssign] = useState<MerchantPartner[]>([]);
  const [selections, setSelections] = useState([{ value: '', label: '' }]);
  const [editEmailModal, setEditEmailModal] = useState<OnModalReady>();
  const toast = useToast();

  async function getListPartner() {
    setLoading(true);
    try {
      setListPartner(
        (
          await axios.get('/partner-filter', {
            params: {
              limit: 9999,
              offset: 0,
              name: '',
            },
          })
        ).data
      );
    } catch (err: any) {
      console.log(err.response.data.toString());
      // toast({
      //   ...defaultErrorToastProps,
      //   description: err.response.data.toString(),
      // });
    } finally {
      setLoading(false);
    }
  }

  async function assignMerchantToPartner(partner: any) {
    setLoading(true);
    try {
      await axios.post('/partner-assign', {
        partner: selections
          .map((selection) => partner.find((p: any) => p.name === selection.value)?.id)
          .filter(Boolean),
        merchant: props.merchant?.id,
      }),
        await getPartner();
      toast({
        status: 'success',
        description: 'Assign success',
        position: 'top',
      });
    } catch (err: any) {
      toast({
        ...defaultErrorToastProps,
        description: err.response.data.toString(),
      });
    } finally {
      setLoading(false);
    }
  }

  async function getPartner() {
    try {
      const response = await axios.get('/partner-assign', {
        params: {
          merchant: id,
        },
      });
      setListPartnerAssign(response.data);
      if (response.data.length === 0) {
        getListPartner();
      }
    } catch (err: any) {
      toast({
        ...defaultErrorToastProps,
        description: err.response.data.toString(),
      });
    } finally {
      setLoading(false);
      setIsLoadedDataInit(true);
    }
  }

  const initialOptions = list_partner.data.map((partner) => ({
    value: partner.name,
    label: partner.name,
  }));

  console.log('selections : ', JSON.stringify(selections, null, 2));

  const handleSelectChange = (selectedValue: any, index: any) => {
    const newSelections = [...selections];
    const optionSelected = initialOptions.find((option) => option.value === selectedValue);

    newSelections[index] = optionSelected || { value: '', label: '' };

    if (!optionSelected) {
      if (index === 0) {
        // If the cleared dropdown is the first one, clear its value and remove the next dropdown if it exists
        newSelections[index] = { value: '', label: '' };
        if (newSelections.length > 1) {
          newSelections.splice(1, 1);
        }
        // Update the values of all the subsequent dropdowns
        for (let i = index + 1; i < newSelections.length; i++) {
          newSelections[i] = selections[i + 1] || { value: '', label: '' };
        }
      } else if (index === selections.length - 1) {
        // If the cleared dropdown is the last one, just clear its value
        newSelections[index] = { value: '', label: '' };
      } else {
        // If the cleared dropdown is not the last one, remove the next dropdown
        newSelections.splice(index + 1, 1);
        // Update the values of all the subsequent dropdowns
        for (let i = index + 1; i < newSelections.length; i++) {
          newSelections[i] = selections[i + 1] || { value: '', label: '' };
        }
      }
    } else if (index === selections.length - 1) {
      const remainingOptions = initialOptions.filter(
        (opt) => !newSelections.find((sel) => sel.value === opt.value)
      );
      if (remainingOptions.length > 0) {
        newSelections.push({ value: '', label: '' });
      }
    }
    setSelections(newSelections);
  };

  const getAvailableOptions = (index: any) => {
    const selectedValues = selections.map((selection) => selection.value);
    return initialOptions.filter(
      (option) =>
        !selectedValues.includes(option.value) || option.value === selections[index]?.value
    );
  };

  const renderDropdowns = () => {
    return selections
      .map((selection, index) => {
        const optionsAvailable = getAvailableOptions(index);
        if (!optionsAvailable.length && index === selections.length - 1) {
          return null;
        }
        return (
          <Box key={index} mb={4}>
            <XInputSelect
              placeholder={`Select option ${index + 1}`}
              onChange={(selectedValue) => handleSelectChange(selectedValue, index)}
              options={optionsAvailable}
              value={selection.value}
              type={'dropdown'}
              key=""
            />
          </Box>
        );
      })
      .filter(Boolean);
  };

  const handleEditEmailClick = () => {
    editEmailModal?.open();
  };

  const handleSaveEmail = async (newEmail: string) => {
    // Refresh merchant data after email update
    window.location.reload();
  };
  useEffect(() => {
    getPartner();
  }, []);

  useEffect(() => {
    if (isLoadedDataInit) {
      setSelections([{ value: '', label: '' }]);
    }
  }, [list_partner.data]);

  return (
    <Flex gap={'32px'} p={'24px 32px'} bg={'#FFF'} borderRadius={9} align={'center'}>
      <Portal>{openModal()}</Portal>

      {/* Edit Email Modal */}
      <ModalInfo
        title="Edit Email"
        mdWidth="500px"
        setOnModalReady={setEditEmailModal}
      >
        <EditEmailModal
          currentEmail={props.merchant?.email}
          merchantId={props.merchant?.id}
          onClose={() => editEmailModal?.close()}
          onSave={handleSaveEmail}
        />
      </ModalInfo>

      <Flex direction={'column'} align={'center'} gap={'8px'}>
        <Image
          src={props.merchant?.logo}
          w={'72px'}
          h={'72px'}
          objectFit={'contain'}
          fallbackSrc="/default_merchant_logo.png"
          borderRadius={999}
        />
        <Text fontWeight={700}>
          {props.merchant?.merchant_legal_entity_detail[0]?.business_name ??
            props.merchant?.merchant_personal_detail[0]?.business_name}
        </Text>
        <Flex gap={'12px'}>
          <Text
            fontWeight={600}
            borderRadius={5}
            p={'3px 7px'}
            fontSize={'.8em'}
            bg={is_verified ? '#E3FFF1' : '#FFF8E5'}
            color={is_verified ? '#06C270' : '#FF8800'}
          >
            {props.merchant?.status}
          </Text>
          <Text
            fontWeight={600}
            borderRadius={5}
            p={'3px 7px'}
            fontSize={'.8em'}
            bg={is_verified_pm ? '#E3FFF1' : '#FFF8E5'}
            color={is_verified_pm ? '#06C270' : '#FF8800'}
          >
            {props.merchant?.payment_method_status}
          </Text>
        </Flex>
      </Flex>
      <Flex gap={'24px'} w={'100%'} align={'center'} p={'24px'} bg={'white'}>
        {/* MID and Email Section */}
        <Flex direction={'column'} minW={'150px'}>
          <Text color={'#A6A0A0'} fontSize={'12px'}>
            MID
          </Text>
          <Text fontWeight={600} fontSize={'16px'}>
            #{props.merchant?.id}
          </Text>
          <Text color={'#A6A0A0'} fontSize={'12px'} mt={'8px'}>
            Email
          </Text>
          <Flex direction={'row'} align={'center'} gap={'8px'}>
            <Text fontWeight={600} fontSize={'16px'}>
              {props.merchant?.email}
            </Text>
            <Flex
              cursor={'pointer'}
              onClick={handleEditEmailClick}
              transition={'all 0.2s'}
              _hover={{ opacity: 0.7 }}
            >
              <Image
                src="/icons/icon-pencil.svg"
                alt="Edit Email"
                width="16px"
                height="16px"
              />
            </Flex>
          </Flex>
        </Flex>

        {/* Type and Approved Date Section */}
        <Flex direction={'column'} minW={'150px'}>
          <Text color={'#A6A0A0'} fontSize={'12px'}>
            Type
          </Text>
          <Text fontWeight={600} fontSize={'16px'}>
            {props.merchant?.business_type}
          </Text>
          <Text color={'#A6A0A0'} fontSize={'12px'} mt={'8px'}>
            Approved Date
          </Text>
          <Text fontWeight={600} fontSize={'16px'}>
            {props.merchant?.approved_date
              ? moment(props.merchant.approved_date).format('DD MMM YYYY')
              : '-'}
          </Text>
        </Flex>

        {/* Sales Partner Section - Adjusted for proper width */}
        {list_partner_assign.length > 0 && (
          <Flex direction={'column'} flex={1} paddingTop={'50px'}>
            <Text color={'#A6A0A0'} fontSize={'12px'}>
              Sales Partner
            </Text>
            <Text fontWeight={600} fontSize={'16px'}>
              {list_partner_assign.map((partner) => partner.partner.name).join(', ')}
            </Text>
          </Flex>
        )}
      </Flex>
      {props.merchant?.status === MerchantStatus.VERIFIED && list_partner_assign.length === 0 && (
        <Flex direction={'row'} marginTop={'15px'} justify={'right'} marginLeft={'120px'}>
          <AButton
            variant={'primary'}
            onClick={modalUpdate.onOpen}
            style={{
              transition: 'background-color 0.3s ease',
            }}
          >
            Assign to A Partner
          </AButton>
        </Flex>
      )}
    </Flex>
  );

  function openModal() {
    return (
      <Modal isOpen={modalUpdate.isOpen} onClose={modalUpdate.onClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <Flex py={6}>
            <Image src={'/icons/partner-merchant.svg'} mr={3} width={'80px'} pl={6}></Image>
          </Flex>
          <Flex direction={'column'} marginLeft={'25px'}>
            <Heading my={'auto'} fontWeight={'bold'} fontSize={'xl'}>
              Assign merchant to a partner
            </Heading>
            <Text my={'auto'} fontSize={'sm'} color={'#A6A0A0'}>
              Please pick a sales partner to assign this merchant
            </Text>
          </Flex>
          <ModalCloseButton />
          <ModalBody pb={6} paddingTop={'20px'}>
            {renderDropdowns()}
          </ModalBody>
          <ModalFooter>
            <Button
              onClick={modalUpdate.onClose}
              bgColor={'white'}
              color={'#2394E5'}
              border={'solid 1px #2394E5'}
              mr={3}
            >
              Cancel
            </Button>
            <Button
              bgColor={'white'}
              color={'#2394E5'}
              border={'solid 1px #2394E5'}
              onClick={() => {
                modalUpdate.onClose();
                assignMerchantToPartner(list_partner.data);
              }}
            >
              Confirm Assign
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  }
}
