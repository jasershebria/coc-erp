import { L } from '../../core/i18n';
import { Row, Field } from '../accounting/models/page.models';
import { PageFactory } from '../accounting/models/config';
import { DocFactory } from '../../shared/components/doc-form';
import { BRANCHES, all, branchOptions, opts } from '../../shared/mock-data/accounting';
import { EXPENSE_TYPES, advanceExpenses, advances, count, n, offsets, pick, sum, supplierOptions } from '../../shared/mock-data/payables';
import { EXCEL, PDF, PRINT, back, fromField, here, searchField, statusField, toField } from '../accounting/pages/common';
import { money } from '../../shared/components/data-table';
import { C_ADVANCES, remove, trail } from './common';
import { accountColumns, amount, invoiceTotals, taxColumns } from './lines';

const supplierFilter = statusField(['المورد', 'Supplier'], supplierOptions.map((o) => [o.value, (o.label as L)[0], (o.label as L)[1]] as [string, string, string]), ['كل الموردين', 'All suppliers'], 'supplierKey');
const advanceFilter = statusField(['الحالة', 'Status'], [['open', 'مفتوحة', 'Open'], ['pending', 'قيد الانتظار', 'Pending'], ['closed', 'مقفلة', 'Closed']]);
const advanceColumns = [
  { key: 'number', label: ['رقم الفاتورة', 'Advance no.'] as L, type: 'num' as const }, { key: 'supplier', label: ['المورد', 'Supplier'] as L }, { key: 'date', label: ['التاريخ', 'Date'] as L, type: 'date' as const },
  { key: 'total', label: ['إجمالي المبلغ', 'Total'] as L, type: 'money' as const, total: true },
];
const reportActions = [EXCEL, PDF, PRINT, back('/payables/advances', ['العودة لقائمة السلف', 'Back to advances'])];

export const advanceList: PageFactory = () => {
  const rows = advances();
  return {
    title: ['سلف دفعات مقدمة', 'Advances and prepayments'], crumbs: trail(here('السلف', 'Advances')),
    actions: [{ label: ['إضافة سلفة جديدة', 'New advance'], icon: 'plus', kind: 'primary', link: '/payables/invoices/category-select' }, { label: ['إدارة مصروفات السلف', 'Advance expenses'], icon: 'receipt', link: '/payables/advance-expenses' }, { label: ['إعدادات السلف', 'Settings'], icon: 'settings', link: '/payables/advance-settings' }],
    stats: [{ label: ['إجمالي السلف', 'Total'], value: n(sum(rows, 'total')), icon: 'coins' }, { label: ['المستخدم', 'Used'], value: n(sum(rows, 'used')), icon: 'checkCircle', tone: 'info' }, { label: ['المتبقي', 'Remaining'], value: n(sum(rows, 'remaining')), icon: 'wallet', tone: 'warn' }, { label: ['سلف مفتوحة', 'Open'], value: count(rows, 'status', 'open'), icon: 'clock', tone: 'violet' }],
    chart: { title: ['توزيع السلف حسب الحالة', 'Advances by status'], series: [['مفتوحة', 'Open', 'open'], ['قيد الانتظار', 'Pending', 'pending'], ['مقفلة', 'Closed', 'closed']].map(([ar, en, k]) => ({ label: [ar, en] as L, a: count(rows, 'status', k) })) },
    filters: [searchField(['بحث', 'Search'], ['رقم السلفة أو المورد...', 'Number or supplier...']), supplierFilter, advanceFilter],
    sections: [{ rows, empty: ['لا توجد سلف دفعات مقدمة', 'No advances'], columns: [...advanceColumns, { key: 'paid', label: ['المدفوع', 'Paid'], type: 'money', total: true }, { key: 'remaining', label: ['المتبقي', 'Remaining'], type: 'money', total: true }, { key: 'progress', label: ['التقدم', 'Used'], type: 'progress' }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }],
      rowActions: [{ label: ['المصروفات', 'Expenses'], icon: 'receipt', link: () => '/payables/advance-expenses' }, { label: ['استعاضة', 'Offset'], icon: 'swap', link: () => '/payables/offset-invoices/create', visible: (r) => r['status'] !== 'closed' }, { label: ['عرض الفاتورة', 'View invoice'], icon: 'eye', link: () => '/payables/invoices/560' }] }],
  };
};

