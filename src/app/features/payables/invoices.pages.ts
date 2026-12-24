import { L } from '../../core/i18n';
import { RowAction, Row, Field } from '../accounting/models/page.models';
import { PageFactory } from '../accounting/models/config';
import { DashboardConfig } from '../../shared/components/dashboard-page';
import { DocFactory } from '../../shared/components/doc-form';
import { HubConfig } from '../accounting/components/hub-page';
import { BRANCHES, MONTHS, all, branchOptions, opts } from '../../shared/mock-data/accounting';
import { DEPARTMENTS, USERS, categories, count, invoices, n, payments, pick, sum, supplierOptions, suppliers } from '../../shared/mock-data/payables';
import { PRINT, REFRESH, back, fromField, here, searchField, statusField, toField } from '../accounting/pages/common';
import { C_INVOICES, remove, toggle, trail } from './common';
import { accountColumns, invoiceTotals, taxColumns } from './lines';

const view = (r: Row) => `/payables/invoices/${r.id}`;
const invoiceStatuses: [string, string, string][] = [['draft_doc', 'مسودة', 'Draft'], ['pending_review', 'في انتظار المراجعة', 'Pending review'], ['approved', 'معتمدة', 'Approved'], ['payment_ready', 'جاهزة للدفع', 'Ready to pay'], ['paid', 'مدفوعة', 'Paid'], ['partially_paid', 'مدفوعة جزئياً', 'Partly paid'], ['hold', 'معلقة', 'On hold']];
const columns = [
  { key: 'number', label: ['رقم الفاتورة', 'Invoice no.'] as L, type: 'num' as const, link: view }, { key: 'supplier', label: ['المورد', 'Supplier'] as L }, { key: 'date', label: ['التاريخ', 'Date'] as L, type: 'date' as const },
];

export const dashboard = (): DashboardConfig => {
  const rows = invoices(), pays = payments();
  return {
    title: ['لوحة تحكم المدفوعات', 'Payments dashboard'], desc: ['متابعة الفواتير والدفعات والموردين', 'Invoices, payments and suppliers at a glance'],
    crumbs: trail(here('لوحة التحكم', 'Dashboard')),
    actions: [{ label: ['فاتورة جديدة', 'New invoice'], icon: 'plus', kind: 'primary', link: '/payables/invoices/category-select' }, { label: ['دفعة جديدة', 'New payment'], icon: 'card', link: '/payables/payments/add' }, REFRESH],
    stats: [
      { label: ['إجمالي الفواتير', 'Invoices'], value: rows.length, icon: 'receipt', hint: [`${n(sum(rows, 'total'))} جنيه`, `${n(sum(rows, 'total'))} EGP`] },
      { label: ['المدفوع', 'Paid'], value: n(sum(rows, 'paid')), icon: 'checkCircle', tone: 'info', hint: ['جنيه مصري', 'EGP'] },
      { label: ['المتبقي', 'Outstanding'], value: n(sum(rows, 'remaining')), icon: 'clock', tone: 'warn', hint: ['جنيه مصري', 'EGP'] },
      { label: ['في انتظار المراجعة', 'Pending review'], value: count(rows, 'status', 'pending_review'), icon: 'eye', tone: 'violet' },
      { label: ['عدد الدفعات', 'Payments'], value: pays.length, icon: 'card' },
      { label: ['الموردين', 'Suppliers'], value: suppliers().length, icon: 'users', tone: 'info' },
    ],
    trend: { title: ['المدفوعات خلال آخر 6 شهور', 'Payments, last 6 months'], labels: [6, 7, 8, 9, 10, 11].map((m) => MONTHS[m]), series: [{ name: ['الفواتير', 'Invoiced'], values: [310000, 355000, 298000, 402000, 368000, 441000] }, { name: ['المدفوع', 'Paid'], values: [260000, 301000, 280000, 330000, 345000, 372000] }] },
    columns: { title: ['الفواتير حسب القسم', 'Invoices by department'], labels: DEPARTMENTS, series: [{ name: ['المبلغ', 'Amount'], values: DEPARTMENTS.map((d) => sum(rows.filter((r) => r['departmentKey'] === d[1]), 'total')) }] },
    donut: { title: ['إحصائيات فئات الفواتير', 'Invoice categories'], total: ['فاتورة', 'Invoices'], items: categories().map((c) => ({ label: c['name'] as L, value: Number(c['invoices']) })) },
    quick: [
      { label: ['فاتورة جديدة', 'New invoice'], icon: 'plusCircle', link: '/payables/invoices/category-select' }, { label: ['قائمة المدفوعات', 'Payments'], icon: 'card', link: '/payables/payments' },
      { label: ['الموردين', 'Suppliers'], icon: 'users', link: '/payables/suppliers' }, { label: ['المدفوعات البنكية', 'Bank payments'], icon: 'bank', link: '/payables/payment-bank-management' },
      { label: ['السلف', 'Advances'], icon: 'coins', link: '/payables/advances' }, { label: ['بورتال الضرائب', 'Tax portal'], icon: 'cloud', link: '/payables/eta/sync' },
    ],
    table: { title: ['آخر الفواتير', 'Latest invoices'], link: '/payables/invoices', columns: [...columns, { key: 'total', label: ['المبلغ', 'Amount'], type: 'money' }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }], rows: rows.slice(0, 6) },
  };
};

