import { Flex, Spinner, Text, useToast } from "@chakra-ui/react";
import { AButton } from "../button/AButton";
import { XForm } from "../form/XForm";
import { useState, useEffect } from "react";
import axios from "axios";
import { MasterPG } from "data-design/src/entity/MasterPG.entity";
import { useRouter } from "next/navigation";
import { defaultErrorToastProps } from "@/util";

interface SelectPgProps {
    selectedPgCode: { label: string | undefined, value: number }
    setSelectedPgCode: (pgCode: { label: string | undefined, value: number }) => void
}

export default function SelectPg(props: SelectPgProps) {
    const { selectedPgCode, setSelectedPgCode } = props;
    const router = useRouter();
    const [pgCode, setPgCode] = useState<{
        label: string
        value: string
    }[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const toast = useToast();

    async function getPG() {
        setLoading(true);
        try {
            const response = (await axios.get('/master-pg/filter')).data
            setPgCode(response?.data?.map((item: MasterPG) => ({
                label: item.name,
                value: item.id,
            })))
            setLoading(false)
        } catch (err: any) {
            setLoading(false)
            toast({
                description: err.response.data.tosString(),
                ...defaultErrorToastProps
            })
        }
    }

    async function handleSelectPg() {
        router.push(`/main/withdrawal?pg_id=${selectedPgCode.value}`);
    }

    useEffect(() => {
        getPG();
    }, [])
    return (
        <Flex direction={'column'} w={'100%'} gap={'40px'}>
            {
                loading ? (
                    <Flex direction={'column'} justify="center" gap={'8px'} align="center" h="120px">
                        <Spinner size="lg" />
                        <Text fontSize={'14px'} fontWeight={400} color={'#7A7575'}>Loading ...</Text>
                    </Flex>
                ) : (
                    <>
                        <Flex direction={'column'}>
                            <Flex gap={'8px'}>
                                <Text fontSize={'14px'} fontWeight={'bold'} color={'#7A7575'}>PG</Text>
                                <Text fontSize={'14px'} fontWeight={'bold'} color={'#FF3B3B'}>*</Text>
                            </Flex>
                            <XForm
                                color={'#7A7575'}
                                w={'100%'}
                                forms={[
                                {
                                    key: 'pg_id',
                                    placeholder: 'Select PG',
                                    type: 'dropdown',
                                    options: pgCode,
                                    value: selectedPgCode?.value,
                                    onChange: (e) => {
                                        const pg = pgCode.find((x) => Number(x.value) === Number(e));
                                        console.log(pg)
                                        setSelectedPgCode({ label: pg?.label, value: Number(pg?.value) });
                                    },
                                    required: true,
                                },
                                ]}
                            />
                        </Flex>
                        <Flex justify={'start'}>
                            <AButton 
                                rounded={'full'} 
                                bg={'#0085E4'} 
                                color={'white'} 
                                py={'10px'} 
                                px={'24px'}
                                isDisabled={!selectedPgCode}
                                onClick={() => handleSelectPg()}
                            >
                                <Text fontWeight={700}>Check Available Balance</Text>
                            </AButton>
                        </Flex>
                    </>
                )
            }
            
        </Flex>
    )
}