const expense = (r: Row) => `/payables/advance-expenses/${r.id}`;
const expenseColumns = [
  { key: 'type', label: ['نوع المصروف', 'Type'] as L }, { key: 'amount', label: ['المبلغ', 'Amount'] as L, type: 'money' as const, total: true }, { key: 'date', label: ['تاريخ المصروف', 'Date'] as L, type: 'date' as const },
  { key: 'receipt', label: ['رقم الإيصال', 'Receipt'] as L, type: 'num' as const, link: expense }, { key: 'description', label: ['الوصف', 'Description'] as L }, { key: 'status', label: ['الحالة', 'Status'] as L, type: 'status' as const }, { key: 'user', label: ['أنشئ بواسطة', 'By'] as L },
];
export const expenseList: PageFactory = () => ({
  title: ['إدارة مصروفات السلف', 'Advance expenses'], desc: ['اختر سلفة من الفلاتر لعرض مصروفاتها', 'Filter by advance to see its expenses'], crumbs: trail(C_ADVANCES, here('المصروفات', 'Expenses')),
  actions: [{ label: ['إضافة مصروف', 'Add expense'], icon: 'plus', kind: 'primary', link: '/payables/advance-expenses/add' }, { label: ['لوحة المصروفات', 'Dashboard'], icon: 'gauge', link: '/payables/advance-expenses/dashboard' }, EXCEL, back('/payables/advances', ['العودة للسلف', 'Back to advances'])],
  filters: [
    searchField(['بحث سريع', 'Quick search'], ['رقم الإيصال أو الوصف...', 'Receipt or description...']),
    statusField(['السلفة', 'Advance'], advances().slice(0, 6).map((a) => [String(a['number']), String(a['number']), String(a['number'])] as [string, string, string]), ['كل السلف', 'All advances'], 'advance'),
    statusField(['نوع المصروف', 'Type'], EXPENSE_TYPES.map((t) => [t[1], t[0], t[1]] as [string, string, string]), ['كل الأنواع', 'All types'], 'typeKey'),
    statusField(['حالة المصروف', 'Status'], [['confirmed', 'مؤكد', 'Confirmed'], ['journal_created', 'قيد منشأ', 'Journal created'], ['posted', 'قيد مرحل', 'Posted']]), fromField(), toField(),
  ],
  sections: [{ rows: advanceExpenses(), empty: ['لا توجد مصروفات', 'No expenses'], columns: [{ key: 'advance', label: ['فاتورة السلف', 'Advance invoice'], type: 'num' }, ...expenseColumns],
    rowActions: [{ label: ['عرض', 'View'], icon: 'eye', link: expense }, { label: ['تعديل', 'Edit'], icon: 'edit', link: (r) => `/payables/advance-expenses/${r.id}/edit` }, remove(['حذف مصروف السلفة؟', 'Delete this expense?'])] }],
});
const expenseFields = (e?: Row): Field[] => [
  { key: 'advance', label: ['فاتورة السلف', 'Advance invoice'], type: 'select', required: true, value: e ? String(e['advance']) : '', options: [all('-- اختر السلفة --', '-- Advance --'), ...advances().filter((a) => a['status'] !== 'closed').map((a) => ({ value: String(a['number']), label: String(a['number']) }))] },
  { key: 'type', label: ['نوع المصروف', 'Expense type'], type: 'select', required: true, value: e ? String(e['typeKey']) : '', options: [all('-- اختر النوع --', '-- Type --'), ...EXPENSE_TYPES.map((t) => ({ value: t[1], label: t }))] },
  { key: 'amount', label: ['المبلغ', 'Amount'], type: 'number', required: true, value: e ? String(e['amount']) : '' }, { key: 'date', label: ['تاريخ المصروف', 'Date'], type: 'date', required: true, value: e ? String(e['date']) : '2026-12-24' },
  { key: 'receipt', label: ['رقم الإيصال', 'Receipt number'], type: 'text', value: e ? String(e['receipt']) : '' }, { key: 'file', label: ['صورة الإيصال', 'Receipt file'], type: 'file' },
  { key: 'description', label: ['وصف المصروف', 'Description'], type: 'textarea', value: e ? (e['description'] as L)[0] : '' },
];
const expenseForm = (e?: Row): ReturnType<PageFactory> => ({
  title: e ? ['تعديل مصروف السلفة', 'Edit expense'] : ['إضافة مصروف جديد', 'New expense'], crumbs: trail(C_ADVANCES, { label: ['المصروفات', 'Expenses'], link: '/payables/advance-expenses' }, e ? here('تعديل', 'Edit') : here('إضافة', 'New')), actions: [back('/payables/advance-expenses')],
  form: { blocks: [{ title: ['بيانات المصروف', 'Expense'], fields: expenseFields(e) }], submit: { label: e ? ['حفظ التغييرات', 'Save changes'] : ['إضافة المصروف', 'Add expense'], link: '/payables/advance-expenses' }, reset: true },
});
export const expenseNew: PageFactory = () => expenseForm();
export const expenseEdit: PageFactory = (id) => expenseForm(pick(advanceExpenses(), id));
export const expenseDetail: PageFactory = (id) => {
  const e = pick(advanceExpenses(), id);
  const a = advances().find((x) => x.id === e['advanceId'])!;
  return {
    title: ['تفاصيل المصروف', 'Expense details'], crumbs: trail(C_ADVANCES, { label: ['المصروفات', 'Expenses'], link: '/payables/advance-expenses' }, here(String(e['receipt']), String(e['receipt']))),
    actions: [{ label: ['تعديل المصروف', 'Edit'], icon: 'edit', kind: 'primary', link: `/payables/advance-expenses/${e.id}/edit` }, back('/payables/advance-expenses')],
    info: [
      { title: ['بيانات المصروف', 'Expense'], items: [{ label: ['نوع المصروف', 'Type'], value: e['type'] as L }, { label: ['المبلغ', 'Amount'], value: money(e['amount']), type: 'num' }, { label: ['تاريخ المصروف', 'Date'], value: String(e['date']), type: 'num' }, { label: ['رقم الإيصال', 'Receipt'], value: String(e['receipt']), type: 'num' }, { label: ['الحالة', 'Status'], value: String(e['status']), type: 'status' }, { label: ['الوصف', 'Description'], value: e['description'] as L }] },
      { title: ['معلومات فاتورة السلفة', 'Advance invoice'], items: [{ label: ['رقم الفاتورة', 'Number'], value: String(a['number']), type: 'num' }, { label: ['المورد', 'Supplier'], value: a['supplier'] as L }, { label: ['إجمالي المبلغ', 'Total'], value: money(a['total']), type: 'num' }, { label: ['المتبقي', 'Remaining'], value: money(a['remaining']), type: 'num' }] },
    ],
    sections: [{ title: ['مصروفات أخرى من نفس السلفة', 'Other expenses of this advance'], rows: advanceExpenses().filter((x) => x['advanceId'] === e['advanceId'] && x.id !== e.id), columns: expenseColumns, empty: ['لا توجد مصروفات أخرى', 'No other expenses'] }],
  };
};

