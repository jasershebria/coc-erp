import { L } from '../../core/i18n';
import { RowAction, Row, Field } from '../accounting/models/page.models';
import { PageFactory } from '../accounting/models/config';
import { all, branchOptions, opts, ACCOUNTS } from '../../shared/mock-data/accounting';
import { USERS, banks, checkbooks, count, invoices, n, payments, pick, sum, suppliers, taxes } from '../../shared/mock-data/payables';
import { EXCEL, PDF, PRINT, REFRESH, back, branchField, fromField, here, searchField, statusField, toField } from '../accounting/pages/common';
import { C_BANKS, C_BOOKS, C_PAYMENTS, C_SUPPLIERS, remove, toggle, trail } from './common';

const pay = (r: Row) => `/payables/payments/${r.id}`;
const payStatuses: [string, string, string][] = [['scheduled', 'مجدولة', 'Scheduled'], ['processed', 'تم التنفيذ', 'Processed'], ['cancelled', 'ملغية', 'Cancelled'], ['bounced', 'مرتدة', 'Bounced']];
const methodField = statusField(['طريقة الدفع', 'Method'], [['check', 'شيك', 'Check'], ['transfer', 'تحويل بنكي', 'Bank transfer']], ['كل الطرق', 'All methods'], 'methodKey');
const sortField = (items: [string, string, string][], label: L = ['الترتيب', 'Sort by']): Field => ({ key: 'sort', label, type: 'select', value: items[0][0], options: opts(...items) });
const paymentColumns = [
  { key: 'number', label: ['رقم الدفعة', 'Payment no.'] as L, type: 'num' as const, link: pay }, { key: 'invoice', label: ['الفاتورة', 'Invoice'] as L, type: 'num' as const, link: (r: Row) => `/payables/invoices/${r['invoiceId']}` },
  { key: 'supplier', label: ['المورد', 'Supplier'] as L }, { key: 'date', label: ['تاريخ الدفع', 'Date'] as L, type: 'date' as const }, { key: 'amount', label: ['المبلغ', 'Amount'] as L, type: 'money' as const, total: true }, { key: 'method', label: ['طريقة الدفع', 'Method'] as L },
];

export const paymentList: PageFactory = () => ({
  title: ['قائمة المدفوعات', 'Payments'], desc: ['جميع دفعات الموردين', 'All supplier payments'], crumbs: trail(here('قائمة المدفوعات', 'Payments')),
  actions: [
    { label: ['إضافة دفعة جديدة', 'New payment'], icon: 'plus', kind: 'primary', link: '/payables/payments/add' }, { label: ['شاشة التوقيعات', 'Signatures'], icon: 'pen', link: '/payables/signatures' },
    { label: ['مصروفات السلف', 'Advance expenses'], icon: 'receipt', link: '/payables/advance-expenses' }, { label: ['التقارير', 'Reports'], icon: 'chart', link: '/payables/reports' }, { label: ['فاتورة الاستعاضة', 'Offset invoice'], icon: 'swap', link: '/payables/offset-invoices' }, EXCEL, REFRESH,
  ],
  filters: [
    searchField(['البحث', 'Search'], ['رقم الدفعة، المورد، الشيك...', 'Payment, supplier, check...']), statusField(['الحالة', 'Status'], payStatuses), methodField,
    statusField(['المستخدم', 'User'], USERS.map((u) => [u, u, u] as [string, string, string]), ['كل المستخدمين', 'All users'], 'user'), fromField(), toField(),
    sortField([['new', 'الأحدث أولاً', 'Newest first'], ['old', 'الأقدم أولاً', 'Oldest first'], ['amount', 'المبلغ', 'Amount']]),
  ],
  sections: [{ rows: payments(), empty: ['لا توجد مدفوعات', 'No payments'], columns: [{ key: 'serial', label: ['#', '#'], type: 'num' }, ...paymentColumns, { key: 'ref', label: ['رقم الشيك/التحويل', 'Check / transfer'], type: 'num' }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }],
    rowActions: [{ label: ['عرض', 'View'], icon: 'eye', link: pay }, { label: ['استمارة الدفع', 'Payment form'], icon: 'file', link: (r) => `/payables/payments/${r.id}/receipt` }, { label: ['تنفيذ', 'Execute'], icon: 'check', visible: (r) => r['status'] === 'scheduled', link: (r) => `/payables/payments/${r.id}/process` }, remove(['حذف هذه الدفعة؟', 'Delete this payment?'])] }],
});

