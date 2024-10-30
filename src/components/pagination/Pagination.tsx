import { Box, Button, Flex, Input, Select, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';

const LIMIT_VALUES = [10, 25, 50, 100, 200, 500];

interface PaginationProps {
  page: number;
  numberOfPages: number;
  limit: number;
  onPageChange?(page: number): void;
  onLimitChange?(limit: number): void;
}

export function Pagination(props: PaginationProps) {
  const [localPage, setLocalPage] = useState<number>(props.page + 1);

  useEffect(() => {
    setLocalPage(props.page + 1);
  }, [props.page]);

  return (
    <Flex
      gap={'8px'}
      justifyContent={'space-between'}
      alignItems={'center'}
      w={'100%'}
    >
      <Flex gap={'8px'} alignItems={'center'} fontSize={'.9em'}>
        <Text>Show</Text>
        <Box flex={1}>
          <Select
            value={props.limit}
            onChange={(e) =>
              props.onLimitChange &&
              props.onLimitChange(parseInt(e.target.value))
            }
          >
            {LIMIT_VALUES.map((n: number, i: number) => (
              <option key={i} value={n}>
                {n}
              </option>
            ))}
          </Select>
        </Box>
        <Text>Items</Text>
      </Flex>
      <Flex gap={'8px'} alignItems={'center'}>
        <Button
          isDisabled={props.page <= 0}
          onClick={() => {
            props.onPageChange && props.onPageChange(props.page - 1);
          }}
        >
          &lt;
        </Button>
        <Button
          onClick={() => {
            props.onPageChange && props.onPageChange(0);
          }}
        >
          1
        </Button>
        <Input
          w={'6em'}
          placeholder={'Page No.'}
          textAlign={'center'}
          type={'number'}
          value={localPage}
          onChange={(e) => {
            const page = parseInt(e.target.value);
            if (page > 0 && page <= props.numberOfPages) {
              setLocalPage(page);
              props.onPageChange && props.onPageChange(page - 1);
            }
          }}
        />
        <Button
          onClick={() => {
            props.onPageChange && props.onPageChange(props.numberOfPages - 1);
          }}
        >
          {props.numberOfPages}
        </Button>
        <Button
          isDisabled={props.page + 1 >= props.numberOfPages}
          onClick={() => {
            props.onPageChange && props.onPageChange(props.page + 1);
          }}
        >
          &gt;
        </Button>
      </Flex>
    </Flex>
  );
}
