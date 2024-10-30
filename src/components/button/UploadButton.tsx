import {
  Button,
  ButtonProps,
  Flex,
  IconButton,
  Menu,
  MenuButton,
  MenuDivider,
  MenuGroup,
  MenuItem,
  MenuList,
} from '@chakra-ui/react';
import { MdAdd } from 'react-icons/md';
import { ModalInfo } from '../modal/ModalInfo';
import { UploadZone } from '../modal/kind/UploadZone';

export interface UploadButtonProps extends ButtonProps {
  menu: MenuItems[];
  isMenu?: boolean;
  clickHandle(item?:MenuData):void;
}

export interface MenuItems {
  title: string;
  menu: MenuData[];
}

 export interface MenuData {
  paymentMethodId: number;
  name:string;
  value:string;
}

export function UploadButton(props: UploadButtonProps) {
  return (
    <>
      {!props.isMenu ? (
        <Button
          onClick={()=>{props.clickHandle()}}
          leftIcon={<MdAdd size={24} />}
          borderRadius={'100px'}
          bg={'#0063F7'}
          color={'white'}
          {...props}
        >
          Upload File
        </Button>
      ) : (
        <Menu>
          <MenuButton
            as={Button}
            bg={'#0063F7'}
            color={'white'}
            leftIcon={<MdAdd size={24} />}
            borderRadius={'100px'}
          >
            Upload
          </MenuButton>
          <MenuList>
            {props.menu.map((item: MenuItems) => (
              <>
                <MenuGroup
                  fontSize={'10px'}
                  color={'#6E7191'}
                  title={item.title}
                >
                  {item.menu.map((item) => (
                    <MenuItem onClick={()=>{props.clickHandle(item)}} fontSize={'16px'} color={'#262338'}>
                      {item.name}
                    </MenuItem>
                  ))}
                </MenuGroup>
                <MenuDivider />
              </>
            ))}
          </MenuList>
        </Menu>
      )}
    </>
  );
}