export const paymentNew: PageFactory = () => ({
  title: ['إضافة دفعة جديدة', 'New payment'], crumbs: trail(C_PAYMENTS, here('دفعة جديدة', 'New')), actions: [back('/payables/payments')],
  form: { blocks: [
    { title: ['بيانات الدفعة', 'Payment'], fields: [
      { key: 'invoice', label: ['الفاتورة', 'Invoice'], type: 'select', required: true, value: '', options: [all('-- اختر الفاتورة --', '-- Invoice --'), ...invoices().filter((i) => Number(i['remaining'])).map((i) => ({ value: String(i.id), label: [`${i['number']} - ${(i['supplier'] as L)[0]}`, `${i['number']} - ${(i['supplier'] as L)[1]}`] as L }))] },
      { key: 'date', label: ['تاريخ الدفع', 'Payment date'], type: 'date', required: true, value: '2026-12-24' }, { key: 'amount', label: ['المبلغ', 'Amount'], type: 'number', required: true },
      { key: 'method', label: ['طريقة الدفع', 'Method'], type: 'select', value: 'check', options: opts(['check', 'شيك', 'Check'], ['transfer', 'تحويل بنكي', 'Bank transfer']) },
    ] },
    { title: ['بيانات البنك', 'Bank'], fields: [
      { key: 'bank', label: ['البنك', 'Bank'], type: 'select', value: '', options: [all('-- اختر البنك --', '-- Bank --'), ...banks().map((b) => ({ value: String(b.id), label: b['name'] as L }))] },
      { key: 'scheduled', label: ['التاريخ المجدول', 'Scheduled date'], type: 'date' },
      { key: 'book', label: ['دفتر الشيكات', 'Checkbook'], type: 'select', value: '', options: [all('-- اختر الدفتر --', '-- Checkbook --'), ...checkbooks().filter((b) => b['status'] === 'active').map((b) => ({ value: String(b.id), label: String(b['number']) }))] },
      { key: 'check', label: ['رقم الشيك', 'Check number'], type: 'text' }, { key: 'transfer', label: ['رقم التحويل', 'Transfer number'], type: 'text', placeholder: ['يُولَّد تلقائياً', 'Generated automatically'] },
      { key: 'notes', label: ['ملاحظات', 'Notes'], type: 'textarea' },
    ] },
  ], submit: { label: ['حفظ الدفعة', 'Save payment'], link: '/payables/payments' }, reset: true },
});

export const paymentDetail: PageFactory = (id) => {
  const e = pick(payments(), id);
  return {
    title: [`تفاصيل الدفعة ${e['number']}`, `Payment ${e['number']}`], crumbs: trail(C_PAYMENTS, here(String(e['number']), String(e['number']))),
    actions: [{ label: ['طباعة الدفعة', 'Print'], icon: 'print', kind: 'primary', print: true }, PDF, EXCEL, { label: ['استمارة الدفع', 'Payment form'], icon: 'file', link: `/payables/payments/${e.id}/receipt` }, { label: ['عرض الفاتورة', 'View invoice'], icon: 'receipt', link: `/payables/invoices/${e['invoiceId']}` }, { label: ['حذف الدفعة', 'Delete'], icon: 'trash', kind: 'danger', confirm: ['حذف هذه الدفعة؟', 'Delete this payment?'], link: '/payables/payments' }, back('/payables/payments')],
    stats: [{ label: ['المبلغ', 'Amount'], value: n(Number(e['amount'])), icon: 'cash' }],
    info: [{ title: ['بيانات الدفعة', 'Payment details'], items: [
      { label: ['رقم الدفعة', 'Number'], value: String(e['number']), type: 'num' }, { label: ['المورد', 'Supplier'], value: e['supplier'] as L }, { label: ['الفاتورة', 'Invoice'], value: String(e['invoice']), type: 'num' }, { label: ['تاريخ الدفع', 'Date'], value: String(e['date']), type: 'num' },
      { label: ['طريقة الدفع', 'Method'], value: e['method'] as L }, { label: ['البنك', 'Bank'], value: e['bank'] as L }, { label: ['رقم الشيك/التحويل', 'Reference'], value: String(e['ref']), type: 'num' }, { label: ['الحالة', 'Status'], value: String(e['status']), type: 'status' }, { label: ['أنشئ بواسطة', 'Created by'], value: String(e['user']) },
    ] }],
  };
};

export const bankManagement: PageFactory = () => {
  const rows = payments().filter((p) => p['status'] === 'processed' || p['status'] === 'scheduled');
  return {
    title: ['إدارة المدفوعات البنكية', 'Bank payments'], desc: ['متابعة صرف الشيكات والتحويلات', 'Track clearing of checks and transfers'], crumbs: trail(here('المدفوعات البنكية', 'Bank payments')),
    actions: [{ label: ['إضافة دفعة جديدة', 'New payment'], icon: 'plus', kind: 'primary', link: '/payables/payments/add' }, { label: ['قائمة المدفوعات', 'Payments'], icon: 'list', link: '/payables/payments' }],
    stats: [{ label: ['تم الصرف', 'Cleared'], value: count(rows, 'clearing', 'cleared'), icon: 'checkCircle', tone: 'info' }, { label: ['تحت الصرف', 'In clearing'], value: count(rows, 'clearing', 'uncleared'), icon: 'clock', tone: 'warn' }, { label: ['إجمالي المبالغ', 'Total'], value: n(sum(rows, 'amount')), icon: 'cash' }],
    filters: [
      searchField(['رقم الشيك/التحويل', 'Check / transfer'], ['رقم الشيك أو التحويل...', 'Check or transfer number...']), branchField(), statusField(['الحالة', 'Status'], [['cleared', 'تم الصرف', 'Cleared'], ['uncleared', 'تحت الصرف', 'In clearing']], ['جميع الحالات', 'All'], 'clearing'), methodField,
      statusField(['البنك', 'Bank'], [['nbe', 'البنك الأهلي المصري', 'National Bank of Egypt'], ['misr', 'بنك مصر', 'Banque Misr']], ['كل البنوك', 'All banks'], 'bankKey'), fromField(), toField(),
      sortField([['desc', 'الأحدث أولاً', 'Newest first'], ['asc', 'الأقدم أولاً', 'Oldest first']], ['ترتيب التاريخ', 'Date order']),
    ],
    sections: [{ rows, selectable: true, bulk: [{ label: ['تأكيد الصرف', 'Mark cleared'], apply: (r) => ({ ...r, clearing: 'cleared' }) }],
      columns: [...paymentColumns.slice(0, 3), { key: 'bank', label: ['البنك', 'Bank'] }, ...paymentColumns.slice(3), { key: 'check', label: ['رقم الشيك', 'Check'], type: 'num' }, { key: 'transfer', label: ['رقم التحويل', 'Transfer'], type: 'num' }, { key: 'status', label: ['حالة الدفعة', 'Payment'], type: 'status' }, { key: 'clearing', label: ['الحالة', 'Clearing'], type: 'status' }],
      rowActions: [{ label: ['تأكيد الصرف', 'Mark cleared'], icon: 'check', visible: (r) => r['clearing'] === 'uncleared', apply: (r) => ({ ...r, clearing: 'cleared' }) }, { label: ['إلغاء الصرف', 'Undo clearing'], icon: 'reverse', visible: (r) => r['clearing'] === 'cleared', apply: (r) => ({ ...r, clearing: 'uncleared' }) }, { label: ['عرض', 'View'], icon: 'eye', link: pay }] }],
  };
};

