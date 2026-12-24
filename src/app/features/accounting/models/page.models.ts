import { L, Text } from '../../../core/i18n';
import { IconName } from '../../../shared/components/icon';

export type Cell = Text | boolean;
export type Row = { id: string | number } & Record<string, Cell>;
export type ColType = 'text' | 'money' | 'num' | 'date' | 'status' | 'progress';
export type Tone = 'primary' | 'info' | 'warn' | 'danger' | 'violet';

export interface Column { key: string; label: L; type?: ColType; link?: (row: Row) => string | null; total?: boolean; indentKey?: string; }

export interface Option { value: string; label: L | string; }

export interface Field {
  key: string;
  label: L;
  type: 'text' | 'date' | 'number' | 'select' | 'textarea' | 'checkbox' | 'file' | 'search' | 'password';
  options?: Option[];
  required?: boolean;
  readonly?: boolean;
  wide?: boolean;
  hint?: L;
  placeholder?: L;
  value?: string | boolean;
  /** Filters only: which row value to match, and how. */
  match?: { key: string; op: 'eq' | 'from' | 'to' };
}

export interface Action {
  label: L;
  icon?: IconName;
  kind?: 'primary' | 'danger';
  link?: string;
  confirm?: L;
  toast?: L;
  print?: boolean;
  /** Export buttons: download the current table as CSV in the browser. */
  csv?: boolean;
}

export interface RowAction {
  label: L;
  icon: IconName;
  danger?: boolean;
  link?: (row: Row) => string;
  confirm?: L;
  visible?: (row: Row) => boolean;
  /** Local mutation of the mock row; return null to remove it. */
  apply?: (row: Row) => Row | null;
}

export interface Stat { label: L; value: Text; icon: IconName; tone?: Tone; hint?: L; }
