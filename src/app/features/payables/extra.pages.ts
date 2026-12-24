/** Remaining payables screens: receipt, hold/release, ageing and tax reports, advance expense views. */
import { L } from '../../core/i18n';
import { PageFactory } from '../accounting/models/config';
import { Row } from '../accounting/models/page.models';
import { all, opts, BRANCHES } from '../../shared/mock-data/accounting';
import { DEPARTMENTS, EXPENSE_TYPES, advanceExpenses, advances, banks, checkbooks, invoices, n, payments, pick, sum, suppliers, taxes } from '../../shared/mock-data/payables';
import { EXCEL, PDF, PRINT, back, branchField, fromField, here, toField } from '../accounting/pages/common';
import { add, check, choose, col, del, edit, formPage, sel, stat, sum$, view } from '../../shared/kit';
import { C_ADVANCES, C_BANKS, C_INVOICES, C_PAYMENTS, trail } from './common';

const holdPage = (id: string | undefined, release: boolean) => {
  const e = pick(invoices(), id);
  const title: L = release ? ['رفع تعليق الفاتورة', 'Release invoice'] : ['تعليق الفاتورة', 'Hold invoice'];
  return formPage({ title, desc: [`${e['number']}`, `${e['number']}`], crumbs: trail(C_INVOICES, here(title[0], title[1])), back: `/payables/invoices/${e.id}`, submit: title,
    blocks: [[['السبب', 'Reason'], [{ key: 'reason', label: release ? ['ملاحظات رفع التعليق', 'Release notes'] : ['سبب التعليق', 'Hold reason'], type: 'textarea', required: !release }]]] });
};
export const invoiceHold: PageFactory = (id) => holdPage(id, false);
export const invoiceRelease: PageFactory = (id) => holdPage(id, true);

export const paymentReceipt: PageFactory = (id) => {
  const p = pick(payments(), id), inv = pick(invoices(), String(p['invoiceId']));
  const total = Number(inv['total']), tax = Math.round(total - total / 1.14), net = total - tax;
  return {
    title: ['استمارة الدفع', 'Payment voucher'], desc: ['الغرفة التجارية المصرية - إدارة الشؤون المالية', 'Chamber of Commerce - Finance department'], crumbs: trail(C_PAYMENTS, here(String(p['number']), String(p['number']))),
    actions: [{ label: ['طباعة', 'Print'], icon: 'print', kind: 'primary', print: true }, { label: ['PDF سريع', 'Quick PDF'], icon: 'file', print: true }, back(`/payables/payments/${p.id}`, ['العودة للدفعة', 'Back to payment'])],
    info: [{ title: ['بيانات الفاتورة', 'Invoice'], items: [
      { label: ['رقم المورد', 'Supplier no.'], value: 'SUP-0001', type: 'num' }, { label: ['اسم المورد', 'Supplier'], value: p['supplier'] as L }, { label: ['الفرع', 'Branch'], value: p['branch'] as L }, { label: ['رقم الفاتورة', 'Invoice no.'], value: String(inv['number']), type: 'num' },
      { label: ['تاريخ الإصدار', 'Issued'], value: String(inv['date']), type: 'num' }, { label: ['نوع الفاتورة', 'Type'], value: ['خدمات', 'Services'] }, { label: ['طريقة الدفع', 'Method'], value: p['method'] as L }, { label: ['تاريخ الترحيل', 'Posted on'], value: String(p['date']), type: 'num' },
      { label: ['القسم', 'Department'], value: inv['department'] as L }, { label: ['حالة الفاتورة', 'Status'], value: String(inv['status']), type: 'status' },
    ] }, { title: ['الإجماليات', 'Totals'], items: [{ label: ['إجمالي الفاتورة', 'Invoice total'], value: n(total), type: 'num' }, { label: ['إجمالي الضرائب', 'Taxes'], value: n(tax), type: 'num' }, { label: ['صافي الفاتورة', 'Net'], value: n(net), type: 'num' }] }],
    sections: [
      { title: ['بنود الفاتورة', 'Lines'], rows: [{ id: 1, note: ['خدمات حسب العقد', 'Services per contract'] as L, account: '41', sub: '4104', tax, taxAccount: '2102', recover: '—', amount: net, total }], columns: [col('note', 'وصف البند', 'Description'), col('account', 'الحساب', 'Account', 'num'), col('sub', 'حساب مستوى 3', 'Level 3', 'num'), col('tax', 'مبلغ الضريبة', 'Tax', 'money'), col('taxAccount', 'حساب الضريبة', 'Tax account', 'num'), col('recover', 'استعادة دفع', 'Recovery'), col('amount', 'مبلغ البند', 'Amount', 'money'), col('total', 'إجمالي', 'Total', 'money')] },
      { title: ['الموازنة', 'Budget'], rows: [{ id: 1, account: '4104', budget: total * 4, spent: total * 2, left: total * 2 }], columns: [col('account', 'الحساب', 'Account', 'num'), col('budget', 'مبلغ الموازنة', 'Budget', 'money'), col('spent', 'المصروف الفعلي', 'Spent', 'money'), col('left', 'المتبقي', 'Remaining', 'money')] },
      { title: ['بيانات الدفعة', 'Payment'], rows: [{ ...p, scheduled: String(p['date']), created: String(p['date']), notes: '—' }], columns: [col('number', 'رقم الدفعة', 'Payment no.', 'num'), col('scheduled', 'التاريخ المجدول', 'Scheduled', 'date'), col('transfer', 'رقم التحويل', 'Transfer', 'num'), col('user', 'أنشئ بواسطة', 'Created by'), col('created', 'تاريخ الإنشاء', 'Created', 'date'), col('notes', 'ملاحظات', 'Notes'), col('date', 'تاريخ الدفع', 'Date', 'date'), col('amount', 'المبلغ المدفوع', 'Paid', 'money'), col('bank', 'اسم البنك', 'Bank'), col('status', 'حالة الدفعة', 'Status', 'status')] },
      { title: ['المرفقات', 'Attachments'], rows: [{ id: 1, name: ['أصل الفاتورة.pdf', 'invoice.pdf'] as L, date: String(inv['date']), by: String(p['user']) }], columns: [col('name', 'اسم الملف', 'File'), col('by', 'رفع بواسطة', 'Uploaded by'), col('date', 'تاريخ الرفع', 'Uploaded', 'date')] },
      { title: ['التوقيعات والاعتمادات', 'Signatures'], rows: [['المحاسب', 'Accountant'], ['مدير الحسابات', 'Accounts manager'], ['المدير المالي', 'Finance director']].map(([ar, en], i) => ({ id: i + 1, role: [ar, en] as L, signature: '—', date: '—' })), columns: [col('role', 'الدور', 'Role'), col('signature', 'التوقيع', 'Signature'), col('date', 'التاريخ', 'Date')] },
    ],
  };
};