const SIGN_ROLES: [string, L][] = [['accountant', ['المحاسب', 'Accountant']], ['manager', ['مدير الحسابات', 'Accounts manager']], ['director', ['المدير المالي', 'Finance director']]];
/** Mock signing progress: how many of the roles, in order, have signed each form. */
const signedRoles = (i: number) => [3, 1, 0, 2, 0, 3][i % 6];
const signRows = (): Row[] => payments(12).map((p, i) => {
  const c = signedRoles(i);
  return { ...p, signState: c === 3 ? 'completed' : c ? 'partial' : 'pending', next: c === 3 ? '' : SIGN_ROLES[c][0], nextName: c === 3 ? (['—', '—'] as L) : SIGN_ROLES[c][1], roles: `${c} / 3` };
});
const signOne = (r: Row): Row => {
  const c = Number(String(r['roles'])[0]) + 1;
  return { ...r, signState: c >= 3 ? 'completed' : 'partial', next: c >= 3 ? '' : SIGN_ROLES[c][0], nextName: c >= 3 ? (['—', '—'] as L) : SIGN_ROLES[c][1], roles: `${Math.min(c, 3)} / 3` };
};

export const signatures: PageFactory = () => {
  const rows = signRows();
  const of = (s: string) => rows.filter((r) => r['signState'] === s).length;
  return {
    title: ['شاشة التوقيعات', 'Signatures'], desc: ['استمارات الدفع المطلوب توقيعها', 'Payment forms waiting for signature'], crumbs: trail(C_PAYMENTS, here('التوقيعات', 'Signatures')),
    actions: [{ label: ['أدوار التوقيع', 'Signature roles'], icon: 'sliders', link: '/settings/signatures' }, back('/payables/payments')],
    stats: [{ label: ['إجمالي الاستمارات', 'All forms'], value: rows.length, icon: 'file' }, { label: ['موقعة بالكامل', 'Fully signed'], value: of('completed'), icon: 'checkCircle', tone: 'info' }, { label: ['موقعة جزئياً', 'Partly signed'], value: of('partial'), icon: 'pen', tone: 'warn' }, { label: ['في انتظار التوقيع', 'Awaiting'], value: of('pending'), icon: 'clock', tone: 'danger' }],
    filters: [searchField(['البحث', 'Search'], ['رقم الدفعة، الفاتورة، أو المورد...', 'Payment, invoice or supplier...']),
      statusField(['حالة التوقيع', 'State'], [['completed', 'موقعة بالكامل', 'Fully signed'], ['partial', 'موقعة جزئياً', 'Partly signed'], ['pending', 'في انتظار التوقيع', 'Awaiting']], ['جميع الاستمارات', 'All forms'], 'signState'),
      statusField(['الدور المطلوب توقيعه', 'Signing role'], SIGN_ROLES.map(([v, l]) => [v, l[0], l[1]] as [string, string, string]), ['جميع الأدوار', 'All roles'], 'next'), fromField(), toField()],
    sections: [{ title: ['الاستمارات', 'Forms'], rows, selectable: true, empty: ['لا توجد استمارات', 'No forms'],
      bulk: [{ label: ['توقيع المحدد', 'Sign selected'], apply: (r) => (r['signState'] === 'completed' ? r : signOne(r)) }],
      columns: [paymentColumns[0], paymentColumns[1], paymentColumns[2], paymentColumns[4], paymentColumns[3], { key: 'signState', label: ['حالة التوقيع', 'State'], type: 'status' }, { key: 'roles', label: ['الأدوار', 'Roles'], type: 'num' }, { key: 'nextName', label: ['التوقيع التالي', 'Next signer'] }],
      rowActions: [{ label: ['توقيع', 'Sign'], icon: 'pen', visible: (r) => r['signState'] !== 'completed', confirm: ['توقيع هذه الاستمارة؟', 'Sign this form?'], apply: signOne },
        { label: ['تفاصيل التوقيعات', 'Signature details'], icon: 'list', link: (r) => `/payables/signatures/${r.id}` },
        { label: ['عرض الاستمارة', 'View form'], icon: 'eye', link: (r) => `/payables/payments/${r.id}/receipt` },
        { label: ['ملف PDF', 'PDF'], icon: 'file', link: (r) => `/payables/payments/${r.id}/receipt` }] }],
  };
};

