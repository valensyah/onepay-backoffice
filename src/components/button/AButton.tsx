import { Button, ButtonProps, Image } from "@chakra-ui/react";

interface AButtonProps extends ButtonProps {
  clearBg?: boolean
}

export function AButton(props: AButtonProps) {
  let bg = '#0F4F7F';
  switch (props.variant) {
    case 'outline':
      bg = 'tranparent';
      break;
    default:
      bg = '#2394E5';
      break;
  }

  if (props.clearBg) {
    bg = '#3AB7D7';
  }

  return (
    <Button
      borderColor={props.variant === 'outline' ? '#7E8587' : 'current'}
      borderRadius={999}
      fontWeight={600}
      textColor={props.variant === 'outline' ? '#7E8587' : 'white'}
      bgColor={bg}
      p={'18px'}
      pl={'22px'}
      pr={'19px'}
      leftIcon={props.leftIcon }
      _disabled={
        {
          bgColor: "#C4C4C4"
        }
      }
      {...props} />
  );
}