const invoiceActions: RowAction[] = [
  { label: ['عرض', 'View'], icon: 'eye', link: view },
  { label: ['تعديل', 'Edit'], icon: 'edit', link: (r) => `/payables/invoices/${r.id}/edit`, visible: (r) => r['status'] !== 'paid' },
  { label: ['إرسال للمراجعة', 'Submit for review'], icon: 'upload', visible: (r) => r['status'] === 'draft_doc', apply: (r) => ({ ...r, status: 'pending_review' }) },
  { label: ['مراجعة', 'Review'], icon: 'listCheck', link: (r) => `/payables/invoices/${r.id}/review`, visible: (r) => r['status'] === 'pending_review' },
  { label: ['دفع الفاتورة', 'Pay invoice'], icon: 'card', link: () => '/payables/payments/add', visible: (r) => ['approved', 'payment_ready', 'partially_paid'].includes(String(r['status'])) },
  { label: ['تعليق', 'Hold'], icon: 'lock', link: (r) => `/payables/invoices/${r.id}/hold`, visible: (r) => !['hold', 'paid'].includes(String(r['status'])) },
  { label: ['رفع التعليق', 'Release'], icon: 'check', link: (r) => `/payables/invoices/${r.id}/release`, visible: (r) => r['status'] === 'hold' },
  { ...remove(['حذف هذه الفاتورة؟', 'Delete this invoice?']), visible: (r) => r['status'] === 'draft_doc' },
];

export const invoiceList: PageFactory = () => ({
  title: ['قائمة الفواتير', 'Invoices'], desc: ['جميع فواتير الموردين وحالة سدادها', 'All supplier invoices and their payment state'],
  crumbs: trail(here('قائمة الفواتير', 'Invoices')),
  actions: [{ label: ['إضافة فاتورة جديدة', 'New invoice'], icon: 'plus', kind: 'primary', link: '/payables/invoices/category-select' }, { label: ['تحديث تلقائي', 'Auto refresh'], icon: 'clock', toast: ['تم تبديل التحديث التلقائي (محلياً)', 'Auto refresh toggled (local)'] }, REFRESH],
  filters: [
    searchField(['البحث', 'Search'], ['رقم الفاتورة، المورد...', 'Invoice number, supplier...']),
    statusField(['الحالة', 'Status'], invoiceStatuses),
    statusField(['القسم', 'Department'], DEPARTMENTS.map((d) => [d[1], d[0], d[1]] as [string, string, string]), ['كل الأقسام', 'All departments'], 'departmentKey'),
    statusField(['حالة الدفع', 'Payment state'], [['paid', 'مدفوعة', 'Paid'], ['partially_paid', 'مدفوعة جزئياً', 'Partly paid'], ['unpaid', 'غير مدفوعة', 'Unpaid']], ['الكل', 'All'], 'payState'),
    statusField(['مصدر الفاتورة', 'Source'], [['manual', 'يدوي', 'Manual'], ['eta', 'بورتال ETA', 'ETA portal']], ['كل المصادر', 'All sources'], 'sourceKey'),
    statusField(['أنشئ بواسطة', 'Created by'], USERS.map((u) => [u, u, u] as [string, string, string]), ['كل المستخدمين', 'All users'], 'user'),
  ],
  sections: [{ title: ['الفواتير', 'Invoices'], rows: invoices(), rowActions: invoiceActions, empty: ['لا توجد فواتير', 'No invoices'], columns: [
    ...columns, { key: 'department', label: ['القسم', 'Department'] }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }, { key: 'payState', label: ['حالة الدفع', 'Payment'], type: 'status' },
    { key: 'total', label: ['المبلغ الإجمالي', 'Total'], type: 'money', total: true }, { key: 'paid', label: ['المدفوع', 'Paid'], type: 'money', total: true }, { key: 'remaining', label: ['المتبقي', 'Due'], type: 'money', total: true }, { key: 'user', label: ['أنشئ بواسطة', 'Created by'] },
  ] }],
});

