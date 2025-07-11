import {
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Box,
  Flex,
  Text,
  Button,
  Code,
  Accordion,
  Tooltip,
} from '@chakra-ui/react';
import { useState } from 'react';
import { FiEye } from 'react-icons/fi';

export const ChakraJsonDisplay = ({
  data,
  isLimit = false,
  maxChars = 100,
  maxHeight = '300px',
  enableViewFull = false,
  onViewFull,
  logId,
  truncated = false,
}: {
  data: Record<string, any>;
  isLimit?: boolean;
  maxChars?: number;
  maxHeight?: string;
  enableViewFull?: boolean;
  onViewFull?: (logId: number) => void;
  logId?: number;
  truncated?: boolean;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showFullText, setShowFullText] = useState(false);

  // Replace client_id value with XXX for confidentiality
  const sanitizeData = (obj: Record<string, any>) => {
    if (obj.client_id) {
      obj.client_id = 'XXXXXXXXXXXXXXXXXXX';
    }
    if (obj.secret_key) {
      obj.secret_key = 'XXXXXXXXXXXXXXXXXXX';
    }
    if (obj.client_key) {
      obj.client_key = 'XXXXXXXXXXXXXXXXXXX';
    }
    Object.values(obj).forEach((value) => {
      if (typeof value === 'object' && value !== null) {
        sanitizeData(value);
      }
    });
  };

  sanitizeData(data);

  // Format the JSON string with indentation
  const formattedJson = JSON.stringify(data, null, 2);
  const truncatedJson =
    isLimit && !showFullText && formattedJson.length > maxChars
      ? `${formattedJson.substring(0, maxChars)}...`
      : formattedJson;

  // Function to render nested objects and arrays with expandable sections
  const renderJsonObject = (obj: object, depth = 0) => {
    return (
      <Box ml={depth * 4}>
        {Object.entries(obj).map(([key, value], index) => {
          const isObject = value !== null && typeof value === 'object';
          let displayValue = value;

          // Apply text limiting for string values
          if (isLimit && !isObject && typeof value === 'string' && value.length > maxChars) {
            displayValue = `${value.substring(0, maxChars)}...`;
            return (
              <Box key={`${key}-${index}`} mb={1}>
                <Flex>
                  <Text color="purple.600" fontWeight="bold">
                    {key}:
                  </Text>
                  <Tooltip label={value} placement="top">
                    <Text ml={2} color="green.600">
                      "{displayValue}"
                    </Text>
                  </Tooltip>
                </Flex>
              </Box>
            );
          }

          return (
            <Box key={`${key}-${index}`} mb={1}>
              <Flex>
                <Text color="purple.600" fontWeight="bold">
                  {key}:
                </Text>
                {isObject ? (
                  <AccordionItem border="none" width="100%">
                    <AccordionButton
                      p={0}
                      pl={2}
                      justifyContent="flex-start"
                      _hover={{ bg: 'transparent' }}
                    >
                      <AccordionIcon color="gray.500" />
                      <Text color="gray.600" fontSize="sm">
                        {Array.isArray(value) ? `Array(${value.length})` : 'Object'}
                      </Text>
                    </AccordionButton>
                    <AccordionPanel p={0} pl={4}>
                      {renderJsonObject(value, depth + 1)}
                    </AccordionPanel>
                  </AccordionItem>
                ) : (
                  <Text
                    ml={2}
                    color={
                      typeof value === 'number'
                        ? 'blue.600'
                        : typeof value === 'boolean'
                        ? 'orange.600'
                        : 'green.600'
                    }
                  >
                    {typeof value === 'string' ? `"${displayValue}"` : String(displayValue)}
                  </Text>
                )}
              </Flex>
            </Box>
          );
        })}
      </Box>
    );
  };

  return (
    <Box
      maxH={maxHeight}
      overflowY="auto"
      p={2}
      bg="gray.50"
      borderRadius="md"
      fontSize="sm"
      fontFamily="mono"
    >
      <Accordion allowMultiple defaultIndex={[0]}>
        {renderJsonObject(data)}
      </Accordion>

      {/* Toggle for simple view */}
      <Button
        size="xs"
        mt={2}
        colorScheme="blue"
        variant="outline"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {isExpanded ? 'Collapse' : 'View Raw JSON'}
      </Button>

      {/* View Full button at the top if enabled */}
      {enableViewFull && onViewFull && logId && (
        <Flex justify="flex-start" align="center" mt={2} mb={2} overflowY="auto">
          <Button
            size="xs"
            colorScheme="blue"
            variant="outline"
            leftIcon={<FiEye />}
            onClick={() => onViewFull(logId)}
          >
            View Full Response
          </Button>
          {truncated && (
            <Text fontSize="xs" color="orange.500" fontWeight="bold">
              TRUNCATED
            </Text>
          )}
        </Flex>
      )}

      {/* Raw JSON view when expanded */}
      {isExpanded && (
        <Box>
          <Code
            colorScheme="gray"
            p={2}
            mt={2}
            borderRadius="md"
            whiteSpace="pre-wrap"
            display="block"
            maxH="200px"
            overflowY="auto"
            width="100%"
            fontSize="xs"
          >
            {truncatedJson}
          </Code>

          {/* Show full text button for limited content */}
          {isLimit && formattedJson.length > maxChars && (
            <Button
              size="xs"
              mt={1}
              colorScheme="teal"
              variant="outline"
              onClick={() => setShowFullText(!showFullText)}
            >
              {showFullText ? 'Show Less' : 'Show Full JSON'}
            </Button>
          )}
        </Box>
      )}
    </Box>
  );
};