export const signatureDetail: PageFactory = (id) => {
  const r = pick(signRows(), id);
  const c = Number(String(r['roles'])[0]);
  return {
    title: ['تفاصيل التوقيعات', 'Signature details'], crumbs: trail(C_PAYMENTS, { label: ['التوقيعات', 'Signatures'], link: '/payables/signatures' }, here('التفاصيل', 'Details')),
    actions: [{ label: ['عرض الاستمارة', 'View form'], icon: 'eye', link: `/payables/payments/${r.id}/receipt` }, back('/payables/signatures')],
    sections: [{ rows: SIGN_ROLES.map(([, name], i) => ({ id: i + 1, role: name, by: (i < c ? ['admin', 'admin'] : ['—', '—']) as L, place: (i < c ? ['المقر الرئيسي', 'Head office'] : ['—', '—']) as L, at: i < c ? `2026-12-2${i} 1${i}:30` : '—', notes: '—', status: i < c ? 'signed' : 'unsigned' })),
      columns: [{ key: 'role', label: ['الدور', 'Role'] }, { key: 'by', label: ['وقع بواسطة', 'Signed by'] }, { key: 'place', label: ['الموقع', 'Location'] }, { key: 'at', label: ['التاريخ والوقت', 'Signed at'], type: 'date' }, { key: 'notes', label: ['الملاحظات', 'Notes'] }, { key: 'status', label: ['الحالة', 'State'], type: 'status' }] }],
  };
};

/* ---------- banks & checkbooks ---------- */
const bank = (r: Row) => `/payables/banks/${r.id}`;
export const bankList: PageFactory = () => ({
  title: ['إدارة البنوك', 'Banks'], crumbs: trail(here('البنوك', 'Banks')), actions: [{ label: ['إضافة بنك جديد', 'New bank'], icon: 'plus', kind: 'primary', link: '/payables/banks/add' }, PRINT, EXCEL, PDF],
  filters: [searchField(['بحث', 'Search'], ['اسم البنك أو الكود...', 'Name or code...'])],
  sections: [{ rows: banks(), empty: ['لا توجد بنوك مسجلة', 'No banks'], columns: [{ key: 'serial', label: ['#', '#'], type: 'num' }, { key: 'code', label: ['كود البنك', 'Code'], type: 'num' }, { key: 'name', label: ['اسم البنك', 'Bank'], link: bank }, { key: 'address', label: ['العنوان', 'Address'] }, { key: 'english', label: ['الاسم بالإنجليزية', 'English name'] }, { key: 'phone', label: ['الهاتف', 'Phone'], type: 'num' }, { key: 'swift', label: ['كود SWIFT', 'SWIFT'], type: 'num' }, { key: 'account', label: ['الحساب المرتبط', 'Account'], type: 'num' }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }],
    rowActions: [{ label: ['عرض', 'View'], icon: 'eye', link: bank }, { label: ['تعديل', 'Edit'], icon: 'edit', link: (r) => `/payables/banks/${r.id}/edit` }, toggle, remove(['حذف هذا البنك؟', 'Delete this bank?'])] }],
});
const bankForm = (e?: Row): ReturnType<PageFactory> => ({
  title: e ? ['تعديل البنك', 'Edit bank'] : ['إضافة بنك جديد', 'New bank'], crumbs: trail(C_BANKS, e ? here('تعديل', 'Edit') : here('إضافة', 'New')), actions: [back('/payables/banks')],
  form: { blocks: [{ title: ['بيانات البنك', 'Bank details'], fields: [
    { key: 'name', label: ['اسم البنك', 'Name'], type: 'text', required: true, value: e ? (e['name'] as L)[0] : '' }, { key: 'english', label: ['الاسم بالإنجليزية', 'English name'], type: 'text', value: e ? String(e['english']) : '' },
    { key: 'phone', label: ['الهاتف', 'Phone'], type: 'text', value: e ? String(e['phone']) : '' }, { key: 'swift', label: ['كود SWIFT', 'SWIFT'], type: 'text', value: e ? String(e['swift']) : '' },
    { key: 'account', label: ['الحساب المرتبط', 'Linked account'], type: 'select', value: e ? String(e['account']) : '', options: [all('-- اختر الحساب --', '-- Account --'), ...ACCOUNTS.filter((a) => a.level === 3 && a.type === 'asset').map((a) => ({ value: a.code, label: [`${a.code} - ${a.name[0]}`, `${a.code} - ${a.name[1]}`] as L }))] },
    { key: 'active', label: ['البنك نشط', 'Active'], type: 'checkbox', value: e ? e['status'] === 'active' : true }, { key: 'address', label: ['العنوان', 'Address'], type: 'textarea' },
  ] }], submit: { label: ['حفظ البنك', 'Save bank'], link: '/payables/banks' }, reset: true },
});
export const bankNew: PageFactory = () => bankForm();
export const bankEdit: PageFactory = (id) => bankForm(pick(banks(), id));

