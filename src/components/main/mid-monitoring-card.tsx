import { Badge, Box, ChakraProvider, Divider, Flex, Skeleton, Text } from '@chakra-ui/react';
import { LimitStatus } from '../../../data-design/src/entity/MIDList.entity';
import { Pagination } from '../pagination/Pagination';

const MIDMonitoringCard = ({
  data,
  role,
  loading,
  page,
  numberOfPages,
  limit,
  onPageChange,
  onLimitChange,
}: {
  data?: any;
  role?: string;
  loading?: boolean;
  page?: number;
  numberOfPages?: number;
  limit?: number;
  onPageChange?: (page: number) => void;
  onLimitChange?: (limit: number) => void;
}) => {
  return (
    <ChakraProvider>
      <Box bg="white" p={6} borderRadius="xl" boxShadow="lg">
        <Flex justify="space-between" align="center" mb={4}>
          <Text fontWeight={'400'} fontSize={'xl'}>
            Daily Monitoring MID ({data?.length || 0})
          </Text>
        </Flex>

        {loading ? (
          <Flex direction="column" gap={4}>
            <Skeleton height="40px" />
            <Skeleton height="40px" />
            <Skeleton height="40px" />
          </Flex>
        ) : (
          <>
            {/* Header Row */}
            <Flex direction="row" fontWeight={400} color="gray.600" gap={6} pb={3}>
              <Text flex="2" minWidth="150px">
                MID Name
              </Text>
              <Text flex="2" minWidth="150px">
                MID
              </Text>
              <Text flex="3" minWidth="250px">
                Volume Record
              </Text>
              <Text flex="1" minWidth="120px">
                MID Status
              </Text>
            </Flex>

            <Divider borderColor="gray.300" mb={2} />

            {/* Data Rows */}
            {data && data.length > 0 ? (
              <Flex direction="column">
                {data.map((item: any, index: number) => (
                  <div key={item.id}>
                    <Flex direction="row" gap={6} py={3} align="center">
                      {/* MID Name */}
                      <Text flex="2" minWidth="150px" fontWeight={300}>
                        {item.mid?.name || '-'}
                      </Text>

                      {/* MID Code */}
                      <Text flex="2" minWidth="150px" fontWeight={300}>
                        {item.mid?.mid || '-'}
                      </Text>

                      {/* Volume Record */}
                      <Flex flex="3" minWidth="250px" align="center" gap={2}>
                        <Text
                          fontWeight={400}
                          color={
                            item.mid?.limit_status === 'REACHED'
                              ? 'red.500'
                              : item.mid?.limit_status === 'WARNING'
                              ? 'orange.500'
                              : 'gray.700'
                          }
                        >
                          {new Intl.NumberFormat('id-ID', {
                            style: 'currency',
                            currency: 'IDR',
                            maximumFractionDigits: 0,
                          }).format(item.mid?.daily_limit_used ?? 0)}
                        </Text>
                        <Text fontWeight={300} color="gray.600">
                          of{' '}
                          {new Intl.NumberFormat('id-ID', {
                            style: 'currency',
                            currency: 'IDR',
                            maximumFractionDigits: 0,
                          }).format(item.mid?.daily_limit ?? 0)}
                        </Text>
                      </Flex>

                      {/* Status Badge */}
                      <Box flex="1" minWidth="120px">
                        <LimitStatusBadge status={item.mid?.limit_status} />
                      </Box>
                    </Flex>
                    {index < data.length - 1 && <Divider borderColor="gray.200" />}
                  </div>
                ))}

                {/* Pagination, Tampilkan jika lebih dari 1 halaman */}
                {numberOfPages && numberOfPages > 1 && (
                  <Flex pt={'10'} justify="center">
                    <Pagination
                      page={page || 0}
                      numberOfPages={numberOfPages}
                      limit={limit || 10}
                      onPageChange={onPageChange}
                      onLimitChange={onLimitChange}
                    />
                  </Flex>
                )}
              </Flex>
            ) : (
              <Flex justify="center" align="center" py={8}>
                <Text color="gray.500">No data available</Text>
              </Flex>
            )}
          </>
        )}
      </Box>
    </ChakraProvider>
  );
};

const STATUS_MAP: Record<string, { colorScheme: string; label: string }> = {
  [LimitStatus.NORMAL]: { colorScheme: 'green', label: 'Normal' },
  [LimitStatus.WARNING]: { colorScheme: 'yellow', label: 'Warning' },
  [LimitStatus.REACHED]: { colorScheme: 'red', label: 'Maximum' },
};

function LimitStatusBadge({ status }: { status?: LimitStatus | string }) {
  const key = (status || '').toString();
  const cfg = STATUS_MAP[key] ?? { colorScheme: 'gray', label: key || 'Unknown' };
  return (
    <Badge
      colorScheme={cfg.colorScheme}
      variant="subtle"
      fontSize="xs"
      px={2}
      py={0.5}
      borderRadius="md"
      textAlign="center"
      width="fit-content"
    >
      {cfg.label}
    </Badge>
  );
}

export default MIDMonitoringCard;