const lineRows = (total: number): Row[] => {
  const base = Math.round(total / 1.14);
  const extra = 0;
  return [{ id: 1, serial: 1, l2: '41 - مصروفات التشغيل', l3: '4103 - الصيانة', note: ['أعمال صيانة دورية', 'Periodic maintenance'], amount: base, extra, branch: BRANCHES[0], tax: ['ضريبة القيمة المضافة', 'VAT 14%'], taxValue: total - base, total, form: '—' }];
};

export const invoiceDetail: PageFactory = (id) => {
  const e = pick(invoices(), id);
  const due = Number(e['remaining']);
  return {
    title: [`فاتورة رقم ${e['number']}`, `Invoice ${e['number']}`], crumbs: trail(C_INVOICES, here(String(e['number']), String(e['number']))),
    actions: [
      ...(due ? [{ label: ['دفع الفاتورة', 'Pay'] as L, icon: 'card' as const, kind: 'primary' as const, link: '/payables/payments/add' }] : []),
      ...(e['status'] === 'pending_review' ? [{ label: ['اعتماد الفاتورة', 'Approve'] as L, icon: 'check' as const, confirm: ['اعتماد هذه الفاتورة؟', 'Approve this invoice?'] as L }] : []),
      { label: ['تعديل', 'Edit'], icon: 'edit', link: `/payables/invoices/${e.id}/edit` }, PRINT,
      { label: ['رابط ETA', 'ETA link'], icon: 'link', toast: ['رابط البورتال غير متاح في النسخة التجريبية', 'The portal link is not available in this mock'] },
      { label: ['حذف الفاتورة', 'Delete'], icon: 'trash', kind: 'danger', confirm: ['حذف هذه الفاتورة؟', 'Delete this invoice?'], link: '/payables/invoices' },
      back('/payables/invoices'),
    ],
    stats: [
      { label: ['المبلغ الإجمالي', 'Total'], value: n(Number(e['total'])), icon: 'receipt' }, { label: ['المبلغ المدفوع', 'Paid'], value: n(Number(e['paid'])), icon: 'checkCircle', tone: 'info' }, { label: ['المبلغ المتبقي', 'Due'], value: n(due), icon: 'clock', tone: 'warn' },
    ],
    info: [{ title: ['بيانات الفاتورة', 'Invoice details'], items: [
      { label: ['رقم الفاتورة', 'Number'], value: String(e['number']), type: 'num' }, { label: ['تاريخ الفاتورة', 'Date'], value: String(e['date']), type: 'num' }, { label: ['تاريخ الاستحقاق', 'Due date'], value: String(e['due']), type: 'num' }, { label: ['تاريخ الترحيل', 'GL date'], value: String(e['date']), type: 'num' },
      { label: ['الفرع', 'Branch'], value: BRANCHES[0] }, { label: ['المورد', 'Supplier'], value: e['supplier'] as L }, { label: ['حالة الفاتورة', 'Status'], value: String(e['status']), type: 'status' }, { label: ['نوع الفاتورة', 'Type'], value: ['فاتورة عادية', 'Regular'] },
      { label: ['القسم', 'Department'], value: e['department'] as L }, { label: ['طريقة الدفع', 'Method'], value: ['شيك', 'Check'] }, { label: ['الوصف', 'Description'], value: ['أعمال صيانة دورية', 'Periodic maintenance'] },
      { label: ['أنشئ بواسطة', 'Created by'], value: String(e['user']) }, { label: ['اعتمد بواسطة', 'Approved by'], value: 'admin' },
      { label: ['تاريخ الإنشاء', 'Created at'], value: String(e['date']), type: 'num' }, { label: ['تاريخ الاعتماد', 'Approved at'], value: String(e['date']), type: 'num' }, { label: ['آخر تحديث', 'Last update'], value: String(e['date']), type: 'num' }, { label: ['المجموع الفرعي', 'Subtotal'], value: n(Math.round(Number(e['total']) / 1.14)), type: 'num' },
    ] }],
    sections: [
      { title: ['بنود الفاتورة', 'Invoice lines'], rows: lineRows(Number(e['total'])), columns: [{ key: 'serial', label: ['#', '#'], type: 'num' }, { key: 'l2', label: ['الحساب (مستوى 2)', 'Level 2'] }, { key: 'l3', label: ['حساب مستوى 3', 'Level 3'] }, { key: 'note', label: ['الشرح/الوصف', 'Description'] }, { key: 'amount', label: ['مبلغ البند', 'Amount'], type: 'money', total: true }, { key: 'extra', label: ['قيمة إضافية', 'Added value'], type: 'money' }, { key: 'branch', label: ['الفرع', 'Branch'] }, { key: 'tax', label: ['نوع الضريبة', 'Tax'] }, { key: 'taxValue', label: ['مبلغ الضريبة', 'Tax amount'], type: 'money', total: true }, { key: 'total', label: ['الإجمالي', 'Total'], type: 'money', total: true }] },
      { title: ['الدفعات', 'Payments'], empty: ['لا توجد دفعات', 'No payments'], rows: payments().filter((p) => p['invoiceId'] === e.id && Number(e['paid'])), columns: [{ key: 'number', label: ['رقم الدفعة', 'Payment'], type: 'num', link: (r) => `/payables/payments/${r.id}` }, { key: 'date', label: ['تاريخ الدفع', 'Date'], type: 'date' }, { key: 'amount', label: ['المبلغ', 'Amount'], type: 'money' }, { key: 'method', label: ['طريقة الدفع', 'Method'] }, { key: 'bank', label: ['البنك', 'Bank'] }, { key: 'notes', label: ['ملاحظات', 'Notes'] }, { key: 'ref', label: ['رقم الشيك', 'Check no.'], type: 'num' }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }] },
      { title: ['المرفقات', 'Attachments'], rows: [{ id: 1, name: ['أصل الفاتورة.pdf', 'invoice.pdf'], size: '186 KB', user: String(e['user']), uploaded: String(e['date']) }], columns: [{ key: 'name', label: ['اسم الملف', 'File'] }, { key: 'size', label: ['الحجم', 'Size'], type: 'num' }, { key: 'user', label: ['رفع بواسطة', 'Uploaded by'] }, { key: 'uploaded', label: ['تاريخ الرفع', 'Uploaded'], type: 'date' }], rowActions: [{ label: ['عرض المرفق', 'Open'], icon: 'eye' }, { label: ['تحميل', 'Download'], icon: 'download' }, remove(['حذف المرفق؟', 'Delete the file?'])] },
    ],
  };
};