const bookColumns = [
  { key: 'number', label: ['رقم الدفتر', 'Book'] as L, type: 'num' as const }, { key: 'bank', label: ['البنك', 'Bank'] as L }, { key: 'branch', label: ['الفرع', 'Branch'] as L },
  { key: 'first', label: ['أول شيك', 'First'] as L, type: 'num' as const }, { key: 'last', label: ['آخر شيك', 'Last'] as L, type: 'num' as const }, { key: 'current', label: ['الشيك الحالي', 'Current'] as L, type: 'num' as const },
  { key: 'left', label: ['المتبقي', 'Left'] as L, type: 'num' as const }, { key: 'progress', label: ['التقدم', 'Used'] as L, type: 'progress' as const }, { key: 'status', label: ['الحالة', 'Status'] as L, type: 'status' as const },
];
const bookActions: RowAction[] = [{ label: ['تعديل', 'Edit'], icon: 'edit', link: (r) => `/payables/checkbooks/${r.id}/edit` }, toggle, remove(['حذف هذا الدفتر؟', 'Delete this checkbook?'])];
export const bankDetail: PageFactory = (id) => {
  const e = pick(banks(), id);
  return {
    title: e['name'] as L, crumbs: trail(C_BANKS, { label: e['name'] as L }),
    actions: [{ label: ['إضافة دفتر شيكات', 'Add checkbook'], icon: 'plus', kind: 'primary', link: '/payables/checkbooks/add' }, { label: ['دفاتر البنك', 'Bank checkbooks'], icon: 'book', link: `/payables/banks/${e.id}/checkbooks` }, { label: ['تعديل البنك', 'Edit bank'], icon: 'edit', link: `/payables/banks/${e.id}/edit` }, { label: ['حذف البنك', 'Delete'], icon: 'trash', kind: 'danger', confirm: ['حذف هذا البنك؟', 'Delete this bank?'], link: '/payables/banks' }, back('/payables/banks')],
    info: [{ title: ['معلومات البنك', 'Bank information'], items: [{ label: ['كود البنك', 'Code'], value: String(e['code']), type: 'num' }, { label: ['الاسم بالإنجليزية', 'English name'], value: String(e['english']) }, { label: ['الهاتف', 'Phone'], value: String(e['phone']), type: 'num' }, { label: ['كود SWIFT', 'SWIFT'], value: String(e['swift']), type: 'num' }, { label: ['الحساب المرتبط', 'Account'], value: String(e['account']), type: 'num' }, { label: ['الحالة', 'Status'], value: String(e['status']), type: 'status' }] }],
    sections: [{ title: ['دفاتر الشيكات', 'Checkbooks'], rows: checkbooks().filter((b) => b['bankId'] === e.id), columns: bookColumns.filter((c) => c.key !== 'bank'), rowActions: bookActions, empty: ['لا توجد دفاتر شيكات', 'No checkbooks'] }],
  };
};
export const checkbookList: PageFactory = () => ({
  title: ['إدارة دفاتر الشيكات', 'Checkbooks'], crumbs: trail(here('دفاتر الشيكات', 'Checkbooks')),
  actions: [{ label: ['إضافة دفتر جديد', 'New checkbook'], icon: 'plus', kind: 'primary', link: '/payables/checkbooks/add' }, { label: ['الشيكات التالفة', 'Void checks'], icon: 'ban', link: '/payables/invalid-checks' }, PRINT],
  filters: [searchField(['بحث', 'Search'], ['رقم الدفتر...', 'Book number...']), statusField(['الحالة', 'Status'], [['active', 'نشط', 'Active'], ['closed', 'منتهي', 'Finished']]), branchField()],
  sections: [{ rows: checkbooks(), columns: bookColumns, rowActions: bookActions, empty: ['لا توجد دفاتر شيكات', 'No checkbooks'] }],
});
const bookFields = (e?: Row): Field[] => [
  { key: 'bank', label: ['البنك', 'Bank'], type: 'select', required: true, value: e ? String(e['bankId']) : '', options: [all('-- اختر البنك --', '-- Bank --'), ...banks().map((b) => ({ value: String(b.id), label: b['name'] as L }))] },
  { key: 'branch', label: ['الفرع', 'Branch'], type: 'select', required: true, value: e ? String(e['branchKey']) : '', options: branchOptions(all('-- اختر الفرع --', '-- Branch --')) },
  { key: 'group', label: ['مجموعة الفرع', 'Branch group'], type: 'select', value: '', options: [all('-- اختر المجموعة --', '-- Group --'), ...opts(['main', 'الغرفة', 'Chamber'], ['markets', 'الأسواق', 'Markets'])] },
  { key: 'number', label: ['رقم دفتر الشيكات', 'Book number'], type: 'text', required: true, value: e ? String(e['number']) : '' },
  { key: 'first', label: ['رقم أول شيك', 'First check'], type: 'number', required: true, value: e ? String(e['first']) : '' }, { key: 'last', label: ['رقم آخر شيك', 'Last check'], type: 'number', required: true, value: e ? String(e['last']) : '' },
  { key: 'active', label: ['دفتر الشيكات نشط', 'Active'], type: 'checkbox', value: e ? e['status'] === 'active' : true },
];
const bookForm = (e?: Row): ReturnType<PageFactory> => ({
  title: e ? ['تعديل دفتر الشيكات', 'Edit checkbook'] : ['إضافة دفتر شيكات جديد', 'New checkbook'], crumbs: trail(C_BOOKS, e ? here('تعديل', 'Edit') : here('إضافة', 'New')), actions: [back('/payables/checkbooks')],
  form: { blocks: [{ title: ['بيانات الدفتر', 'Checkbook'], fields: bookFields(e) }], submit: { label: e ? ['حفظ التعديلات', 'Save'] : ['إنشاء دفتر الشيكات', 'Create checkbook'], link: '/payables/checkbooks' }, reset: true },
});
export const checkbookNew: PageFactory = () => bookForm();
export const checkbookEdit: PageFactory = (id) => bookForm(pick(checkbooks(), id));

