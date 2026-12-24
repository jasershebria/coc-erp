import { L } from '../../../core/i18n';
import { Row } from '../models/page.models';
import { PageFactory } from '../models/config';
import { ACCOUNTS, all, budgetLines, budgets, opts } from '../../../shared/mock-data/accounting';
import { C_BUDGETS, PRINT, back, crumbs, fromField, here, statusField, toField, yearField, EXCEL, PDF } from './common';

const view = (r: Row) => `/accounting/budgets/${r.id}`;
const n = (v: number) => v.toLocaleString('en-US');
const sum = (rows: Row[], k: string) => rows.reduce((t, r) => t + Number(r[k] ?? 0), 0);
const byId = (id?: string) => budgets().find((b) => String(b.id) === id) ?? budgets()[0];
const lineColumns = [
  { key: 'code', label: ['كود الحساب', 'Code'] as L, type: 'num' as const }, { key: 'name', label: ['اسم الحساب', 'Account'] as L },
  { key: 'budget', label: ['مبلغ الموازنة', 'Budget'] as L, type: 'money' as const, total: true },
];

const MORE_BUDGETS = [{ label: ['موازنات الحسابات', 'Account budgets'] as L, icon: 'list' as const, link: '/accounting/budgets/accounts' }, { label: ['الفعلي حسب الفرع', 'Actual by branch'] as L, icon: 'trend' as const, link: '/accounting/budgets/actual-comparison' }];
export const budgetList: PageFactory = () => {
  const rows = budgets();
  return {
    title: ['الموازنات التقديرية', 'Budgets'], desc: ['إدارة ومتابعة جميع الموازنات التقديرية في النظام', 'Manage and track all budgets'], crumbs: crumbs(here('الموازنات', 'Budgets')),
    actions: [...MORE_BUDGETS, { label: ['إضافة موازنة جديدة', 'New budget'], icon: 'plus', kind: 'primary', link: '/accounting/budgets/new' }, PRINT],
    stats: [
      { label: ['إجمالي الموازنات', 'Budgets'], value: rows.length, icon: 'list' }, { label: ['الموازنات النشطة', 'Active'], value: 2, icon: 'checkCircle', tone: 'info' },
      { label: ['الموازنات غير النشطة', 'Inactive'], value: 1, icon: 'ban', tone: 'warn' }, { label: ['السنة الحالية', 'Current year'], value: 2026, icon: 'calendar', tone: 'violet' },
    ],
    applyLabel: ['تصفية', 'Filter'],
    filters: [yearField('year', ['السنة', 'Year']), statusField(['الحالة', 'Status'], [['active', 'نشطة', 'Active'], ['inactive', 'غير نشطة', 'Inactive']])],
    sections: [{ columns: [
      { key: 'name', label: ['اسم الموازنة', 'Budget'], link: view }, { key: 'year', label: ['السنة', 'Year'], type: 'num' }, { key: 'period', label: ['الفترة', 'Period'], type: 'date' },
      { key: 'accounts', label: ['عدد الحسابات', 'Accounts'], type: 'num' }, { key: 'total', label: ['إجمالي الموازنة', 'Total'], type: 'money', total: true }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' },
    ], rows, empty: ['لا توجد موازنات تقديرية', 'No budgets'], rowActions: [
      { label: ['عرض التفاصيل', 'View'], icon: 'eye', link: view }, { label: ['تعديل', 'Edit'], icon: 'edit', link: (r) => `${view(r)}/edit` },
      { label: ['تغيير الحالة', 'Toggle status'], icon: 'swap', apply: (r) => ({ ...r, status: r['status'] === 'active' ? 'inactive' : 'active' }) },
      { label: ['حذف', 'Delete'], icon: 'trash', danger: true, link: (r) => `${view(r)}/delete` },
    ] }],
  };
};

export const budgetDetail: PageFactory = (id) => {
  const b = byId(id), rows = budgetLines();
  return {
    title: b['name'] as L, crumbs: crumbs(C_BUDGETS, { label: b['name'] as L }),
    actions: [
      { label: ['تعديل الموازنة', 'Edit'], icon: 'edit', link: `${view(b)}/edit` }, { label: ['حذف الموازنة', 'Delete'], icon: 'trash', kind: 'danger', link: `${view(b)}/delete` }, PRINT, EXCEL,
      { label: ['إضافة موازنة جديدة', 'New budget'], icon: 'plus', link: '/accounting/budgets/new' }, back('/accounting/budgets'),
    ],
    info: [{ title: ['بيانات الموازنة', 'Budget'], items: [{ label: ['السنة', 'Year'], value: b['year'] as string, type: 'num' }, { label: ['الفترة', 'Period'], value: b['period'] as string, type: 'num' }, { label: ['الحالة', 'Status'], value: b['status'] as string, type: 'status' }] }],
    sections: [{ title: ['بنود الموازنة', 'Budget lines'], empty: ['لا توجد تفاصيل للموازنة', 'No budget lines'], columns: [
      lineColumns[0], lineColumns[1], { key: 'branch', label: ['الفرع', 'Branch'] }, { key: 'type', label: ['نوع الحساب', 'Type'] }, lineColumns[2], { key: 'notes', label: ['ملاحظات', 'Notes'] },
    ], rows }],
  };
};