export const invoiceReview: PageFactory = (id) => {
  const base = invoiceDetail(id);
  const e = pick(invoices(), id);
  return {
    title: ['مراجعة الفاتورة', 'Review invoice'], crumbs: trail(C_INVOICES, here('مراجعة', 'Review')),
    actions: [{ label: ['اعتماد الفاتورة', 'Approve invoice'], icon: 'check', kind: 'primary', confirm: ['اعتماد هذه الفاتورة؟', 'Approve this invoice?'], link: view(e) }, { label: ['العودة للتفاصيل', 'Back to details'], link: view(e) }, back('/payables/invoices')],
    info: base.info, sections: [base.sections![0]],
  };
};

export const categorySelect = (): HubConfig => ({
  title: ['فاتورة جديدة', 'New invoice'], desc: ['اختر فئة الفاتورة للمتابعة', 'Choose an invoice category to continue'],
  crumbs: trail(C_INVOICES, here('اختيار الفئة', 'Category')), actions: [{ label: ['إدارة الفئات', 'Manage categories'], icon: 'layers', link: '/payables/invoice-categories' }, back('/payables')],
  cards: categories().filter((c) => c['status'] === 'active').map((c) => ({ title: c['name'] as L, desc: c['description'] as L, icon: 'layers' as const, links: [{ label: ['اختيار', 'Choose'] as L, link: '/payables/invoices/add' }] })),
});