const voidRows = (): Row[] => ([['10017', 'CB-200', 'خطأ في الكتابة', 'Writing error'], ['10142', 'CB-201', 'تلف الورقة', 'Damaged leaf'], ['10208', 'CB-202', 'توقيع غير مطابق', 'Signature mismatch']] as const).map(([check, book, ar, en], i) => ({
  id: i + 1, check, book, bank: banks()[i]['name'], reason: [ar, en] as L, description: ['تم إلغاء الورقة وحفظها بالدفتر', 'Leaf voided and kept in the book'] as L, date: `2026-1${2 - i}-0${i + 3}`, user: USERS[i], status: 'void',
}));
const voidLink = (r: Row) => `/payables/invalid-checks/${r.id}`;
export const invalidChecks: PageFactory = () => ({
  title: ['الشيكات التالفة', 'Void checks'], crumbs: trail(C_BOOKS, here('الشيكات التالفة', 'Void checks')), actions: [{ label: ['تسجيل شيك تالف', 'Record void check'], icon: 'plus', kind: 'primary', link: '/payables/invalid-checks/add' }, back('/payables/checkbooks')],
  filters: [searchField(['بحث', 'Search'], ['رقم الشيك أو الدفتر...', 'Check or book...'])],
  sections: [{ rows: voidRows(), columns: [{ key: 'check', label: ['رقم الشيك', 'Check'], type: 'num', link: voidLink }, { key: 'book', label: ['رقم الدفتر', 'Book'], type: 'num' }, { key: 'bank', label: ['البنك', 'Bank'] }, { key: 'reason', label: ['سبب التعطيل', 'Reason'] }, { key: 'description', label: ['الوصف', 'Description'] }, { key: 'date', label: ['تاريخ الإضافة', 'Added'], type: 'date' }, { key: 'user', label: ['أضيف بواسطة', 'Added by'] }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }],
    rowActions: [{ label: ['عرض', 'View'], icon: 'eye', link: voidLink }, { label: ['تعديل', 'Edit'], icon: 'edit', link: (r) => `${voidLink(r)}/edit` }, remove(['حذف هذا السجل؟', 'Delete this record?'])] }],
});
const voidForm = (e?: Row): ReturnType<PageFactory> => ({
  title: e ? ['تعديل شيك تالف', 'Edit void check'] : ['تسجيل شيك تالف', 'Record void check'], crumbs: trail(C_BOOKS, e ? here('تعديل', 'Edit') : here('شيك تالف', 'Void check')), actions: [back('/payables/invalid-checks')],
  form: { blocks: [{ title: ['بيانات الشيك التالف', 'Void check'], fields: [
    { key: 'book', label: ['دفتر الشيكات', 'Checkbook'], type: 'select', required: true, value: e ? String(checkbooks().find((b) => b['number'] === e['book'])?.id ?? '') : '', options: [all('-- اختر الدفتر --', '-- Checkbook --'), ...checkbooks().map((b) => ({ value: String(b.id), label: String(b['number']) }))] },
    { key: 'check', label: ['رقم الشيك التالف', 'Check number'], type: 'number', required: true, value: e ? String(e['check']) : '' },
    { key: 'reason', label: ['سبب التعطيل', 'Reason'], type: 'select', required: true, value: e ? 'writing' : '', options: [all('-- اختر السبب --', '-- Reason --'), ...opts(['writing', 'خطأ في الكتابة', 'Writing error'], ['damaged', 'تلف الورقة', 'Damaged leaf'], ['signature', 'توقيع غير مطابق', 'Signature mismatch'], ['other', 'أخرى', 'Other'])] },
    { key: 'description', label: ['وصف تفصيلي', 'Details'], type: 'textarea', value: e ? (e['description'] as L)[0] : '' },
  ] }], submit: { label: ['حفظ', 'Save'], link: '/payables/invalid-checks' }, reset: true },
});
export const invalidCheckNew: PageFactory = () => voidForm();
export const invalidCheckEdit: PageFactory = (id) => voidForm(pick(voidRows(), id));
export const invalidCheckDetail: PageFactory = (id) => {
  const e = pick(voidRows(), id);
  return {
    title: [`شيك تالف رقم ${e['check']}`, `Void check ${e['check']}`], crumbs: trail(C_BOOKS, here(String(e['check']), String(e['check']))),
    actions: [{ label: ['تعديل', 'Edit'], icon: 'edit', kind: 'primary', link: `${voidLink(e)}/edit` }, { label: ['حذف', 'Delete'], icon: 'trash', kind: 'danger', confirm: ['حذف هذا السجل؟', 'Delete this record?'], link: '/payables/invalid-checks' }, back('/payables/invalid-checks')],
    info: [
      { title: ['المعلومات الأساسية', 'Basics'], items: [{ label: ['رقم الشيك', 'Check'], value: String(e['check']), type: 'num' }, { label: ['رقم الدفتر', 'Book'], value: String(e['book']), type: 'num' }, { label: ['البنك', 'Bank'], value: e['bank'] as L }, { label: ['سبب التعطيل', 'Reason'], value: e['reason'] as L }, { label: ['الوصف', 'Description'], value: e['description'] as L }] },
      { title: ['معلومات النظام', 'System'], items: [{ label: ['تاريخ الإضافة', 'Added'], value: String(e['date']), type: 'num' }, { label: ['أضيف بواسطة', 'Added by'], value: String(e['user']) }, { label: ['معلومات الحل', 'Resolution'], value: ['تم إصدار شيك بديل', 'Replacement issued'] }] },
    ],
  };
};