export const advanceSettings: PageFactory = () => ({
  form: { blocks: [{ title: ['إضافة نوع مصروف', 'New expense type'], fields: [{ key: 'name', label: ['اسم نوع المصروف', 'Type'], type: 'text', required: true }, { key: 'description', label: ['الوصف (اختياري)', 'Description (optional)'], type: 'textarea' }] }], submit: { label: ['إضافة', 'Add'], link: '/payables/advance-settings' } },
  title: ['إعدادات السلف', 'Advance settings'], desc: ['تصنيفات وأنواع المصروفات وصناديق الفروع', 'Expense categories, types and branch funds'], crumbs: trail(C_ADVANCES, here('الإعدادات', 'Settings')), actions: [back('/payables/advances', ['العودة للسلف', 'Back to advances'])],
  sections: [
    { title: ['أنواع المصروفات', 'Expense types'], rows: EXPENSE_TYPES.map((t, i) => ({ id: i + 1, name: t, category: ['مصروفات تشغيل', 'Operating'] as L, account: `410${(i % 3) + 1}` })), columns: [{ key: 'name', label: ['اسم نوع المصروف', 'Type'] }, { key: 'category', label: ['التصنيف', 'Category'] }, { key: 'account', label: ['حساب المصروف', 'Account'], type: 'num' }], rowActions: [remove(['حذف نوع المصروف؟', 'Delete this type?'])] },
    { title: ['صناديق الفروع', 'Branch funds'], rows: BRANCHES.map((b, i) => ({ id: i + 1, branch: b, account: '1101', limit: 25000 - i * 4000 })), columns: [{ key: 'branch', label: ['الفرع', 'Branch'] }, { key: 'account', label: ['حساب الصندوق', 'Fund account'], type: 'num' }, { key: 'limit', label: ['حد الصندوق', 'Limit'], type: 'money' }] },
  ],
});