const headerFields = (e?: Row): Field[] => [
  { key: 'supplierNumber', label: ['رقم فاتورة المورد', 'Supplier invoice no.'], type: 'text', required: true, value: e ? String(e['number']) : '' },
  { key: 'date', label: ['تاريخ إصدار الفاتورة', 'Invoice date'], type: 'date', required: true, value: e ? String(e['date']) : '2026-12-24' },
  { key: 'supplier', label: ['المورد', 'Supplier'], type: 'select', required: true, value: e ? String(e['supplierKey']) : '', options: [all('-- اختر المورد --', '-- Supplier --'), ...supplierOptions] },
  { key: 'branch', label: ['الفرع', 'Branch'], type: 'select', required: true, value: e ? BRANCHES[0][1] : '', options: branchOptions(all('-- اختر الفرع --', '-- Branch --')) },
  { key: 'po', label: ['رقم أمر الشراء (اختياري)', 'Purchase order (optional)'], type: 'text' },
  { key: 'kind', label: ['نوع الفاتورة', 'Invoice type'], type: 'select', value: 'regular', options: opts(['regular', 'فاتورة عادية', 'Regular'], ['advance_payment', 'دفعات مقدمة', 'Advance payment'], ['offset_invoice', 'استعاضة فاتورة', 'Offset']) },
  { key: 'method', label: ['طريقة الدفع', 'Payment method'], type: 'select', value: 'check', options: opts(['check', 'شيك', 'Check'], ['transfer', 'تحويل بنكي', 'Bank transfer']) },
  { key: 'glDate', label: ['تاريخ الترحيل إلى دفتر الأستاذ', 'GL posting date'], type: 'date', value: '2026-12-24' },
  { key: 'declared', label: ['إجمالي مبلغ الفاتورة', 'Invoice total'], type: 'number', value: e ? String(e['total']) : '', hint: ['للمطابقة مع إجمالي البنود', 'Checked against the lines'] },
  { key: 'description', label: ['وصف نصي لمحتوى الفاتورة', 'Description'], type: 'textarea', value: e ? 'أعمال صيانة دورية' : '' },
];

const invoiceDoc = (e?: Row): ReturnType<DocFactory> => ({
  title: e ? [`تعديل الفاتورة ${e['number']}`, `Edit invoice ${e['number']}`] : ['إضافة فاتورة جديدة', 'New invoice'],
  desc: ['البيانات الرئيسية ثم تفاصيل البنود والمرفقات', 'Header, then lines and attachments'],
  crumbs: trail(C_INVOICES, e ? here('تعديل', 'Edit') : here('فاتورة جديدة', 'New')), actions: [back('/payables/invoices')],
  header: headerFields(e), linesTitle: ['بنود الفاتورة', 'Invoice lines'],
  columns: [...accountColumns, { key: 'extra', label: ['قيمة إضافية', 'Added value'], type: 'number' }, ...taxColumns, { key: 'form', label: ['استمارة دفع', 'Payment form'], type: 'text' }],
  lines: e ? [{ id: 1, account: '41', sub: '4103', note: 'أعمال صيانة دورية', amount: Math.round(Number(e['total']) / 1.14), extra: null, branch: BRANCHES[0][1], tax: 'VAT14' }] : [],
  totals: invoiceTotals, attachments: true, submit: { label: e ? ['حفظ التعديلات', 'Save changes'] : ['حفظ الفاتورة', 'Save invoice'], link: '/payables/invoices' }, draft: ['حفظ كمسودة', 'Save draft'],
});
export const invoiceNew: DocFactory = () => invoiceDoc();
export const invoiceEdit: DocFactory = (id) => invoiceDoc(pick(invoices(), id));