const bucket = (total: number, i: number) => [0, 1, 2, 3].map((k) => (k === i % 4 ? total : 0));
export const agingReport: PageFactory = () => {
  const rows: Row[] = suppliers().map((s, i) => { const total = Number(s['balance']); const [a, b, c, d] = bucket(total, i); return { id: s.id, supplier: s['name'], a, b, c, d, total }; });
  return {
    title: ['تقرير أعمار الديون', 'Ageing report'], crumbs: trail(here('أعمار الديون', 'Ageing')), actions: [PRINT, EXCEL, PDF], filters: [toField('none')],
    chart: { title: ['المستحق حسب المورد', 'Due by supplier'], series: rows.map((r) => ({ label: r['supplier'] as L, a: Number(r['total']) })) },
    sections: [{ rows, columns: [col('supplier', 'المورد', 'Supplier'), sum$('a', '0 - 30 يوم', '0 - 30 days'), sum$('b', '31 - 60 يوم', '31 - 60 days'), sum$('c', '61 - 90 يوم', '61 - 90 days'), sum$('d', 'أكثر من 90 يوم', 'Over 90 days'), sum$('total', 'الإجمالي', 'Total')] }],
  };
};
export const taxReport: PageFactory = () => {
  const rows: Row[] = taxes().map((t, i) => { const base = 420000 - i * 90000; return { id: t.id, name: t['name'], rate: t['rate'], base, tax: Math.round((base * Number(t['value'])) / 100), count: 24 - i * 5 }; });
  return {
    title: ['تقرير الضرائب', 'Tax report'], crumbs: trail(here('تقرير الضرائب', 'Tax report')), actions: [PRINT, EXCEL, PDF], filters: [fromField('none'), toField('none'), branchField()],
    stats: [stat('إجمالي الضرائب', 'Total tax', n(sum(rows, 'tax')), 'percent'), stat('الوعاء الضريبي', 'Tax base', n(sum(rows, 'base')), 'cash', 'info')],
    sections: [{ rows, columns: [col('name', 'نوع الضريبة', 'Tax'), col('rate', 'النسبة', 'Rate', 'num'), col('count', 'عدد الفواتير', 'Invoices', 'num'), sum$('base', 'الوعاء الضريبي', 'Base'), sum$('tax', 'مبلغ الضريبة', 'Tax amount')] }],
  };
};

