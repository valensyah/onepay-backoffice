import { Flex, Spinner, Text, useToast } from '@chakra-ui/react';
import { AButton } from '../button/AButton';
import { XForm } from '../form/XForm';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { MasterPG } from 'data-design/src/entity/MasterPG.entity';
import { useRouter } from 'next/navigation';
import { defaultErrorToastProps } from '@/util';
import { useDebounce } from 'use-debounce';
import { de } from 'date-fns/locale';

interface SelectPgProps {
  selectedPgCode: { label: string | undefined; value: number };
  setSelectedPgCode: (pgCode: { label: string | undefined; value: number }) => void;
}

export default function SelectPg(props: SelectPgProps) {
  const { selectedPgCode, setSelectedPgCode } = props;
  const router = useRouter();
  const [pgCode, setPgCode] = useState<
    {
      label: string;
      value: string;
    }[]
  >([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingSelectPG, setLoadingSelectPG] = useState<boolean>(false);
  const [pg_name, setPgName] = useState<string>('');
  const [debouncedPgName] = useDebounce(pg_name, 500);
  const toast = useToast();

  const [pgPagination, setPgPagination] = useState({
    limit: 10,
    offset: 0,
    hasMore: true,
    total: 0,
  });

  async function getPG(loadMore = false) {
    if (loadingSelectPG) return;
    
    try {

      const newOffset = loadMore ? pgPagination.offset + pgPagination.limit : 0;
      const response = await axios.get('/master-pg/filter', {
        params: {
          limit: pgPagination.limit,
          offset: newOffset,
          name: debouncedPgName,
        },
      });

      const pg_list = response.data;
      const total = pg_list.total || 0;

      // Check if we've reached the end based on total count
      const hasMore = newOffset + pg_list.data.length < total;

      const newPGOptions = pg_list.data.map((item: MasterPG) => ({
        label: item.name,
        value: item.id.toString(), // Convert to string to match existing type
      }));

      if (loadMore) {
        // Append to existing options
        setPgCode((prevOptions) => {
          // Combine and deduplicate based on value
          const combinedOptions = [...prevOptions, ...newPGOptions];
          return Array.from(new Map(combinedOptions.map((item) => [item.value, item])).values());
        });
      } else {
        // Replace existing options
        setPgCode(newPGOptions);
      }

      // Update pagination state with total
      setPgPagination({
        ...pgPagination,
        offset: newOffset,
        hasMore,
        total,
      });

    } catch (err: any) {
      toast({
        description: err.response?.data?.toString() || 'An error occurred',
        ...defaultErrorToastProps,
      });
    } finally {
      setLoadingSelectPG(false);
      if (!loadMore) {
        setLoading(false);
      }
    }
  }

  function loadMorePG() {
    if (pgPagination.hasMore) {
      getPG(true);
    }
  }

  async function handleSelectPg() {
    router.push(`/main/withdrawal?pg_id=${selectedPgCode.value}`);
  }

  useEffect(() => {
    // Reset pagination when search term changes
    setPgPagination((prev) => ({
      ...prev,
      offset: 0,
      hasMore: true,
      total: 0,
    }));
    
    getPG(false);
  }, [debouncedPgName]);

  useEffect(() => {
    getPG();
  }, []);

  return (
    <Flex direction={'column'} w={'100%'} gap={'40px'}>
      {loading ? (
        <Flex direction={'column'} justify="center" gap={'8px'} align="center" h="120px">
          <Spinner size="lg" />
          <Text fontSize={'14px'} fontWeight={400} color={'#7A7575'}>
            Loading ...
          </Text>
        </Flex>
      ) : (
        <>
          <Flex direction={'column'}>
            <Flex gap={'8px'}>
              <Text fontSize={'14px'} fontWeight={'bold'} color={'#7A7575'}>
                PG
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
                  key: 'pg_id',
                  placeholder: 'Select PG',
                  type: 'dropdown',
                  options: pgCode,
                  value: selectedPgCode?.value,
                  onChange: (e) => {
                    const pg = pgCode.find((x) => Number(x.value) === Number(e));
                    console.log(pg);
                    setSelectedPgCode({ label: pg?.label, value: Number(pg?.value) });
                  },
                  onInputChange: (inputValue: string) => {
                    setPgName(inputValue);
                  },
                  onMenuScrollToBottom: loadMorePG,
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
              isDisabled={!selectedPgCode || !selectedPgCode.value}
              onClick={() => {
                handleSelectPg();
                setSelectedPgCode({ label: undefined, value: 0 });
              }}
            >
              <Text fontWeight={700}>Check Available Balance</Text>
            </AButton>
          </Flex>
        </>
      )}
    </Flex>
  );
}
