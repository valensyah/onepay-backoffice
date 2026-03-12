import { Alert, AlertIcon, Box, CloseButton, Flex, List, ListIcon, ListItem, Text } from "@chakra-ui/react"
import { MdError } from "react-icons/md"

export interface ValidationError {
  tab: string
  errors: string[]
}

interface ValidationErrorCardProps {
  validationErrors: ValidationError[]
  onClose?: () => void
}

export function ValidationErrorCard(props: ValidationErrorCardProps) {
  if (props.validationErrors.length === 0) {
    return null;
  }

  return (
    <Box mb={4}>
      <Alert status="error" bg="rgba(254, 215, 215, 0.8)" borderRadius="md" position="relative">
        <AlertIcon color="red.500" alignSelf="flex-start" mt={1} />
        <Box flex="1" ml={2}>
          <Text color="red.600" fontWeight="600" mb={2}>
            Error
          </Text>
          
          {props.validationErrors.map((tabError, index) => (
            <Box key={index} mb={index < props.validationErrors.length - 1 ? 3 : 0}>
              <Text fontWeight="600" color="red.600" fontSize="sm" mb={1}>
                {tabError.tab}
              </Text>
              <List spacing={1}>
                {tabError.errors.map((error, errorIndex) => (
                  <ListItem key={errorIndex} display="flex" alignItems="center">
                    <Text color="red.600" fontSize="sm">
                      - {error}
                    </Text>
                  </ListItem>
                ))}
              </List>
            </Box>
          ))}
        </Box>
        
        {props.onClose && (
          <CloseButton
            position="absolute"
            right="8px"
            top="8px"
            color="red.500"
            onClick={props.onClose}
          />
        )}
      </Alert>
    </Box>
  )
}