export const categoryList: PageFactory = () => ({
  title: ['فئات الفواتير', 'Invoice categories'], crumbs: trail(here('فئات الفواتير', 'Categories')),
  actions: [{ label: ['إضافة فئة جديدة', 'New category'], icon: 'plus', kind: 'primary', link: '/payables/invoice-categories/add' }],
  sections: [{ rows: categories(), columns: [{ key: 'name', label: ['اسم الفئة', 'Category'] }, { key: 'description', label: ['الوصف', 'Description'] }, { key: 'invoices', label: ['عدد الفواتير', 'Invoices'], type: 'num' }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }],
    rowActions: [{ label: ['تعديل', 'Edit'], icon: 'edit', link: (r) => `/payables/invoice-categories/${r.id}/edit` }, toggle, remove(['حذف هذه الفئة؟', 'Delete this category?'])] }],
});
const categoryForm = (e?: Row): ReturnType<PageFactory> => ({
  title: e ? ['تعديل الفئة', 'Edit category'] : ['إضافة فئة جديدة', 'New category'], crumbs: trail({ label: ['فئات الفواتير', 'Categories'], link: '/payables/invoice-categories' }, e ? here('تعديل', 'Edit') : here('إضافة', 'New')), actions: [back('/payables/invoice-categories')],
  form: { blocks: [
    { title: ['المعلومات الأساسية', 'Basics'], fields: [{ key: 'name', label: ['اسم الفئة', 'Name'], type: 'text', required: true, value: e ? (e['name'] as L)[0] : '' }, { key: 'active', label: ['فئة نشطة', 'Active'], type: 'checkbox', value: e ? e['status'] === 'active' : true }, { key: 'description', label: ['وصف الفئة', 'Description'], type: 'textarea', value: e ? (e['description'] as L)[0] : '' }] },
    { title: ['إعدادات المظهر', 'Appearance'], fields: [{ key: 'icon', label: ['أيقونة الفئة', 'Icon'], type: 'select', value: 'layers', options: opts(['layers', 'طبقات', 'Layers'], ['receipt', 'إيصال', 'Receipt'], ['building', 'مبنى', 'Building']) }, { key: 'color', label: ['لون الفئة', 'Colour'], type: 'select', value: 'blue', options: opts(['blue', 'أزرق', 'Blue'], ['teal', 'تركواز', 'Teal'], ['orange', 'برتقالي', 'Orange']) }] },
  ], submit: { label: ['حفظ الفئة', 'Save category'], link: '/payables/invoice-categories' }, reset: true },
});
export const categoryNew: PageFactory = () => categoryForm();
export const categoryEdit: PageFactory = (id) => categoryForm(pick(categories(), id));