/* ---------- suppliers & taxes ---------- */
const supplier = (r: Row) => `/payables/suppliers/${r.id}`;
export const supplierList: PageFactory = () => ({
  title: ['قائمة الموردين', 'Suppliers'], crumbs: trail(here('الموردين', 'Suppliers')), actions: [{ label: ['مورد جديد', 'New supplier'], icon: 'plus', kind: 'primary', link: '/payables/suppliers/add' }, { label: ['أعمار الديون', 'Ageing'], icon: 'clock', link: '/payables/reports/aging' }, PRINT, EXCEL, PDF],
  filters: [searchField(['البحث', 'Search'], ['اسم المورد أو الكود...', 'Name or code...']), statusField(['الحالة', 'Status'], [['active', 'نشط', 'Active'], ['inactive', 'غير نشط', 'Inactive']]), statusField(['النوع', 'Type'], [['company', 'شركة خاصة', 'Company'], ['individual', 'فرد', 'Individual'], ['government', 'جهة حكومية', 'Government']], ['كل الأنواع', 'All types'], 'typeKey'), sortField([['name', 'الاسم', 'Name'], ['code', 'الكود', 'Code'], ['new', 'تاريخ الإضافة', 'Date added']])],
  sections: [{ rows: suppliers(), empty: ['لا توجد موردين', 'No suppliers'], columns: [{ key: 'serial', label: ['#', '#'], type: 'num' }, { key: 'code', label: ['كود المورد', 'Code'], type: 'num' }, { key: 'name', label: ['اسم المورد', 'Supplier'], link: supplier }, { key: 'type', label: ['النوع', 'Type'] }, { key: 'phone', label: ['الهاتف', 'Phone'], type: 'num' }, { key: 'email', label: ['البريد الإلكتروني', 'Email'] }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }, { key: 'created', label: ['تاريخ الإضافة', 'Added'], type: 'date' }],
    rowActions: [{ label: ['عرض', 'View'], icon: 'eye', link: supplier }, { label: ['تعديل', 'Edit'], icon: 'edit', link: (r) => `/payables/suppliers/${r.id}/edit` }, toggle, remove(['حذف هذا المورد؟', 'Delete this supplier?'])] }],
});
const supplierForm = (e?: Row): ReturnType<PageFactory> => ({
  title: e ? ['تعديل المورد', 'Edit supplier'] : ['إضافة مورد جديد', 'New supplier'], crumbs: trail(C_SUPPLIERS, e ? here('تعديل', 'Edit') : here('إضافة', 'New')), actions: [back('/payables/suppliers')],
  form: { blocks: [
    { title: ['البيانات الأساسية', 'Basics'], fields: [{ key: 'name', label: ['اسم المورد', 'Name'], type: 'text', required: true, value: e ? (e['name'] as L)[0] : '' }, { key: 'code', label: e ? ['كود المورد (لا يمكن تغييره)', 'Code (cannot change)'] : ['كود المورد (تلقائي)', 'Code (automatic)'], type: 'text', readonly: true, value: e ? String(e['code']) : '' }, { key: 'type', label: ['نوع المورد', 'Type'], type: 'select', value: e ? String(e['typeKey']) : 'company', options: opts(['employee', 'موظف', 'Employee'], ['company', 'شركة خاصة', 'Company'], ['individual', 'فرد', 'Individual'], ['government', 'جهة حكومية', 'Government'], ['foreign', 'شركة أجنبية', 'Foreign company']) }, { key: 'status', label: ['حالة المورد', 'Status'], type: 'select', value: e ? String(e['status']) : 'active', options: opts(['active', 'نشط', 'Active'], ['inactive', 'غير نشط', 'Inactive']) }] },
    { title: ['معلومات الاتصال', 'Contact'], fields: [{ key: 'phone', label: ['رقم الهاتف', 'Phone'], type: 'text', value: e ? String(e['phone']) : '' }, { key: 'mobile', label: ['رقم الجوال', 'Mobile'], type: 'text' }, { key: 'fax', label: ['الفاكس', 'Fax'], type: 'text' }, { key: 'email', label: ['البريد الإلكتروني', 'Email'], type: 'text', value: e ? String(e['email']) : '' }, { key: 'site', label: ['الموقع الإلكتروني', 'Website'], type: 'text' }, { key: 'contact', label: ['الشخص المسؤول', 'Contact person'], type: 'text' }, { key: 'position', label: ['المنصب', 'Position'], type: 'text' }, { key: 'address', label: ['العنوان', 'Address'], type: 'textarea' }] },
    { title: ['المعلومات المالية', 'Financial'], fields: [{ key: 'taxNo', label: ['الرقم الضريبي', 'Tax number'], type: 'text' }, { key: 'register', label: ['رقم السجل التجاري', 'Commercial register'], type: 'text' }, { key: 'terms', label: ['شروط الدفع (بالأيام)', 'Payment terms (days)'], type: 'number', value: '30' }, { key: 'limit', label: ['حد الائتمان (جنيه)', 'Credit limit (EGP)'], type: 'number' }, { key: 'notes', label: ['ملاحظات', 'Notes'], type: 'textarea' }] },
  ], submit: { label: ['حفظ المورد', 'Save supplier'], link: '/payables/suppliers' }, reset: true },
});
export const supplierNew: PageFactory = () => supplierForm();
export const supplierEdit: PageFactory = (id) => supplierForm(pick(suppliers(), id));
export const supplierDetail: PageFactory = (id) => {
  const e = pick(suppliers(), id);
  const key = (e['name'] as L)[1];
  const inv = invoices().filter((i) => i['supplierKey'] === key), pays = payments().filter((p) => p['supplierKey'] === key);
  return {
    title: e['name'] as L, crumbs: trail(C_SUPPLIERS, { label: e['name'] as L }),
    actions: [{ label: ['فاتورة جديدة', 'New invoice'], icon: 'plus', kind: 'primary', link: '/payables/invoices/category-select' }, { label: ['تعديل', 'Edit'], icon: 'edit', link: `/payables/suppliers/${e.id}/edit` }, { label: ['حذف نهائي', 'Delete'], icon: 'trash', kind: 'danger', confirm: ['هل أنت متأكد من حذف هذا المورد؟', 'Delete this supplier?'], link: '/payables/suppliers' }, back('/payables/suppliers')],
    stats: [{ label: ['إجمالي الفواتير', 'Invoiced'], value: n(sum(inv, 'total')), icon: 'receipt' }, { label: ['المدفوع', 'Paid'], value: n(sum(inv, 'paid')), icon: 'checkCircle', tone: 'info' }, { label: ['المتبقي', 'Due'], value: n(sum(inv, 'remaining')), icon: 'clock', tone: 'warn' }],
    info: [{ title: ['البيانات الأساسية', 'Details'], items: [{ label: ['كود المورد', 'Code'], value: String(e['code']), type: 'num' }, { label: ['النوع', 'Type'], value: e['type'] as L }, { label: ['الحالة', 'Status'], value: String(e['status']), type: 'status' }, { label: ['الهاتف', 'Phone'], value: String(e['phone']), type: 'num' }, { label: ['البريد الإلكتروني', 'Email'], value: String(e['email']) }, { label: ['تاريخ الإضافة', 'Added'], value: String(e['created']), type: 'num' }, { label: ['ملاحظات', 'Notes'], value: ['لا توجد ملاحظات', 'No notes'] }] }],
    tabs: [{ key: 'inv', label: ['الفواتير', 'Invoices'] }, { key: 'pay', label: ['المدفوعات', 'Payments'] }],
    sections: [
      { tab: 'inv', title: ['الفواتير', 'Invoices'], rows: inv, empty: ['لا توجد فواتير', 'No invoices'], columns: [{ key: 'number', label: ['رقم الفاتورة', 'Invoice'], type: 'num', link: (r) => `/payables/invoices/${r.id}` }, { key: 'date', label: ['تاريخ الفاتورة', 'Date'], type: 'date' }, { key: 'due', label: ['تاريخ الاستحقاق', 'Due'], type: 'date' }, { key: 'total', label: ['المبلغ الإجمالي', 'Total'], type: 'money', total: true }, { key: 'paid', label: ['المدفوع', 'Paid'], type: 'money', total: true }, { key: 'remaining', label: ['المتبقي', 'Due amount'], type: 'money', total: true }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }] },
      { tab: 'pay', title: ['المدفوعات', 'Payments'], rows: pays, empty: ['لا توجد مدفوعات', 'No payments'], columns: [{ key: 'number', label: ['رقم الدفعة', 'Payment'], type: 'num', link: pay }, { key: 'date', label: ['تاريخ الدفع', 'Date'], type: 'date' }, { key: 'amount', label: ['المبلغ', 'Amount'], type: 'money', total: true }, { key: 'method', label: ['طريقة الدفع', 'Method'] }] },
    ],
  };
};