const expense = (r: Row) => `/payables/advance-expenses/${r.id}`;
const expenseColumns = [col('advance', 'فاتورة السلف', 'Advance', 'num'), col('type', 'نوع المصروف', 'Type'), sum$('amount', 'المبلغ', 'Amount'), col('date', 'التاريخ', 'Date', 'date'), col('receipt', 'رقم الإيصال', 'Receipt', 'num', expense), col('status', 'الحالة', 'Status', 'status')];
export const expenseDashboard: PageFactory = () => {
  const open = advances().filter((a) => a['status'] !== 'closed');
  return {
    title: ['إدارة مصروفات السلف', 'Advance expense dashboard'], crumbs: trail(C_ADVANCES, here('لوحة المصروفات', 'Dashboard')), actions: [add('إضافة مصروف', 'Add expense', '/payables/advance-expenses/add'), { label: ['كل المصروفات', 'All expenses'], icon: 'list', link: '/payables/advance-expenses' }],
    stats: [stat('إجمالي المصروفات', 'Expenses', n(sum(advanceExpenses(), 'amount')), 'cash'), stat('عدد المصروفات', 'Count', advanceExpenses().length, 'receipt', 'info'), stat('سلف مفتوحة', 'Open advances', open.length, 'wallet', 'warn')],
    chart: { title: ['إحصائيات حسب نوع المصروف', 'By expense type'], series: EXPENSE_TYPES.map((t) => ({ label: t, a: sum(advanceExpenses().filter((e) => e['typeKey'] === t[1]), 'amount') })) },
    sections: [
      { title: ['أحدث المصروفات', 'Latest expenses'], rows: advanceExpenses().slice(0, 6), columns: expenseColumns, rowActions: [view(expense)] },
      { title: ['فواتير السلف المفتوحة', 'Open advances'], rows: open, columns: [col('number', 'الرقم', 'Number', 'num'), col('supplier', 'المورد', 'Supplier'), sum$('total', 'المبلغ', 'Amount'), sum$('remaining', 'المبلغ المتبقي', 'Remaining'), col('progress', 'تقدم استخدام السلفة', 'Used', 'progress')], rowActions: [view((r) => `/payables/advances/${r.id}/expenses`)] },
    ],
  };
};
export const advanceInvoiceExpenses: PageFactory = (id) => {
  const a = pick(advances(), id), rows = advanceExpenses().filter((e) => e['advanceId'] === a.id);
  return {
    title: ['مصروفات فاتورة السلف', 'Expenses of this advance'], desc: [String(a['number']), String(a['number'])], crumbs: trail(C_ADVANCES, here(String(a['number']), String(a['number']))), actions: [add('إضافة مصروف', 'Add expense', '/payables/advance-expenses/add'), PRINT, back('/payables/advance-expenses/dashboard', ['العودة', 'Back'])],
    stats: [stat('إجمالي المصروفات', 'Expenses', n(sum(rows, 'amount')), 'cash'), stat('عدد المصروفات', 'Count', rows.length, 'receipt', 'info'), stat('المبلغ المتبقي', 'Remaining', n(Number(a['remaining'])), 'wallet', 'warn'), stat('تقدم استخدام السلفة', 'Used', `${a['progress']}%`, 'percent', 'violet')],
    sections: [{ title: ['قائمة المصروفات', 'Expenses'], empty: ['لا توجد مصروفات', 'No expenses'], rows, columns: expenseColumns.slice(1), rowActions: [view(expense), del()] }],
  };
};

