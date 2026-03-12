import { AButton } from '@/components/button/AButton';
import { XForm } from '@/components/form/XForm';
import { PageStep } from '@/components/page-step/PageStep';
import { Flex, Image, Link, Text, useToast } from '@chakra-ui/react';
import axios from 'axios';
import { useState } from 'react';
import { defaultErrorToastProps } from "@/util";
import { generatePartnerGetServerSideProps, WithPartnerPageProps } from 'cookies-partner.util';
import { TemplateAuthPartner } from '@/template-auth-partner';

export const getServerSideProps = generatePartnerGetServerSideProps();

export namespace MerchantCreateDTO {
    export interface MerchantCreateRequestData {
        pic_name: string;
        business_name: string;
        pic_email: string;
        password: string;
    }
}

export default function (props: WithPartnerPageProps) {
    const [merchant, setMerchant] = useState<MerchantCreateDTO.MerchantCreateRequestData>({
        pic_name: '',
        business_name: '',
        pic_email: '',
        password: '',
    });
    const [confirmPassword, setConfirmPassword] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const toast = useToast();

    const is_contain_character = merchant.password.length > 7;
    const is_contain_lowercase = merchant.password.match(/[a-z]/);
    const is_contain_uppercase = merchant.password.match(/[A-Z]/);
    const is_contain_number = merchant.password.match(/[0-9]/);
    const is_contain_specialchar = merchant.password.match(
        /[ `!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/
    );

    function validateForm(): boolean {
        const current_errors: { [key: string]: string } = {};

        if (!merchant.pic_name || merchant.pic_name.trim() === '') {
            current_errors['pic_name'] = 'PIC Name can not be empty';
        }

        if (!merchant.business_name || merchant.business_name.trim() === '') {
            current_errors['business_name'] = 'Business Name can not be empty';
        }

        if (!merchant.pic_email || merchant.pic_email.trim() === '') {
            current_errors['pic_email'] = 'PIC Email can not be empty';
        } else if (
            !String(merchant.pic_email)
                .toLowerCase()
                .match(
                    /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
                )
        ) {
            current_errors['pic_email'] = 'Please enter a valid email address';
        }

        if (
            !(
                is_contain_character &&
                is_contain_lowercase &&
                is_contain_uppercase &&
                is_contain_number &&
                is_contain_specialchar
            )
        ) {
            current_errors['password'] = 'Please check your password';
        }

        if (confirmPassword !== merchant.password) {
            current_errors['confirm_password'] = 'Please check your reconfirm password';
        }

        setErrors(current_errors);
        return Object.keys(current_errors).length === 0;
    }

    async function createMerchant() {
        if (!validateForm()) {
            return;
        }

        setLoading(true);
        try {
            await axios.post(`/merchant-partner-create`, merchant);
            window.location.href = '/main/merchant-partner';
        } catch (err: any) {
            toast({
                description: err.response?.data?.message || err.response?.data?.toString() || 'Failed to create merchant partner',
                ...defaultErrorToastProps
            });
        } finally {
            setLoading(false);
        }
    }

    return (
        <TemplateAuthPartner
            partner={props.partner}>
            <Flex
                direction={'column'}
                gap={'12px'}>
                <PageStep
                    items={[{
                        label: 'Home',
                        href: '/main',
                    }, {
                        label: 'Merchant Binaan',
                        href: '/main/merchant-partner',
                    }, {
                        label: 'Create',
                    }]} />
                <Flex
                    align={'center'}
                    gap={'12px'}>
                    <Link onClick={() => window.history.back()}>
                        <Image
                            src={'/icons/icon-arrow-down-2.svg'}
                            w={'40px'}
                            h={'40px'}
                            p={'8px'}
                            transform={'rotate(90deg)'} />
                    </Link>
                    <Text
                        fontSize={'1.9em'}
                        fontWeight={900}>
                        Add New Merchant Partner
                    </Text>
                </Flex>
                <Flex
                    direction={'column'}
                    bg={'#FFF'}
                    p={'24px 24px'}
                    gap={'16px'}
                    borderRadius={12}>
                    <XForm gap={'12px'} forms={[
                        {
                            label: 'PIC Name',
                            key: 'pic_name',
                            placeholder: 'Enter your full PIC name',
                            type: 'text',
                            error: errors['pic_name'],
                            value: merchant.pic_name,
                            isRequired: true,
                            onChange(pic_name: string) {
                                setMerchant({
                                    ...merchant,
                                    pic_name
                                });
                            }
                        },
                        {
                            label: 'BusinessName',
                            key: 'business_name',
                            placeholder: 'Enter your full business name',
                            type: 'text',
                            error: errors['business_name'],
                            value: merchant.business_name,
                            isRequired: true,
                            onChange(business_name: string) {
                                setMerchant({
                                    ...merchant,
                                    business_name
                                });
                            }
                        },
                        {
                            label: 'Email',
                            key: 'pic_email',
                            placeholder: 'Enter your email',
                            type: 'text',
                            error: errors['pic_email'],
                            value: merchant.pic_email,
                            isRequired: true,
                            onChange(pic_email: string) {
                                setMerchant({
                                    ...merchant,
                                    pic_email
                                });
                            }
                        },
                        {
                            label: 'Password',
                            key: 'password',
                            placeholder: 'Enter your password',
                            type: 'password',
                            error: errors['password'],
                            value: merchant.password,
                            isRequired: true,
                            onChange(password: string) {
                                setMerchant({
                                    ...merchant,
                                    password
                                });
                            }
                        },
                        {
                            label: 'Confirm Password',
                            key: 'confirm_password',
                            placeholder: 'Enter your password again',
                            type: 'password',
                            error: errors['confirm_password'],
                            value: confirmPassword,
                            isRequired: true,
                            onChange(password: string) {
                                setConfirmPassword(password);
                            }
                        },
                    ]} />

                    <Flex
                        direction={'column'}
                        fontSize={'12px'}
                        hidden={errors['password'] ? false : true}
                        color={'#808080'}
                        gap={'6px'}>
                        <Text color={is_contain_character ? '#000000' : '#808080'}>
                            Minimum 8 characters
                        </Text>
                        <Text color={is_contain_uppercase ? '#000000' : '#808080'}>
                            contain minimal 1 uppercase
                        </Text>
                        <Text color={is_contain_lowercase ? '#000000' : '#808080'}>
                            contain minimal 1 lowercase
                        </Text>
                        <Text color={is_contain_number ? '#000000' : '#808080'}>
                            contain minimal 1 number
                        </Text>
                        <Text color={is_contain_specialchar ? '#000000' : '#808080'}>
                            contain minimal 1 symbol/character
                        </Text>
                    </Flex>

                    <Flex mt={'12px'}>
                        <AButton
                            isLoading={loading}
                            onClick={createMerchant}>
                            Submit
                        </AButton>
                    </Flex>
                </Flex>
            </Flex>
        </TemplateAuthPartner>
    );
}
