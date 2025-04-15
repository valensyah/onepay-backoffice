import { Box, Button, Checkbox, Flex, IconButton, Image, Input, Popover, PopoverArrow, PopoverBody, PopoverCloseButton, PopoverContent, PopoverHeader, PopoverTrigger, Spinner, Table, TableContainer, Tbody, Td, Text, Tfoot, Th, Thead, Tr } from "@chakra-ui/react";
import { AButton } from "../button/AButton";
import { OptionData } from "../form/interface";
import { XTableActionItem, XTableData, XTableFilterType, XTableHeaderItem } from "./interface";
import { XTableFilter } from "./XTableFilter";

interface XTableProps<T> {
  data: XTableData<T>
  loading?: boolean
  noMinH?: boolean
  selected?: T[]
  onSelected?(data: T[]): void
  footer?: any
}

export function XTable<T>(props: XTableProps<T>) {
  const actions = props.data.action ?? [];
  const all_selected = props.data.data.length === props.selected?.length;

  function getFilterValueString(filter: XTableFilterType) {
    if (filter.type === 'dropdown') {
      return (filter.options ?? []).find((o: OptionData) => o.value == filter.value)?.label;
    }

    return filter.value;
  }

  return (
    <Box
      outline={'none'}
      w={'100%'}
      overflow={'auto'}
      position={'relative'}>
      <Box tabIndex={1} />
      { props.loading && <Flex
        w={'100%'}
        h={'100%'}
        align={'center'}
        justify={'center'}
        position={'absolute'}
        bg={'#FFF9'}>
        <Spinner mt={'30px'} color='blue' />
      </Flex> }
      <TableContainer
        w={'100%'}
        minH={props.noMinH ? undefined : '100px'}
        outline={'none'}>
        <Table
          size='sm'
          outline={'none'}>
          <Thead
            bg={'#EFF0F6'}>
            <Tr>
              { props.selected && <Td>
                <Checkbox
                  isChecked={all_selected}
                  onChange={e => {
                    if (!props.onSelected) {
                      return;
                    }
                    props.onSelected(all_selected ? [] : props.data.data);
                  }}
                  borderColor={'#A0A3BD'} />
              </Td> }
              {
                props.data.header.map((header: XTableHeaderItem, i: number) => (
                  <Th
                    colSpan={ header.isMergeRow ? header.label_item?.length : 1}
                    key={`row-header-${i}`}
                    p={'10px 16px'}
                    pr={'32px'}
                    verticalAlign={'top'}>
                    <Flex flexGrow={2} w={'100%'}>
                      <Flex
                        position={'relative'}
                        flexGrow={2}
                        direction={'row'}
                        align={'center'}
                        gap={'4px'}>
                        { header.sort === 'asc' && <Image
                          src={'/icons/icon-arrow-up-2.svg'}
                          onClick={() => header.onFilterSort && header.onFilterSort(
                            !header.sort ? 'asc' : (
                              header.sort === 'asc' ? 'desc' : undefined
                            ),
                            {
                              key: header.key,
                              value: header.filter?.value
                            }
                          )}
                          style={{
                            width: '15px',
                            height: '15px',
                            cursor: 'pointer'
                          }} /> }
                        { header.sort === 'desc' && <Image
                          src={'/icons/icon-arrow-down-2.svg'}
                          onClick={() => header.onFilterSort && header.onFilterSort(
                            !header.sort ? 'asc' : (
                              header.sort === 'asc' ? 'desc' : undefined
                            ),
                            {
                              key: header.key,
                              value: header.filter?.value
                            }
                          )}
                          style={{
                            width: '15px',
                            height: '15px',
                            cursor: 'pointer'
                          }} /> }
                        {
                          header.isMergeRow ? (
                            <Flex direction={'column'} mx={'auto'}>
                              <Flex direction={'row'} justify={'center'} align={'center'} >
                                <Text
                                  userSelect={'none'}
                                  cursor={'pointer'}
                                  textTransform={'none'}
                                  fontWeight={400}
                                  fontSize={'1.2em'}
                                  color={'#000'}>
                                  { header.label }
                                </Text>
                                {
                                  header.sub_label && (
                                    <Text
                                      textTransform={'none'}
                                      fontWeight={400}
                                      fontSize={'10px'}
                                      color={'#848282'}>
                                      { header.sub_label }
                                    </Text>
                                  )
                                }
                              </Flex>
                              <Flex direction={'row'} align={'center'} justifyContent={'space-between'} mt={2}>
                                {
                                  header.label_item && header.label_item.map((data: string) => (
                                    <Text
                                      userSelect={'none'}
                                      cursor={'pointer'}
                                      textTransform={'none'}
                                      fontWeight={600}
                                      fontSize={'10px'}
                                      color={'#000'}>
                                      { data }
                                    </Text>
                                  ))
                                }
                              </Flex>
                            </Flex>
                          ) : (
                            <Flex direction={'row'} align={'center'}>
                              <Text
                                userSelect={'none'}
                                onClick={() => header.onFilterSort && header.onFilterSort(
                                  !header.sort ? 'asc' : (
                                    header.sort === 'asc' ? 'desc' : undefined
                                  ),
                                  {
                                    key: header.key,
                                    value: header.filter?.value
                                  }
                                )}
                                cursor={'pointer'}
                                textTransform={'none'}
                                fontWeight={400}
                                fontSize={'1.2em'}
                                color={'#000'}>
                                { header.label }
                              </Text>
                              {
                                header.sub_label && (
                                  <Text
                                    textTransform={'none'}
                                    fontWeight={400}
                                    fontSize={'10px'}
                                    color={'#848282'}>
                                    { header.sub_label }
                                  </Text>
                                )
                              }
                            </Flex>
                          )
                        }
                        { header.filter && <Box>
                          <XTableFilter
                            label={header.label}
                            filter={header.filter}
                            onFilter={(value: any) => header.onFilterSort && header.onFilterSort(
                              header.sort,
                              {
                                key: header.key,
                                value
                              }
                            )} />
                        </Box> }
                      </Flex>
                      { header.filter?.value && <Flex
                        align={'center'}
                        mt={'4px'}
                        gap={'4px'}>
                        <Text
                          textTransform={'none'}
                          fontWeight={500}
                          letterSpacing={'0'}>
                          "{ getFilterValueString(header.filter) }"
                        </Text>
                        <Image
                          src={'/icons/icon-close.svg'}
                          onClick={() => header.onFilterSort && header.onFilterSort(
                            header.sort,
                            {
                              key: header.key,
                              value: undefined
                            }
                          )}
                          style={{
                            cursor: 'pointer'
                          }} />
                      </Flex> }
                    </Flex>
                  </Th>
                ))
              }
              {
                actions.filter(x => !x.hide).map((_, i: number) => (
                  <Th key={`x-${i}`} />
                ))
              }
            </Tr>
          </Thead>
          <Tbody>
            {
              props.data.data.map((row: T, i: number) => (
                <Tr
                  h={'3.0em'}
                  onClick={() => props.data.onRowClick && props.data.onRowClick(row)}
                  cursor={props.data.onRowClick ? 'pointer' : 'default'}
                  // bg={(i % 2 === 0) ? '#EDF2F7' : 'FFF'}
                  _hover={{
                    background: props.data.onRowClick ? 'rgb(255, 245, 232)' : undefined
                  }}
                  key={`row-checkbox-${i}`}>
                  { props.selected && <Td>
                    <Checkbox
                      isChecked={(props.selected ?? []).includes(row)}
                      onChange={e => {
                        if (!props.onSelected) {
                          return;
                        }
                        const data_without_row = (props.selected ?? []).filter((x => x != row));
                        props.onSelected((props.selected ?? []).includes(row) ? data_without_row : [
                          ...data_without_row,
                          row
                        ]);
                      }}
                      borderColor={'#A0A3BD'} />
                  </Td> }
                  {
                    props.data.header.map((header: XTableHeaderItem, j: number) => (
                      header.isMergeRow ? (
                        header.key_item && header.key_item.map((data: string) => (
                          <Td
                            width={'1%'}
                            whiteSpace={'nowrap'}
                            borderColor={'#F5F5F5'}
                            key={`row-col-${i}-${j}`}>
                            { header.renderValue ? header.renderValue(row) : (row as any)[data] }
                            { data === 'index' ? (i + 1) : '' }
                          </Td>
                        ))
                      ) : (
                          <Td
                          verticalAlign={'top'}
                          borderColor={'#F5F5F5'}
                          key={`row-col-${i}-${j}`}>
                          { header.renderValue ? header.renderValue(row) : (row as any)[header.key] }
                          { header.key === 'index' ? (i + 1) : '' }
                        </Td>
                      )
                    ))
                  }
                  {
                    actions.filter(x => !x.hide).map((action: XTableActionItem<T>, j: number) => {
                      const disabled = action.disabled && action.disabled(row);
                      return (
                        <Td
                          key={props.data.header.length + j + 1}>
                          <AButton
                            p={'12px 24px !important'}
                            disabled={disabled}
                            size={'sm'}
                            bg={(action.type === 'danger' ? 'red' : 'gray') + ' !important'}
                            color={'white'}
                            onClick={e => {
                              if (!action.onClick) {
                                return;
                              }
                              e.preventDefault();
                              e.stopPropagation();
                              action.onClick(row);
                            }}>
                            { action.label }
                          </AButton>
                        </Td>
                      )
                    })
                  }
                </Tr>
              ))
            }
          </Tbody>
          { props.footer && <Tfoot>
            { props.footer }
          </Tfoot> }
        </Table>
      </TableContainer>
    </Box>
  );
}
