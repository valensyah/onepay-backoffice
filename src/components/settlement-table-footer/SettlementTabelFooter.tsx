import { Td, Tr } from "@chakra-ui/react";
import { currencyFormatter } from "../input-number";

interface SettlementTabelFooterProps {
  totalAmount: number
  totalFeecompany: number
  totalNetAmount: number
}

export function SettlementTabelFooter(props: SettlementTabelFooterProps) {
  return (
    <Tr
      bg={'#FCFCFC'}>
      <Td>
      </Td>
      <Td 
        colSpan={3}>
        Total
      </Td>
      <Td
        fontWeight={600}>
        { currencyFormatter.format(props.totalAmount) }
      </Td>
      <Td
        fontWeight={600}>
        { currencyFormatter.format(props.totalFeecompany) }
      </Td>
      <Td
        fontWeight={600}>
        { currencyFormatter.format(props.totalNetAmount) }
      </Td>
    </Tr>
  );
}
