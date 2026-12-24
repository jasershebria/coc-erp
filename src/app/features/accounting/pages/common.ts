import { L } from '../../../core/i18n';
import { Crumb } from '../../../shared/components/ui';
import { Action, Field } from '../models/page.models';
import { all, branchOptions, opts } from '../../../shared/mock-data/accounting';

export const HOME: Crumb = { label: ['الرئيسية', 'Home'], link: '/' };
export const crumbs = (...c: Crumb[]): Crumb[] => [HOME, ...c];
export const C_JOURNAL: Crumb = { label: ['القيود المحاسبية', 'Journal entries'], link: '/accounting/journal' };
export const C_ACCOUNTS: Crumb = { label: ['شجرة الحسابات', 'Chart of accounts'], link: '/accounting/accounts/tree' };
export const C_REPORTS: Crumb = { label: ['التقارير المحاسبية', 'Accounting reports'], link: '/accounting/reports' };
export const C_PERIODS: Crumb = { label: ['الفترات المحاسبية', 'Accounting periods'], link: '/accounting/periods' };
export const C_FISCAL: Crumb = { label: ['السنوات المالية', 'Fiscal years'], link: '/accounting/fiscal-years' };
export const C_BUDGETS: Crumb = { label: ['الموازنات التقديرية', 'Budgets'], link: '/accounting/budgets' };
export const here = (ar: string, en: string): Crumb => ({ label: [ar, en] });

export const PRINT: Action = { label: ['طباعة', 'Print'], icon: 'print', print: true };
export const EXCEL: Action = { label: ['تصدير Excel', 'Export CSV/Excel'], icon: 'download', csv: true };
export const PDF: Action = { label: ['تصدير PDF', 'Export PDF'], icon: 'file', print: true };
export const REFRESH: Action = { label: ['تحديث', 'Refresh'], icon: 'refresh', toast: ['تم تحديث البيانات', 'Data refreshed'] };
export const back = (link: string, label: L = ['العودة للقائمة', 'Back to list']): Action => ({ label, link });

export const searchField = (label: L = ['بحث', 'Search'], placeholder?: L): Field => ({ key: 'q', label, type: 'search', placeholder });
export const fromField = (key = 'date', label: L = ['من تاريخ', 'From date']): Field => ({ key: 'from', label, type: 'date', match: { key, op: 'from' } });
export const toField = (key = 'date', label: L = ['إلى تاريخ', 'To date']): Field => ({ key: 'to', label, type: 'date', match: { key, op: 'to' } });
export const branchField = (label: L = ['الفرع', 'Branch']): Field => ({ key: 'branch', label, type: 'select', options: branchOptions(), match: { key: 'branchKey', op: 'eq' } });
export const subBranchField: Field = { key: 'sub', label: ['الفرع التابع', 'Sub-branch'], type: 'select', options: [all('الفرع الرئيسي + جميع التابعة', 'Main branch and all sub-branches')] };
export const yearField = (key = 'fiscal', label: L = ['السنة المالية', 'Fiscal year']): Field => ({
  key: 'year', label, type: 'select', options: [all('جميع السنوات', 'All years'), ...['2027', '2026', '2025', '2024'].map((y) => ({ value: y, label: y }))], match: { key, op: 'eq' },
});
export const statusField = (label: L, items: [string, string, string][], first: L = ['جميع الحالات', 'All statuses'], key = 'status'): Field => ({
  key, label, type: 'select', options: [all(first[0], first[1]), ...opts(...items)], match: { key, op: 'eq' },
});