export const budgetDelete: PageFactory = (id) => {
  const b = byId(id), rows = budgetLines();
  return {
    title: ['تأكيد حذف الموازنة التقديرية', 'Confirm budget deletion'], desc: b['name'] as L, crumbs: crumbs(C_BUDGETS, here('حذف', 'Delete')),
    actions: [{ label: ['إلغاء', 'Cancel'], link: view(b) }, back('/accounting/budgets')],
    notices: [{ kind: 'danger', title: ['تحذير مهم', 'Warning'], lines: [['سيتم حذف الموازنة نهائياً', 'The budget is permanently deleted'], ['سيتم حذف جميع البنود', 'All its lines are deleted'], ['ستفقد جميع البيانات', 'All data is lost'], ['تأكد من أنك لا تحتاج إليها', 'Make sure you no longer need it']] }],
    info: [{ title: ['معلومات الموازنة المراد حذفها', 'Budget to delete'], items: [
      { label: ['رقم الموازنة', 'ID'], value: b.id, type: 'num' }, { label: ['السنة', 'Year'], value: b['year'] as string, type: 'num' }, { label: ['عدد الحسابات', 'Accounts'], value: rows.length, type: 'num' },
      { label: ['الإجمالي', 'Total'], value: n(sum(rows, 'budget')), type: 'num' }, { label: ['فترة الموازنة', 'Period'], value: b['period'] as string, type: 'num' }, { label: ['الحالة', 'Status'], value: b['status'] as string, type: 'status' }, { label: ['الوصف', 'Description'], value: b['name'] as L },
    ] }],
    sections: [{ title: ['بنود الموازنة التي سيتم حذفها', 'Lines that will be deleted'], columns: [...lineColumns, { key: 'notes', label: ['ملاحظات', 'Notes'] }], rows }],
    form: { blocks: [], submit: { label: ['نعم، احذف الموازنة نهائياً', 'Yes, delete the budget'], icon: 'trash', kind: 'danger', link: '/accounting/budgets', confirm: ['لا يمكن التراجع عن الحذف.', 'Deletion cannot be undone.'], toast: ['تم الحذف من البيانات التجريبية', 'Deleted from the mock data'] } },
  };
};

export const budgetComparison: PageFactory = () => {
  const rows = budgetLines().map((r) => ({ ...r, year: '2026', month: ['ديسمبر', 'December'] as L, deviation: Number(r['budget']) - Number(r['actual']), id: ACCOUNTS.find((a) => a.code === r['code'])!.code }));
  return {
    title: ['مقارنة الفعلي بالموازنة التقديرية', 'Actual vs budget'], desc: ['تحليل المبالغ الفعلية مقابل المبالغ المقدرة في الموازنة', 'Actual amounts against budgeted amounts'], crumbs: crumbs(C_BUDGETS, here('فعلي مقابل موازنة', 'Actual vs budget')),
    actions: [{ ...EXCEL, label: ['Excel', 'Excel'] }, { ...PDF, label: ['PDF', 'PDF'] }, PRINT, { label: ['إنشاء موازنة جديدة', 'New budget'], icon: 'plus', link: '/accounting/budgets/new' }],
    filters: [
      { key: 'budget', label: ['الموازنة', 'Budget'], type: 'select', options: [all('-- اختر الموازنة --', '-- Choose budget --'), ...budgets().map((b) => ({ value: String(b.id), label: b['name'] as L }))] },
      fromField('none'), toField('none'),
      { key: 'group', label: ['مجموعة الحسابات', 'Account group'], type: 'select', options: [all('جميع المجموعات', 'All groups'), ...opts(['1', '1 - الأصول', '1 - Assets'], ['2', '2 - الخصوم', '2 - Liabilities'], ['3', '3 - حقوق الملكية', '3 - Equity'], ['4', '4 - المصروفات', '4 - Expenses'], ['5', '5 - الإيرادات', '5 - Revenue'])] },
    ],
    stats: [
      { label: ['مبلغ الموازنة', 'Budget'], value: n(sum(rows, 'budget')), icon: 'wallet' }, { label: ['ما تم صرفه', 'Spent'], value: n(sum(rows, 'actual')), icon: 'cash', tone: 'warn' }, { label: ['المتبقي', 'Remaining'], value: n(sum(rows, 'remaining')), icon: 'coins', tone: 'info' },
    ],
    sections: [{ columns: [
      { key: 'name', label: ['الحساب', 'Account'], link: (r) => `/accounting/accounts/${r.id}/entries` }, { key: 'branch', label: ['الفرع', 'Branch'] }, { ...lineColumns[2], label: ['المبلغ المتوقع', 'Expected'] as L },
      { key: 'actual', label: ['ما تم صرفه', 'Spent'], type: 'money', total: true }, { key: 'year', label: ['السنة', 'Year'], type: 'num' }, { key: 'month', label: ['الشهر', 'Month'] }, { key: 'deviation', label: ['الانحراف', 'Variance'], type: 'money' }, { key: 'remaining', label: ['المتبقي', 'Remaining'], type: 'money', total: true },
      { key: 'percent', label: ['التنفيذ', 'Execution'], type: 'num' }, { key: 'percent2', label: ['شريط التقدم', 'Progress'], type: 'progress' },
    ], rows: rows.map((r) => ({ ...r, percent2: (r as Row)['percent'] })), empty: ['لا توجد موازنات', 'No budgets'] }],
  };
};
