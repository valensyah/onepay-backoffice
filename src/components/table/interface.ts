import { OptionData } from "../form/interface";

export type XTableItemType = 'number' | 'string';
export type XTableSortValue = 'asc' | 'desc' | undefined;
export interface XTableFilterValue {
  key: string
  value: any
}

export interface XTableFilterInput {
  type: 'input'
  value?: any
}

export interface XTableFilterInputNumber {
  type: 'number'
  value?: number
}

export interface XTableFilterDate {
  type: 'date'
  value?: any
}

export interface XTableFilterSearch {
  type: 'dropdown'
  value?: any
  options?: OptionData[]
}

export type XTableFilterType = XTableFilterInput | XTableFilterDate | XTableFilterSearch | XTableFilterInputNumber;

export interface XTableHeaderItem {
  label: string
  sub_label?: string
  label_item?: string[]
  key: string
  key_item?: string[]
  renderValue?(value: any): any
  type?: XTableItemType
  sort?: XTableSortValue
  filter?: XTableFilterType
  onFilterSort?(sort: XTableSortValue, filter: XTableFilterValue): void
  isMergeRow?: boolean
}

export interface XTableActionItem<T> {
  label: string
  hide?: boolean
  type?: 'normal' | 'warning' | 'danger',
  disabled?(row: T): boolean
  onClick?(row: T): void
}

export interface XTableData<T> {
  header: XTableHeaderItem[]
  data: T[]
  onRowClick?(row: T): void
  action?: XTableActionItem<T>[]
}