export const offsetSettings: PageFactory = () => formPage({
  title: ['إعدادات فاتورة الاستعاضة', 'Replenishment invoice settings'], crumbs: trail(C_ADVANCES, here('إعدادات الاستعاضة', 'Settings')), back: '/payables/offset-invoices',
  blocks: [[['الضريبة الافتراضية', 'Default tax'], [sel('tax', 'نوع الضريبة الافتراضية', 'Default tax type', choose(taxes().map((t) => t['name'] as L), ['-- بدون --', '-- None --'])), check('active', 'تفعيل الإعدادات', 'Enabled')]]],
});

export const bankCheckbooks: PageFactory = (id) => {
  const bank = pick(banks(), id);
  return {
    title: ['دفاتر شيكات', 'Bank checkbooks'], desc: bank['name'] as L, crumbs: trail(C_BANKS, { label: bank['name'] as L, link: `/payables/banks/${bank.id}` }, here('الدفاتر', 'Checkbooks')), actions: [add('إضافة دفتر شيكات جديد', 'New checkbook', '/payables/checkbooks/add'), back(`/payables/banks/${bank.id}`, ['العودة للبنك', 'Back to bank'])],
    sections: [{ empty: ['لا توجد دفاتر شيكات', 'No checkbooks'], rows: checkbooks().filter((b) => b['bankId'] === bank.id), columns: [col('number', 'رقم الدفتر', 'Book', 'num'), col('first', 'أول شيك', 'First', 'num'), col('last', 'آخر شيك', 'Last', 'num'), col('branch', 'الفرع', 'Branch'), col('status', 'نشط', 'Active', 'status')], rowActions: [edit((r) => `/payables/checkbooks/${r.id}/edit`)] }],
  };
};

export const paymentProcess: PageFactory = (id) => {
  const p = pick(payments(), id);
  return {
    ...formPage({ title: ['معالجة الدفعة', 'Process payment'], desc: [String(p['number']), String(p['number'])], crumbs: trail(C_PAYMENTS, here('معالجة', 'Process')), back: `/payables/payments/${p.id}`, submit: ['تأكيد', 'Confirm'],
      blocks: [[['إجراءات المعالجة', 'Processing'], [sel('action', 'الإجراء المطلوب', 'Action', opts(['process', 'تنفيذ الدفعة', 'Execute'], ['cancel', 'إلغاء الدفعة', 'Cancel payment'])), { key: 'date', label: ['تاريخ التنفيذ الفعلي', 'Execution date'], type: 'date', value: '2026-12-25' }, { key: 'notes', label: ['ملاحظات', 'Notes'], type: 'textarea' }]]] }),
    notices: [{ kind: 'warn', title: ['تنبيهات مهمة', 'Warnings'], lines: [['تنفيذ الدفعة لا يمكن التراجع عنه', 'Executing a payment cannot be undone']] }],
    info: [{ title: ['معلومات الدفعة', 'Payment'], items: [{ label: ['المورد', 'Supplier'], value: p['supplier'] as L }, { label: ['المبلغ', 'Amount'], value: n(Number(p['amount'])), type: 'num' }, { label: ['حالة الدفعة', 'Status'], value: String(p['status']), type: 'status' }] }],
    sections: [{ title: ['سجل العمليات', 'History'], rows: [{ id: 1, at: String(p['date']), user: String(p['user']), event: ['إنشاء الدفعة', 'Payment created'] as L }], columns: [col('at', 'التاريخ', 'Date', 'date'), col('user', 'المستخدم', 'User'), col('event', 'العملية', 'Event')] }],
  };
};
export const reportsDashboard: PageFactory = () => ({
  title: ['تقارير المدفوعات', 'Payment reports'], crumbs: trail(here('التقارير', 'Reports')), actions: [],
  sections: [{ rows: [['أعمار الديون', 'Ageing', '/payables/reports/aging'], ['تقرير الضرائب', 'Tax report', '/payables/reports/tax'], ['حالة السلف', 'Advance status', '/payables/reports/advance-status'], ['أرصدة السلف', 'Advance balances', '/payables/reports/advance-balance'], ['حركة السلف', 'Advance movement', '/payables/reports/advance-movement'], ['فواتير الاستعاضة', 'Replenishment invoices', '/payables/reports/offset-invoice'], ['استقطاعات الموردين', 'Supplier deductions', '/accounting/reports/supplier-deductions']].map(([ar, en, to], i) => ({ id: i + 1, name: [ar, en] as L, to })), columns: [col('name', 'التقرير', 'Report', undefined, (r) => String(r['to']))], rowActions: [view((r) => String(r['to']))] }],
});
