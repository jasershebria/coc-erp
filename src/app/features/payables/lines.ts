import { SelectOption, accountOptions } from '../../shared/components/select';
import { DocLine, LineColumn } from '../../shared/components/doc-form';
import { ACCOUNTS, BRANCHES } from '../../shared/mock-data/accounting';
import { taxes } from '../../shared/mock-data/payables';
import { money } from '../../shared/components/data-table';
import { L } from '../../core/i18n';
import { Stat } from '../accounting/models/page.models';

export const level2 = accountOptions(['-- اختر الحساب --', '-- Account --'], ACCOUNTS.filter((a) => a.level === 2));
const children = new Map<string, SelectOption[]>();
export const level3 = (parent: string) => {
  let list = children.get(parent);
  if (!list) children.set(parent, (list = accountOptions(['-- الحساب الفرعي --', '-- Sub-account --'], ACCOUNTS.filter((a) => a.level === 3 && a.parent === parent))));
  return list;
};
export const branches: SelectOption[] = [{ value: '', label: '---------' }, ...BRANCHES.map((b) => ({ value: b[1], label: b }))];
const subBranches: SelectOption[] = [{ value: '', label: '---------' }];
const taxList: SelectOption[] = [{ value: '', label: ['بدون ضريبة', 'No tax'] }, ...taxes().map((t) => ({ value: String(t['code']), label: t['name'] as L }))];

export const amount = (l: DocLine) => Number(l['amount']) || 0;
export const taxOf = (l: DocLine) => (amount(l) * Number(taxes().find((t) => t['code'] === l['tax'])?.['value'] ?? 0)) / 100;
export const lineTotal = (l: DocLine) => amount(l) + (Number(l['extra']) || 0) + taxOf(l);

export const accountColumns: LineColumn[] = [
  { key: 'account', label: ['الحساب (مستوى 2)', 'Account (level 2)'], type: 'select', options: () => level2, clears: ['sub'], wide: true },
  { key: 'sub', label: ['حساب مستوى 3', 'Level-3 account'], type: 'select', options: (l) => level3(String(l['account'])), wide: true },
  { key: 'note', label: ['الشرح/الوصف', 'Description'], type: 'text' },
  { key: 'amount', label: ['مبلغ البند', 'Line amount'], type: 'number' },
];
export const taxColumns: LineColumn[] = [
  { key: 'branch', label: ['الفرع', 'Branch'], type: 'select', options: () => branches },
  { key: 'subBranch', label: ['الفرع التابع', 'Sub-branch'], type: 'select', options: () => subBranches },
  { key: 'tax', label: ['نوع الضريبة', 'Tax type'], type: 'select', options: () => taxList },
  { key: 'taxValue', label: ['مبلغ الضريبة', 'Tax amount'], type: 'calc', calc: taxOf },
  { key: 'total', label: ['الإجمالي', 'Total'], type: 'calc', calc: lineTotal },
];
export const invoiceTotals = (lines: DocLine[]): Stat[] => [
  { label: ['المجموع الفرعي', 'Subtotal'], value: money(lines.reduce((t, l) => t + amount(l) + (Number(l['extra']) || 0), 0)), icon: 'receipt' },
  { label: ['مبلغ الضريبة', 'Tax'], value: money(lines.reduce((t, l) => t + taxOf(l), 0)), icon: 'percent', tone: 'warn' },
  { label: ['المبلغ الإجمالي', 'Grand total'], value: money(lines.reduce((t, l) => t + lineTotal(l), 0)), icon: 'wallet', tone: 'info' },
];
