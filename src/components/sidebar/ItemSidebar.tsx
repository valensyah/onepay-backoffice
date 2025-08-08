import { Badge, Box, Flex, Image, Link, Stack, Text } from "@chakra-ui/react";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { SidebarData } from "./sidebar.data";
import AnimateHeight from 'react-animate-height';

export interface ItemSidebarProps {
  data: SidebarData
  listPermission: string[]
  level?: number
}

export function ItemSidebar(props: ItemSidebarProps) {
  const router = useRouter();
  const query_string = new URLSearchParams(router.query as any ?? {}).toString();
  const full_href = router.pathname + (query_string ? `?${query_string}` : '');
  const match_router_path = full_href === props.data.href;
  const match_children_router_path = (props.data.children ?? []).reduce((acc: boolean, curr: SidebarData) => acc || full_href === curr.href, false);
  const has_children = (props.data.children ?? []).length > 0;
  const [open, setOpen] = useState<boolean>(match_children_router_path);

  useEffect(() => {
    setOpen(match_children_router_path);
  }, [match_children_router_path]);

  return (
    <Flex
      direction={'column'}>
      <Link
        onClick={() => {
          if (!has_children) {
            return;
          }
          setOpen(!open);
        }}
        href={has_children ? undefined : props.data.href}>
        <Flex
          p={'16px 30px'}
          m={'4px 0'}
          pl={`${30 + (props.level ?? 0) * 24}px`}
          bg={match_router_path ? '#ECF6FF' : ''}
          align={'center'}
          justify={'space-between'}>
          <Flex
            align={'center'}
            gap={'16px'}
            pl={(props.data.logo && props.data.logoActive) ? 0 : '16px'}>
            { (props.data.logo && props.data.logoActive) && <Image
              w={'1.4em'}
              h={'1.4em'}
              objectFit={'contain'}
              src={match_router_path ? props.data.logoActive : props.data.logo} /> }
            <Text
              color={match_router_path ?'#2394E5':''}
              fontSize={'.9em'}>
              { props.data.label }
            </Text>
            <Stack direction='row'>
              <Badge colorScheme='red'>{props.data.badge}</Badge>
            </Stack>
          </Flex>
          { has_children && <Image
            w={'1em'}
            h={'1em'}
            transform={`rotate(${open ? 180 : 0}deg)`}
            transition={'200ms'}
            objectFit={'contain'}
            src={'/icons/icon-arrow-down.svg'} /> }
        </Flex>
      </Link>
      <Box>
        <AnimateHeight
          duration={250}
          height={open ? 'auto' : 0}>
          {
            (props.data.children ?? [])
            .filter((isp: SidebarData) => !isp.code || isp?.code?.some((c) => props.listPermission.includes(c)))
            .map((isp: SidebarData, j: number) => (
              <ItemSidebar
                key={`level-${props.level ?? 0}-${j}`}
                level={(props.level ?? 0) + 1}
                data={isp}
                listPermission={props.listPermission} />
            ))
          }
        </AnimateHeight>
      </Box>
    </Flex>
  );
}
