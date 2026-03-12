'use client'

import { Flex, Text, useToast } from "@chakra-ui/react"
import { XForm } from "@/components/form/XForm"
import { AButton } from "@/components/button/AButton"
import { useState } from "react"
import axios from "axios"
import { defaultErrorToastProps } from "@/util"

interface EditEmailModalProps {
    currentEmail?: string
    merchantId?: number
    onClose: () => void
    onSave: (email: string) => void | Promise<void>
}

export function EditEmailModal({
    currentEmail = '',
    merchantId,
    onClose,
    onSave,
}: EditEmailModalProps) {
    const [email, setEmail] = useState<string>('')
    const [confirmEmail, setConfirmEmail] = useState<string>('')
    const [isConfirming, setIsConfirming] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const toast = useToast()



    const isValidEmail = (email: string): boolean => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        return emailRegex.test(email)
    }

    const handleSave = async () => {
        if (!merchantId) {
            toast({
                ...defaultErrorToastProps,
                description: 'Merchant ID not found',
            })
            return
        }

        setIsLoading(true)
        try {
            await axios.put(`/merchant-email/${merchantId}`, {
                email: email,
                email_old: currentEmail,
            })
            toast({
                status: 'success',
                description: 'Email updated successfully',
                position: 'top',
            })
            await onSave(email)
            onClose()
        } catch (err: any) {
            toast({
                ...defaultErrorToastProps,
                description: err.response?.data?.toString() || 'Failed to update email',
            })
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Flex direction={'column'} gap={'24px'}>


            {!isConfirming ? (
                <Flex direction={'column'} gap={'8px'}>
                    <Flex gap={'8px'}>
                        <Text fontSize={'14px'} fontWeight={'bold'} color={'#7A7575'}>
                            Email
                        </Text>
                        <Text fontSize={'14px'} fontWeight={'bold'} color={'#FF3B3B'}>
                            *
                        </Text>
                    </Flex>
                    <XForm
                        color={'#7A7575'}
                        w={'100%'}
                        forms={[
                            {
                                key: 'email',
                                placeholder: 'Enter your email address',
                                type: 'text',
                                value: email,
                                onChange: setEmail,
                                required: true,
                            },
                        ]}
                    />
                    <Flex fontSize={'12px'} fontWeight={'400'} color={'#7E8587'}>
                        Make sure the email is valid. Notifications will be sent to this address
                    </Flex>
                </Flex>
            ) : (
                <Flex direction={'column'} gap={'8px'}>
                    <Text fontSize={'14px'} fontWeight={'400'} color={'#7E8587'}>
                        Please validate the confirmation form to proceed with the data changes
                    </Text>
                    <Flex gap={'8px'} mt={'8px'}>
                        <Text fontSize={'14px'} fontWeight={'bold'} color={'#7A7575'}>
                            To confirm, Type &quot;{email}&quot; in the box below
                        </Text>
                        <Text fontSize={'14px'} fontWeight={'bold'} color={'#FF3B3B'}>
                            *
                        </Text>
                    </Flex>
                    <XForm
                        color={'#7A7575'}
                        w={'100%'}
                        forms={[
                            {
                                key: 'confirmEmail',
                                placeholder: 'Type to confirm...',
                                type: 'text',
                                value: confirmEmail,
                                onChange: setConfirmEmail,
                                required: true,
                            },
                        ]}
                    />
                </Flex>
            )}

            <Flex mt={'16px'} gap={'24px'} w={'100%'}>
                <AButton
                    w={'48%'}
                    bg={'transparent'}
                    color={'#7E8587'}
                    border={'1px'}
                    borderColor={'#7E8587'}
                    onClick={isConfirming ? () => setIsConfirming(false) : onClose}
                    isDisabled={isLoading}
                >
                    {isConfirming ? 'Back' : 'Cancel'}
                </AButton>
                <AButton
                    w={'48%'}
                    isDisabled={
                        !isConfirming
                            ? !isValidEmail(email) || email === currentEmail
                            : confirmEmail !== email || isLoading
                    }
                    isLoading={isLoading}
                    onClick={!isConfirming ? () => setIsConfirming(true) : handleSave}
                >
                    Save
                </AButton>
            </Flex>
        </Flex>
    )
}
