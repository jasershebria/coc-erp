import { L } from '../../../core/i18n';
import { Row } from '../models/page.models';
import { PageFactory, TableSection } from '../models/config';
import { MONTHS, accountById, all, branchOf } from '../../../shared/mock-data/accounting';
import { EXCEL, branchField, crumbs, here } from './common';

const codes = ['1101', '1102', '5101', '5102', '4101', '4102'];
const table = (tab: string, factor: number): TableSection => ({
  tab,
  columns: [
    { key: 'code', label: ['كود الحساب', 'Code'], type: 'num' }, { key: 'name', label: ['اسم الحساب', 'Account'] }, { key: 'balance', label: ['الرصيد', 'Balance'], type: 'money', total: true },
    { key: 'branch', label: ['الفرع', 'Branch'] }, { key: 'receipts', label: ['المقبوضات', 'Receipts'], type: 'money', total: true }, { key: 'payments', label: ['المدفوعات', 'Payments'], type: 'money', total: true },
    { key: 'net', label: ['الصافي', 'Net'], type: 'money', total: true },
  ],
  empty: ['لا توجد بيانات', 'No data'],
  rows: codes.map((c, i): Row => {
    const a = accountById(c);
    const receipts = a.type === 'expense' ? 0 : Math.round((45000 + i * 8200) * factor);
    const payments = a.type === 'revenue' ? 0 : Math.round((31000 + i * 5100) * factor);
    return { id: c, code: c, name: a.name, balance: a.balance, branch: branchOf(i), branchKey: branchOf(i)[1], receipts, payments, net: receipts - payments };
  }),
});

export const monthly: PageFactory = () => ({
  title: ['المقبوضات والمدفوعات الشهرية', 'Monthly receipts and payments'],
  desc: ['عرض المقبوضات والمدفوعات الشهرية مجمعة حسب الفروع والحسابات', 'Grouped by branch and account'],
  crumbs: crumbs(here('الحركة المالية الشهرية', 'Monthly activity')),
  actions: [{ ...EXCEL, label: ['تصدير الكل', 'Export all'] }, { ...EXCEL, label: ['تصدير التاب النشط', 'Export active tab'] }],
  applyLabel: ['بحث', 'Search'],
  filters: [
    branchField(),
    { key: 'year', label: ['السنة', 'Year'], type: 'select', value: '2026', options: ['2024', '2025', '2026', '2027'].map((y) => ({ value: y, label: y })) },
    { key: 'month', label: ['الشهر', 'Month'], type: 'select', options: [all('جميع الشهور', 'All months'), ...MONTHS.map((m, i) => ({ value: String(i), label: m }))] },
  ],
  tabs: [...MONTHS.map((m, i) => ({ key: String(i), label: m })), { key: 'year', label: ['الإجمالي السنوي', 'Annual total'] as L }],
  sections: [...MONTHS.map((_, i) => table(String(i), 0.8 + (i % 5) * 0.11)), table('year', 11.6)],
});