export const etaSync: PageFactory = () => ({
  title: ['تزامن بورتال الضرائب (ETA)', 'Tax portal sync (ETA)'], desc: ['استيراد الفواتير الإلكترونية من مصلحة الضرائب', 'Import e-invoices from the tax authority'], crumbs: trail(here('بورتال الضرائب', 'Tax portal')),
  actions: [{ label: ['مزامنة', 'Sync now'], icon: 'refresh', kind: 'primary', toast: ['تمت محاكاة المزامنة: لا توجد فواتير جديدة', 'Simulated sync: no new invoices'] }, { label: ['الإعدادات', 'Settings'], icon: 'settings', link: '/payables/eta/settings' }, { label: ['اختبار الاتصال', 'Test connection'], icon: 'link', toast: ['اختبار محلي فقط، لا يوجد اتصال', 'Local mock only, no connection'] }],
  stats: [{ label: ['فواتير مستوردة', 'Imported'], value: 37, icon: 'cloud' }, { label: ['ناجحة', 'Succeeded'], value: 34, icon: 'checkCircle', tone: 'info' }, { label: ['فشلت', 'Failed'], value: 2, icon: 'alert', tone: 'danger' }, { label: ['تم التخطي', 'Skipped'], value: 1, icon: 'ban', tone: 'warn' }],
  filters: [searchField(['بحث', 'Search'], ['رقم الفاتورة الخارجي...', 'External number...']), statusField(['الحالة', 'Status'], [['success', 'نجحت', 'Succeeded'], ['failed', 'فشلت', 'Failed'], ['skipped', 'تم التخطي', 'Skipped']]), fromField(), toField()],
  sections: [{ title: ['سجلات المزامنة', 'Sync log'], rows: Array.from({ length: 10 }, (_, i) => {
    const before = 5200 + i * 830, inv = invoices()[i];
    const status = i === 3 ? 'failed' : i === 7 ? 'skipped' : 'success';
    return { id: 120 - i, external: `ETA-${77310 - i}`, imported: status === 'success' ? String(inv['number']) : '—', before, tax: Math.round(before * 0.14), total: Math.round(before * 1.14), status, date: String(inv['date']), error: status === 'failed' ? (['تعذر مطابقة المورد', 'Supplier not matched'] as L) : '—' } as Row;
  }), columns: [{ key: 'external', label: ['رقم الفاتورة الخارجي', 'External no.'], type: 'num' }, { key: 'imported', label: ['الفاتورة المستوردة', 'Imported as'], type: 'num' }, { key: 'before', label: ['قبل الضريبة', 'Net'], type: 'money' }, { key: 'tax', label: ['الضريبة', 'Tax'], type: 'money' }, { key: 'total', label: ['الإجمالي', 'Total'], type: 'money' }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }, { key: 'date', label: ['تاريخ المزامنة', 'Synced'], type: 'date' }, { key: 'error', label: ['رسالة الخطأ', 'Error'] }],
    rowActions: [{ label: ['إعادة المزامنة', 'Retry'], icon: 'refresh', visible: (r) => r['status'] === 'failed', apply: (r) => ({ ...r, status: 'success', error: '—' }) }, { label: ['PDF', 'PDF'], icon: 'file' }, { label: ['رابط البورتال', 'Portal link'], icon: 'link' }] }],
});
export const etaSettings: PageFactory = () => ({
  title: ['إعدادات تكامل بورتال ETA', 'ETA integration settings'], crumbs: trail({ label: ['بورتال الضرائب', 'Tax portal'], link: '/payables/eta/sync' }, here('الإعدادات', 'Settings')), actions: [back('/payables/eta/sync', ['العودة للمزامنة', 'Back to sync'])],
  notices: [{ kind: 'warn', lines: [['نموذج واجهة فقط: لا تُدخل بيانات اعتماد حقيقية', 'UI mock only: do not enter real credentials']] }],
  form: { blocks: [
    { title: ['بيانات الاتصال', 'Connection'], fields: [
      { key: 'name', label: ['اسم الإعداد', 'Name'], type: 'text', required: true }, { key: 'description', label: ['الوصف', 'Description'], type: 'textarea' },
      { key: 'portal', label: ['رابط البورتال', 'Portal URL'], type: 'text', required: true }, { key: 'api', label: ['رابط API', 'API base URL'], type: 'text', required: true },
      { key: 'username', label: ['اسم المستخدم', 'Username'], type: 'text' }, { key: 'password', label: ['كلمة المرور', 'Password'], type: 'password' },
      { key: 'clientId', label: ['معرّف العميل (Client ID)', 'Client ID'], type: 'text' }, { key: 'clientSecret', label: ['سر العميل (Client Secret)', 'Client secret'], type: 'password' }, { key: 'token', label: ['رمز API', 'API token'], type: 'password' },
    ] },
    { title: ['الإعدادات الافتراضية', 'Defaults'], fields: [
      { key: 'branch', label: ['الفرع الافتراضي', 'Default branch'], type: 'select', options: branchOptions(all('-- اختر --', '-- Choose --')) },
      { key: 'account', label: ['الحساب الافتراضي', 'Default account'], type: 'select', options: opts(['41', '41 - مصروفات التشغيل', '41 - Operating expenses']) },
      { key: 'department', label: ['القسم الافتراضي', 'Default department'], type: 'select', options: DEPARTMENTS.map((d) => ({ value: d[1], label: d })) },
      { key: 'status', label: ['حالة الفاتورة الافتراضية', 'Default invoice status'], type: 'select', options: opts(['draft_doc', 'مسودة', 'Draft'], ['pending_review', 'في انتظار المراجعة', 'Pending review']) },
    ] },
    { title: ['المزامنة', 'Sync'], fields: [
      { key: 'createSuppliers', label: ['إنشاء الموردين تلقائياً', 'Create suppliers automatically'], type: 'checkbox', value: true }, { key: 'sync', label: ['تفعيل المزامنة', 'Sync enabled'], type: 'checkbox', value: true },
      { key: 'interval', label: ['فترة المزامنة (بالدقائق)', 'Interval (minutes)'], type: 'number', value: '60' }, { key: 'active', label: ['الإعداد نشط', 'Active'], type: 'checkbox', value: true },
    ] },
  ], submit: { label: ['حفظ الإعدادات', 'Save settings'], link: '/payables/eta/sync' }, reset: true },
});