export const taxList: PageFactory = () => ({
  title: ['إدارة أنواع الضرائب', 'Tax types'], crumbs: trail(here('الضرائب', 'Taxes')), actions: [{ label: ['إضافة ضريبة جديدة', 'New tax'], icon: 'plus', kind: 'primary', link: '/payables/taxes/add' }, { label: ['تقرير الضرائب', 'Tax report'], icon: 'chart', link: '/payables/reports/tax' }, PRINT],
  filters: [searchField(['بحث', 'Search'], ['اسم الضريبة أو الكود...', 'Name or code...'])],
  sections: [{ rows: taxes(), empty: ['لا توجد أنواع ضرائب', 'No tax types'], columns: [{ key: 'serial', label: ['#', '#'], type: 'num' }, { key: 'code', label: ['الكود', 'Code'], type: 'num' }, { key: 'name', label: ['اسم الضريبة', 'Tax'] }, { key: 'rate', label: ['النسبة', 'Rate'], type: 'num' }, { key: 'account', label: ['الحساب المحاسبي', 'Account'], type: 'num' }, { key: 'branch', label: ['الفرع', 'Branch'] }, { key: 'created', label: ['تاريخ الإنشاء', 'Created'], type: 'date' }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }], rowActions: [toggle, remove(['هل أنت متأكد من حذف الضريبة؟', 'Delete this tax?'], ['حذف نهائياً', 'Delete'])] }],
});
export const taxNew: PageFactory = () => ({
  title: ['إضافة ضريبة جديدة', 'New tax'], crumbs: trail({ label: ['الضرائب', 'Taxes'], link: '/payables/taxes' }, here('إضافة', 'New')), actions: [back('/payables/taxes')],
  form: { blocks: [{ fields: [{ key: 'name', label: ['اسم الضريبة', 'Name'], type: 'text', required: true }, { key: 'description', label: ['وصف الضريبة (اختياري)', 'Description (optional)'], type: 'textarea' }, { key: 'rateType', label: ['نوع النسبة', 'Rate type'], type: 'select', value: 'percent_100', options: opts(['percent_100', 'نسبة في 100', 'Per 100'], ['percent_1000', 'نسبة في 1000', 'Per 1000']) }, { key: 'value', label: ['القيمة', 'Value'], type: 'number', required: true }, { key: 'account', label: ['الحساب المحاسبي', 'Account'], type: 'select', value: '2102', options: [{ value: '2102', label: ['2102 - ضرائب مستحقة', '2102 - Taxes payable'] }] }, { key: 'branch', label: ['فرع الضريبة', 'Branch'], type: 'select', value: '', options: branchOptions() }, { key: 'active', label: ['ضريبة نشطة ومتاحة للاستخدام', 'Active'], type: 'checkbox', value: true }, { key: 'description', label: ['وصف الضريبة', 'Description'], type: 'textarea' }] }], submit: { label: ['حفظ الضريبة', 'Save tax'], link: '/payables/taxes' }, reset: true },
});