/* ---------- offset (replenishment) invoices ---------- */
const offset = (r: Row) => `/payables/offset-invoices/${r.id}`;
export const offsetList: PageFactory = () => ({
  title: ['فواتير الاستعاضة', 'Replenishment invoices'], crumbs: trail(C_ADVANCES, here('فواتير الاستعاضة', 'Replenishment')),
  actions: [{ label: ['إعدادات الاستعاضة', 'Settings'], icon: 'settings', link: '/payables/offset-invoices/settings' }, { label: ['إنشاء استعاضة جديدة', 'New replenishment'], icon: 'plus', kind: 'primary', link: '/payables/offset-invoices/create' }, { label: ['الإعدادات', 'Settings'], icon: 'settings', link: '/payables/advance-settings' }, { label: ['العودة للفواتير', 'Invoices'], icon: 'receipt', link: '/payables/invoices' }],
  filters: [searchField(['بحث', 'Search'], ['رقم الفاتورة أو الدفعة...', 'Number or advance...']), supplierFilter, statusField(['الحالة', 'Status'], [['draft_doc', 'مسودة', 'Draft'], ['approved', 'معتمد', 'Approved']])],
  sections: [{ rows: offsets(), empty: ['لا توجد فواتير استعاضة', 'No replenishment invoices'], columns: [{ key: 'number', label: ['رقم الفاتورة', 'Number'], type: 'num', link: offset }, { key: 'supplier', label: ['المورد', 'Supplier'] }, { key: 'advance', label: ['الدفعة المقدمة', 'Advance'], type: 'num' }, { key: 'date', label: ['تاريخ الفاتورة', 'Date'], type: 'date' }, { key: 'total', label: ['إجمالي المصروفات', 'Expenses'], type: 'money', total: true }, { key: 'returned', label: ['المبلغ المردود', 'Returned'], type: 'money', total: true }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }, { key: 'journal', label: ['حالة القيد', 'Journal'], type: 'status' }, { key: 'user', label: ['أنشئ بواسطة', 'By'] }],
    rowActions: [{ label: ['عرض', 'View'], icon: 'eye', link: offset }, { label: ['اعتماد', 'Approve'], icon: 'check', visible: (r) => r['status'] === 'draft_doc', apply: (r) => ({ ...r, status: 'approved' }) }, { label: ['ترحيل القيد', 'Post journal'], icon: 'upload', visible: (r) => r['status'] === 'approved' && r['journal'] !== 'posted', apply: (r) => ({ ...r, journal: 'posted' }) }] }],
});
export const offsetDetail: PageFactory = (id) => {
  const e = pick(offsets(), id);
  return {
    title: [`فاتورة استعاضة رقم ${e['number']}`, `Replenishment ${e['number']}`], crumbs: trail(C_ADVANCES, { label: ['فواتير الاستعاضة', 'Replenishment'], link: '/payables/offset-invoices' }, here(String(e['number']), String(e['number']))),
    actions: [
      ...(e['status'] === 'draft_doc' ? [{ label: ['اعتماد', 'Approve'] as L, icon: 'check' as const, kind: 'primary' as const, confirm: ['اعتماد الفاتورة؟', 'Approve?'] as L }] : [{ label: ['ترحيل القيد', 'Post journal'] as L, icon: 'upload' as const, kind: 'primary' as const, confirm: ['ترحيل القيد للحسابات؟', 'Post to accounts?'] as L }]),
      { label: ['عرض القيد', 'View journal'], icon: 'journal', link: '/accounting/journal/1040' }, PRINT, back('/payables/offset-invoices'),
    ],
    info: [{ title: ['بيانات الفاتورة', 'Details'], items: [{ label: ['المورد', 'Supplier'], value: e['supplier'] as L }, { label: ['الدفعة المقدمة', 'Advance'], value: String(e['advance']), type: 'num' }, { label: ['تاريخ الفاتورة', 'Date'], value: String(e['date']), type: 'num' }, { label: ['صندوق الفرع', 'Branch fund'], value: e['fund'] as L }, { label: ['الحالة', 'Status'], value: String(e['status']), type: 'status' }, { label: ['حالة القيد', 'Journal'], value: String(e['journal']), type: 'status' }] }],
    sections: [{ title: ['البنود', 'Lines'], rows: [{ id: 1, serial: 1, account: '41 - مصروفات التشغيل', sub: '4104 - مصروفات نثرية', description: ['مستلزمات عاجلة', 'Urgent supplies'], amount: Number(e['total']), branch: e['fund'] as L }], columns: [{ key: 'serial', label: ['#', '#'], type: 'num' }, { key: 'account', label: ['حساب المصروف', 'Account'] }, { key: 'sub', label: ['الحساب الفرعي', 'Sub-account'] }, { key: 'description', label: ['الوصف', 'Description'] }, { key: 'amount', label: ['المبلغ', 'Amount'], type: 'money', total: true }, { key: 'branch', label: ['الفرع', 'Branch'] }] }],
  };
};
export const offsetNew: DocFactory = () => ({
  title: ['إنشاء فاتورة استعاضة جديدة', 'New replenishment invoice'], desc: ['تسجيل مصروفات خصماً من دفعة مقدمة', 'Record expenses against an advance'], crumbs: trail(C_ADVANCES, here('استعاضة جديدة', 'New replenishment')), actions: [back('/payables/offset-invoices')],
  header: [
    { key: 'number', label: ['رقم الفاتورة (تلقائي)', 'Number (automatic)'], type: 'text', readonly: true, placeholder: ['تلقائي', 'Automatic'] }, { key: 'date', label: ['تاريخ الفاتورة', 'Date'], type: 'date', required: true, value: '2026-12-24' }, { key: 'glDate', label: ['تاريخ الترحيل', 'GL date'], type: 'date', value: '2026-12-24' },
    { key: 'supplier', label: ['المورد', 'Supplier'], type: 'select', required: true, value: '', options: [all('-- اختر المورد --', '-- Supplier --'), ...supplierOptions] },
    { key: 'branch', label: ['الفرع', 'Branch'], type: 'select', required: true, value: '', options: branchOptions(all('-- اختر الفرع --', '-- Branch --')) },
    { key: 'advance', label: ['اختر الدفعة المقدمة', 'Advance'], type: 'select', required: true, value: '', options: [all('-- اختر الدفعة --', '-- Advance --'), ...advances().filter((a) => Number(a['remaining'])).map((a) => ({ value: String(a['number']), label: [`${a['number']} - متبقي ${n(Number(a['remaining']))}`, `${a['number']} - ${n(Number(a['remaining']))} left`] as L }))] },
    { key: 'fund', label: ['اختر صندوق الفرع', 'Branch fund'], type: 'select', value: '', options: opts(['main', 'صندوق المقر', 'Head office fund'], ['amreya', 'صندوق العامرية', 'Amreya fund']) },
    { key: 'description', label: ['الوصف', 'Description'], type: 'textarea' }, { key: 'notes', label: ['ملاحظات', 'Notes'], type: 'textarea' },
  ],
  linesTitle: ['بنود المصروفات', 'Expense lines'], columns: [...accountColumns.map((c) => (c.key === 'account' ? { ...c, label: ['حساب المصروف', 'Expense account'] as L } : c)), ...taxColumns], lines: [], totals: invoiceTotals,
  check: (lines, header) => {
    const left = Number(advances().find((a) => a['number'] === header['advance'])?.['remaining'] ?? 0);
    return lines.reduce((t, l) => t + amount(l), 0) > left ? ['إجمالي البنود أكبر من المتبقي في الدفعة المقدمة', 'Lines exceed what is left on the advance'] : null;
  },
  submit: { label: ['حفظ فاتورة الاستعاضة', 'Save'], link: '/payables/offset-invoices' },
});

