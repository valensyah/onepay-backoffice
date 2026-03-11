import exp from 'constants';
import { CSSProperties } from 'react';

export interface OptionData {
  label: string;
  value: any;
  is_disable?: boolean;
  adds?: { [key: string]: any };
}

export enum ConnectionStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}
export interface XFormBase {
  label?: string;
  hint?: string;
  prefix?: string;
  key: string;
  disabled?: boolean;
  loading?: boolean;
  hide?: boolean;
  placeholder?: string;
  onChange?(value: any): void;
  onKeyDown?(e: any): void;
  continue?: boolean;
  style?: CSSProperties;
  containerStyle?: CSSProperties;
  leftItem?: any;
  rightItem?: any;
  tooltip?: string;
  bottom_text?: string;
  error?: string;
  displayError?: boolean;
  required?: boolean;
  isRequired?: boolean;
  color?: string;
}

export interface XFormItemText extends XFormBase {
  type?: 'text';
  value?: string;
  warning?: string;
  onChange?(value: string): void;
}

export interface XFormItemFile extends XFormBase {
  type?: 'file';
  value?: string;
  accept?: string;
  hint?: string;
  onChange?(value: any): void;
}

export interface XFormItemTextarea extends XFormBase {
  type: 'textarea';
  value?: string;
}

export interface XFormItemPassword extends XFormBase {
  type: 'password';
  value?: string;
  onChange?(value: string): void;
}

export interface XFormItemNumber extends XFormBase {
  type: 'number';
  currency?: boolean;
  noStepper?: boolean;
  addEndNotation?: string;
  value?: number | string;
  formatter?: Intl.NumberFormat;
  min?: number;
  precision?: number;
  prefixLabel?: string;
  showDivider?: boolean;
  prefixWidth?: number;
  prefixTooltip?: string;
}

export interface XFormItemDate extends XFormBase {
  type: 'date';
  value?: Date;
}

export interface XFormItemRangeDate extends XFormBase {
  type: 'range-date';
  dates: Date[];
  minDate?: Date;
  onDateChange?(date: Date[]): void;
}

export interface XFormItemDropdown extends XFormBase {
  value?: string | number | boolean;
  type: 'dropdown';
  options?: OptionData[];
  isClearable?: boolean;
  onInputChange?: (inputValue: string) => void;
  onMenuScrollToBottom?(): void;
}

export interface XFormItemRadioTick extends XFormBase {
  value?: string | number;
  type: 'radio-tick';
  options?: OptionData[];
}

export interface XFormItemSwitch extends XFormBase {
  id?: string;
  value?: ConnectionStatus;
  isChecked?: boolean;
  type: 'switch';
  labelSwith?: string;
  scheme?: string;
}

export interface XFormItemMultipleCheck extends XFormBase {
  options?: OptionData[];
  values?: (string | number)[];
  onChange?(values: (string | number)[]): void;
  type: 'multiple-check';
}

export interface XFormItemMultiValue extends XFormBase {
  values?: any[];
  type: 'multivalue';
  labelAddButton?: string;
  onAddButtonClick?(): void;
  renderHeader?(): JSX.Element;
  renderRow(value: any, i?: number): JSX.Element;
}

export interface XFormItemConstant extends XFormBase {
  type: 'constant';
  value?: string;
}

export interface XFormItemBadge extends XFormBase {
  type: 'badge';
  value?: string;
}

export interface XFormLink extends XFormBase {
  type: 'link';
  value?: string;
}

export interface XFormButton extends XFormBase {
  type: 'button';
  value?: string;
  onClick?(values: any): void;
}

export interface XFormItemCustomFile extends XFormBase {
  type?: 'custom-file'
  accept?: string
  value?: string
  image?: string
  defaultImage?: string
  onChange?(value: any): void
  onClick?(value: any): void
  label_color?: string
}

export type XFormItem =
  | XFormItemText
  | XFormItemTextarea
  | XFormItemPassword
  | XFormItemNumber
  | XFormItemDropdown
  | XFormItemSwitch
  | XFormItemMultipleCheck
  | XFormItemMultiValue
  | XFormItemDate
  | XFormItemRadioTick
  | XFormItemFile
  | XFormItemRangeDate
  | XFormItemConstant
  | XFormLink
  | XFormItemBadge
  | XFormButton
  | XFormItemCustomFile;
