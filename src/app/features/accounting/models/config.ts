import { L, Text } from '../../../core/i18n';
import { Crumb, Series } from '../../../shared/components/ui';
import { Action, Column, Field, Row, RowAction, Stat } from './page.models';

export interface Notice { kind: 'info' | 'warn' | 'danger' | 'ok'; title?: L; lines: L[]; }
export interface Info { title: L; items: { label: L; value: Text; type?: 'status' | 'num' }[]; }
export interface TableSection {
  title?: Text;
  columns: Column[];
  rows: Row[];
  rowActions?: RowAction[];
  empty?: L;
  selectable?: boolean;
  /** Buttons that act on the selected rows. */
  bulk?: { label: L; danger?: boolean; apply: (r: Row) => Row | null }[];
  /** Shown only while this tab is active. */
  tab?: string;
}
export interface FormBlock { title?: L; fields: Field[]; }
export interface PageConfig {
  title: Text;
  desc?: Text;
  crumbs?: Crumb[];
  actions?: Action[];
  notices?: Notice[];
  stats?: Stat[];
  info?: Info[];
  filters?: Field[];
  filterTitle?: L;
  applyLabel?: L;
  tabs?: { key: string; label: L }[];
  sections?: TableSection[];
  chart?: { title: L; series: Series[]; legend?: L[] };
  form?: { blocks: FormBlock[]; submit: Action; reset?: boolean; preview?: boolean };
  aside?: Notice[];
}
export type PageFactory = (id?: string) => PageConfig;