/* ---------- advance reports ---------- */
export const statusReport: PageFactory = () => ({
  title: ['تقرير حالة السلف', 'Advance status report'], crumbs: trail(C_ADVANCES, here('حالة السلف', 'Status')), actions: reportActions,
  filters: [supplierFilter, advanceFilter, fromField(), toField()],
  sections: [{ rows: advances(), columns: [...advanceColumns.map((c) => (c.key === 'total' ? { ...c, label: ['المبلغ الكلي', 'Total amount'] as L } : c)), { key: 'used', label: ['المبلغ المستخدم', 'Used'], type: 'money', total: true }, { key: 'remaining', label: ['المبلغ المتبقي', 'Remaining'], type: 'money', total: true }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }, { key: 'branch', label: ['الفرع', 'Branch'] }] }],
});
const balances = () => supplierOptions.map((o, i) => {
  const own = advances().filter((a) => a['supplierKey'] === o.value);
  const total = sum(own, 'total'), used = sum(own, 'used');
  return { id: i + 1, supplier: o.label as L, supplierKey: o.value, total, used, remaining: total - used, percent: total ? Math.round((used / total) * 100) : 0 } as Row;
}).filter((r) => Number(r['total']));
export const balanceReport: PageFactory = () => ({
  title: ['تقرير أرصدة السلف', 'Advance balances'], crumbs: trail(C_ADVANCES, here('أرصدة السلف', 'Balances')), actions: reportActions,
  chart: { title: ['الرصيد المتبقي حسب المورد', 'Remaining by supplier'], series: balances().map((b) => ({ label: b['supplier'] as L, a: Number(b['remaining']) })) },
  filters: [supplierFilter, { key: 'min', label: ['الحد الأدنى للرصيد', 'Minimum balance'], type: 'number' }],
  sections: [{ rows: balances(), empty: ['لا توجد أرصدة', 'No balances'], columns: [{ key: 'supplier', label: ['المورد', 'Supplier'] }, { key: 'total', label: ['إجمالي السلف', 'Total'], type: 'money', total: true }, { key: 'used', label: ['المبلغ المستخدم', 'Used'], type: 'money', total: true }, { key: 'remaining', label: ['الرصيد المتبقي', 'Remaining'], type: 'money', total: true }, { key: 'percent', label: ['نسبة الاستخدام', 'Usage'], type: 'progress' }] }],
});
export const movementReport: PageFactory = () => {
  const rows = [
    ...advances().map((a, i) => ({ id: i + 1, date: a['date'], kind: ['سلفة', 'Advance'] as L, kindKey: 'advance', supplier: a['supplier'], supplierKey: a['supplierKey'], ref: a['number'], debit: a['total'], credit: 0, description: ['صرف دفعة مقدمة', 'Advance paid'] as L })),
    ...offsets().map((o, i) => ({ id: 100 + i, date: o['date'], kind: ['استعاضة', 'Replenishment'] as L, kindKey: 'offset', supplier: o['supplier'], supplierKey: o['supplierKey'], ref: o['number'], debit: 0, credit: o['total'], description: ['تسوية مصروفات', 'Expenses settled'] as L })),
  ].sort((a, b) => String(b.date).localeCompare(String(a.date))) as Row[];
  return {
    title: ['تقرير حركة السلف', 'Advance movement'], crumbs: trail(C_ADVANCES, here('حركة السلف', 'Movement')), actions: reportActions,
    filters: [supplierFilter, statusField(['نوع الحركة', 'Movement'], [['advance', 'سلفة', 'Advance'], ['offset', 'استعاضة', 'Replenishment']], ['الكل', 'All'], 'kindKey'), fromField(), toField()],
    sections: [{ title: ['الحركات', 'Movements'], rows, empty: ['لا توجد حركات', 'No movements'], columns: [{ key: 'date', label: ['التاريخ', 'Date'], type: 'date' }, { key: 'kind', label: ['النوع', 'Type'] }, { key: 'supplier', label: ['المورد', 'Supplier'] }, { key: 'ref', label: ['المرجع', 'Reference'], type: 'num' }, { key: 'debit', label: ['مدين', 'Debit'], type: 'money', total: true }, { key: 'credit', label: ['دائن', 'Credit'], type: 'money', total: true }, { key: 'description', label: ['الوصف', 'Description'] }] }],
  };
};
export const offsetReport: PageFactory = () => ({
  title: ['تقرير فواتير الاستعاضة', 'Replenishment invoice report'], crumbs: trail(C_ADVANCES, here('تقرير الاستعاضة', 'Replenishment report')), actions: reportActions,
  chart: { title: ['إحصائيات صناديق الفروع', 'Branch funds'], series: BRANCHES.map((b) => ({ label: b, a: sum(offsets().filter((o) => o['fundKey'] === b[1]), 'total') })) },
  filters: [supplierFilter, statusField(['الحالة', 'Status'], [['draft_doc', 'مسودة', 'Draft'], ['approved', 'معتمد', 'Approved']]), statusField(['صندوق الفرع', 'Branch fund'], BRANCHES.map((b) => [b[1], b[0], b[1]] as [string, string, string]), ['كل الصناديق', 'All funds'], 'fundKey'), fromField(), toField()],
  sections: [{ rows: offsets(), empty: ['لا توجد فواتير استعاضة', 'No replenishment invoices'], columns: [{ key: 'number', label: ['رقم الفاتورة', 'Number'], type: 'num', link: offset }, { key: 'supplier', label: ['المورد', 'Supplier'] }, { key: 'date', label: ['التاريخ', 'Date'], type: 'date' }, { key: 'total', label: ['المبلغ الكلي', 'Total'], type: 'money', total: true }, { key: 'used', label: ['المبلغ المستخدم', 'Used'], type: 'money', total: true }, { key: 'returned', label: ['المبلغ المردود', 'Returned'], type: 'money', total: true }, { key: 'fund', label: ['صندوق الفرع', 'Fund'] }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }], rowActions: [{ label: ['عرض', 'View'], icon: 'eye', link: offset }] }],
});
