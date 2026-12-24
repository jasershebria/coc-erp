import { L } from '../../core/i18n';
import { PageFactory } from '../accounting/models/config';
import { Row } from '../accounting/models/page.models';
import { DashboardConfig } from '../../shared/components/dashboard-page';
import { HubConfig } from '../accounting/components/hub-page';
import { BRANCHES, MONTHS, accountOptions, all, branchOf, day } from '../../shared/mock-data/accounting';
import { banks as payBanks, n, pick, sum } from '../../shared/mock-data/payables';
import { add, check, choose, col, del, edit, fill, fld, formPage, mode, moduleTrail, req, sel, setStatus, stat, sum$, toggle, tri, view } from '../../shared/kit';
import { EXCEL, PDF, PRINT, back, branchField, fromField, here, searchField, statusField, toField } from '../accounting/pages/common';

const trail = moduleTrail('الودائع', 'Deposits', '/deposits');
const accounts = accountOptions(all('-- اختر الحساب --', '-- Account --'), 3);
const bankNames = () => payBanks().map((b) => b['name'] as L);
const banks = (): Row[] => payBanks().map((b, i) => ({ id: i + 1, name: b['name'], account: '1102', deposits: [4, 3, 2, 1][i], total: [5200000, 3100000, 1500000, 600000][i], description: '', status: b['status'] }));
const certificates = (): Row[] => Array.from({ length: 10 }, (_, i) => {
  const bank = bankNames()[i % 4], amount = 250000 + i * 175000, rate = 17 + (i % 4) * 1.5, months = [6, 12, 18, 36][i % 4];
  const start = new Date(Date.UTC(2026, i % 11, 5)), end = new Date(start); end.setUTCMonth(end.getUTCMonth() + months);
  return {
    id: i + 1, number: `CD-${2600 + i}`, kind: (i % 2 ? ['شهادة', 'Certificate'] : ['وديعة', 'Deposit']) as L, kindKey: i % 2 ? 'certificate' : 'deposit', bank, bankKey: bank[1], branch: branchOf(i), amount, rate: `${rate}%`, months,
    start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10), days: Math.round((+end - Date.UTC(2026, 11, 25)) / 864e5), interest: Math.round((amount * rate * months) / 1200), status: end < new Date('2026-12-25') ? 'matured' : i === 7 ? 'broken' : 'active',
  };
});
const TYPES: [string, string, string, string][] = [['BUY', 'شراء وديعة/شهادة', 'Buy deposit', 'debit'], ['INT', 'تحصيل فوائد', 'Interest received', 'credit'], ['RED', 'استرداد وديعة', 'Redemption', 'credit'], ['FEE', 'مصاريف بنكية', 'Bank charges', 'debit']];
const types = (): Row[] => TYPES.map(([code, ar, en, nature], i) => ({ id: i + 1, code, name: [ar, en] as L, nature: nature === 'debit' ? (['مدين', 'Debit'] as L) : (['دائن', 'Credit'] as L), natureKey: nature, debit: '1102', credit: '1101', linked: '1102', description: [ar, en] as L, status: 'active' }));
const transactions = (): Row[] => Array.from({ length: 14 }, (_, i) => {
  const t = TYPES[i % 4], bank = bankNames()[i % 4];
  return { id: i + 1, number: `TX-2026-${900 - i}`, type: [t[1], t[2]] as L, typeKey: t[0], bank, bankKey: bank[1], branch: branchOf(i), cert: `CD-${2600 + (i % 10)}`, amount: 12000 + ((i * 3571) % 60) * 1500, date: day(i), description: [t[1], t[2]] as L, status: ['posted', 'approved', 'submitted', 'draft_doc'][i % 4] };
});

const certLink = (r: Row) => `/deposits/certificates/${r.id}`;
const certColumns = [col('number', 'رقم الوديعة', 'Number', 'num', certLink), col('kind', 'النوع', 'Type'), col('bank', 'البنك', 'Bank'), sum$('amount', 'المبلغ الأساسي', 'Principal'), col('rate', 'معدل الفائدة', 'Rate', 'num')];
const bankFilter = () => statusField(['البنك', 'Bank'], bankNames().map((b) => [b[1], b[0], b[1]] as [string, string, string]), ['كل البنوك', 'All banks'], 'bankKey');

export const dashboard = (): DashboardConfig => {
  const rows = certificates();
  return {
    title: ['لوحة تحكم الودائع', 'Deposits dashboard'], desc: ['الودائع والشهادات واستحقاقاتها', 'Deposits, certificates and maturities'], crumbs: trail(here('لوحة التحكم', 'Dashboard')),
    actions: [add('إضافة وديعة/شهادة', 'New certificate', '/deposits/certificates/add'), { label: ['معاملة بنكية', 'New transaction'], icon: 'swap', link: '/deposits/transactions/add' }],
    stats: [stat('إجمالي المبالغ', 'Principal', n(sum(rows, 'amount')), 'bank'), stat('الفوائد المتوقعة', 'Expected interest', n(sum(rows, 'interest')), 'percent', 'info'), stat('ودائع وشهادات نشطة', 'Active', rows.filter((r) => r['status'] === 'active').length, 'checkCircle'), stat('مستحقة', 'Matured', rows.filter((r) => r['status'] === 'matured').length, 'clock', 'warn')],
    trend: { title: ['الفوائد المحصلة خلال آخر 6 شهور', 'Interest received, last 6 months'], labels: [6, 7, 8, 9, 10, 11].map((m) => MONTHS[m]), series: [{ name: ['الفوائد', 'Interest'], values: [118000, 126000, 122000, 141000, 139000, 156000] }] },
    donut: { title: ['توزيع المبالغ على البنوك', 'Principal by bank'], total: ['الإجمالي', 'Total'], items: banks().map((b) => ({ label: b['name'] as L, value: Number(b['total']) })) },
    quick: [{ label: ['البنوك', 'Banks'], icon: 'building', link: '/deposits/banks' }, { label: ['الودائع والشهادات', 'Certificates'], icon: 'file', link: '/deposits/certificates' }, { label: ['المعاملات', 'Transactions'], icon: 'swap', link: '/deposits/transactions' }, { label: ['التقارير', 'Reports'], icon: 'chart', link: '/deposits/reports' }],
    table: { title: ['أقرب الاستحقاقات', 'Upcoming maturities'], link: '/deposits/reports/maturity', columns: [col('number', 'رقم الوديعة', 'Number', 'num', certLink), col('bank', 'البنك', 'Bank'), col('amount', 'المبلغ', 'Amount', 'money'), col('end', 'تاريخ الاستحقاق', 'Maturity', 'date'), col('days', 'الأيام المتبقية', 'Days left', 'num')], rows: rows.filter((r) => Number(r['days']) > 0).sort((a, b) => Number(a['days']) - Number(b['days'])).slice(0, 5) },
  };
};

export const bankList: PageFactory = () => ({
  title: ['قائمة البنوك', 'Banks'], crumbs: trail(here('البنوك', 'Banks')), actions: [add('إضافة بنك جديد', 'New bank', '/deposits/banks/add')],
  filters: [searchField(), statusField(['الحالة', 'Status'], [['active', 'نشط', 'Active'], ['inactive', 'غير نشط', 'Inactive']])],
  sections: [{ rows: banks(), columns: [col('name', 'اسم البنك', 'Bank'), col('account', 'الحساب المرتبط', 'Account', 'num'), col('deposits', 'عدد الودائع', 'Deposits', 'num'), sum$('total', 'إجمالي المبالغ', 'Total'), col('status', 'الحالة', 'Status', 'status')], rowActions: [edit((r) => `/deposits/banks/${r.id}/edit`), toggle, del(['حذف البنك؟', 'Delete the bank?'])] }],
});
const bankForm = (e?: Row) => {
  const m = mode(e, 'إضافة بنك جديد', 'New bank', 'تعديل البنك', 'Edit bank');
  return formPage({ title: m.title, crumbs: trail({ label: ['البنوك', 'Banks'], link: '/deposits/banks' }, m.crumb), back: '/deposits/banks', blocks: [[['بيانات البنك', 'Bank'], fill([req('name', 'اسم البنك', 'Name'), sel('account', 'الحساب المرتبط', 'Linked account', accounts), fld('description', 'وصف إضافي', 'Description', 'textarea'), check('active', 'البنك نشط', 'Active')], e)]] });
};
export const bankNew: PageFactory = () => bankForm();
export const bankEdit: PageFactory = (id) => bankForm(pick(banks(), id));

export const certList: PageFactory = () => ({
  title: ['الودائع والشهادات', 'Deposits and certificates'], crumbs: trail(here('الودائع والشهادات', 'Certificates')), actions: [add('إضافة وديعة/شهادة', 'New', '/deposits/certificates/add'), EXCEL],
  filters: [searchField(), statusField(['النوع', 'Type'], [['deposit', 'وديعة', 'Deposit'], ['certificate', 'شهادة', 'Certificate']], ['الكل', 'All'], 'kindKey'), bankFilter(), statusField(['الحالة', 'Status'], [['active', 'نشطة', 'Active'], ['matured', 'مستحقة', 'Matured'], ['broken', 'مكسورة', 'Broken']])],
  sections: [{ rows: certificates(), columns: [...certColumns, col('start', 'تاريخ البداية', 'Start', 'date'), col('end', 'تاريخ الاستحقاق', 'Maturity', 'date'), col('status', 'الحالة', 'Status', 'status')], rowActions: [view(certLink), edit((r) => `${certLink(r)}/edit`), del(['حذف الوديعة؟', 'Delete?'])] }],
});
const certForm = (e?: Row) => {
  const m = mode(e, 'إضافة وديعة/شهادة', 'New certificate', 'تعديل الوديعة/الشهادة', 'Edit certificate');
  const row = e && { ...e, rate: String(e['rate']).replace('%', ''), bank: e['bank'] };
  return formPage({ title: m.title, crumbs: trail({ label: ['الودائع والشهادات', 'Certificates'], link: '/deposits/certificates' }, m.crumb), back: '/deposits/certificates', blocks: [
    [['البيانات الأساسية', 'Basics'], fill([sel('kindKey', 'النوع', 'Type', tri(['deposit', 'وديعة', 'Deposit'], ['certificate', 'شهادة', 'Certificate'])), req('number', 'رقم الوديعة/الشهادة', 'Number'), sel('bank', 'البنك', 'Bank', choose(bankNames()), { required: true }), sel('branch', 'الفرع', 'Branch', choose(BRANCHES)), req('amount', 'المبلغ الأساسي', 'Principal', 'number'), req('rate', 'معدل الفائدة (%)', 'Rate (%)', 'number'), req('months', 'المدة (بالشهور)', 'Term (months)', 'number'), req('start', 'تاريخ البداية', 'Start', 'date'), fld('end', 'تاريخ الاستحقاق', 'Maturity', 'date'), sel('period', 'نوع الفوائد المستحقة', 'Interest payout', tri(['monthly', 'شهرية', 'Monthly'], ['quarterly', 'ربع سنوية', 'Quarterly'], ['yearly', 'سنوية', 'Yearly'], ['end', 'عند الاستحقاق', 'At maturity'])), check('active', 'الوديعة/الشهادة نشطة', 'Active')], row)],
    [['الحسابات', 'Accounts'], [sel('current', 'حساب البنك (جاري)', 'Bank current account', accounts), sel('asset', 'حساب الوديعة/الشهادة', 'Certificate account', accounts), sel('income', 'حساب فوائد الودائع', 'Interest account', accounts)]],
  ] });
};
export const certNew: PageFactory = () => ({
  ...certForm(),
  sections: [{ title: ['معاينة جدول الفوائد', 'Interest schedule preview'], rows: [1, 2, 3, 4].map((i) => ({ id: i, period: i, date: `2027-${String(i * 3).padStart(2, '0')}-25`, interest: 6250, status: 'unpaid' })), columns: [col('period', 'رقم الفترة', 'Period', 'num'), col('date', 'تاريخ الاستحقاق', 'Due', 'date'), col('interest', 'مبلغ الفائدة', 'Interest', 'money'), col('status', 'حالة الدفع', 'Payment', 'status')] }],
});
export const certEdit: PageFactory = (id) => certForm(pick(certificates(), id));
export const certDetail: PageFactory = (id) => {
  const e = pick(certificates(), id);
  const periods = Math.max(1, Math.min(12, Math.round(Number(e['months']) / 3)));
  return {
    title: [`${(e['kind'] as L)[0]} ${e['number']}`, `${(e['kind'] as L)[1]} ${e['number']}`], crumbs: trail({ label: ['الودائع والشهادات', 'Certificates'], link: '/deposits/certificates' }, here(String(e['number']), String(e['number']))),
    actions: [{ label: ['تعديل', 'Edit'], icon: 'edit', kind: 'primary', link: `${certLink(e)}/edit` }, doIt$, EXCEL, PDF, back('/deposits/certificates')],
    stats: [stat('المبلغ الأساسي', 'Principal', n(Number(e['amount'])), 'bank'), stat('الفوائد المتوقعة', 'Expected interest', n(Number(e['interest'])), 'percent', 'info'), stat('الأيام المتبقية', 'Days left', Number(e['days']), 'clock', 'warn')],
    info: [{ title: ['بيانات الوديعة', 'Details'], items: [{ label: ['البنك', 'Bank'], value: e['bank'] as L }, { label: ['الفرع', 'Branch'], value: e['branch'] as L }, { label: ['معدل الفائدة', 'Rate'], value: String(e['rate']), type: 'num' }, { label: ['تاريخ البداية', 'Start'], value: String(e['start']), type: 'num' }, { label: ['تاريخ الاستحقاق', 'Maturity'], value: String(e['end']), type: 'num' }, { label: ['الحالة', 'Status'], value: String(e['status']), type: 'status' }] }],
    sections: [
      { title: ['جدول الفوائد', 'Interest schedule'], rows: Array.from({ length: periods }, (_, i) => { const d = new Date(String(e['start'])); d.setUTCMonth(d.getUTCMonth() + 3 * (i + 1)); const date = d.toISOString().slice(0, 10); return { id: i + 1, period: i + 1, date, interest: Math.round(Number(e['interest']) / periods), status: date < '2026-12-25' ? 'paid' : 'unpaid' } as Row; }),
        columns: [col('period', 'رقم الفترة', 'Period', 'num'), col('date', 'تاريخ الاستحقاق', 'Due', 'date'), sum$('interest', 'مبلغ الفائدة', 'Interest'), col('status', 'حالة الدفع', 'Payment', 'status')],
        rowActions: [{ label: ['تبديل حالة الدفع', 'Toggle paid'], icon: 'check', apply: (r) => ({ ...r, status: r['status'] === 'paid' ? 'unpaid' : 'paid' }) }] },
      { title: ['المعاملات المرتبطة', 'Linked transactions'], rows: transactions().filter((t) => t['cert'] === e['number']), empty: ['لا توجد معاملات', 'No transactions'], columns: [col('number', 'رقم المعاملة', 'Number', 'num', (r) => `/deposits/transactions/${r.id}`), col('type', 'النوع', 'Type'), col('amount', 'المبلغ', 'Amount', 'money'), col('date', 'التاريخ', 'Date', 'date'), col('status', 'الحالة', 'Status', 'status')] },
    ],
  };
};
const doIt$ = { label: ['إعادة توليد الجدول', 'Rebuild schedule'] as L, icon: 'refresh' as const, confirm: ['إعادة توليد جدول الفوائد؟', 'Rebuild the schedule?'] as L };

const txLink = (r: Row) => `/deposits/transactions/${r.id}`;
const txStatus: [string, string, string][] = [['draft_doc', 'مسودة', 'Draft'], ['submitted', 'قيد الاعتماد', 'Submitted'], ['approved', 'معتمد', 'Approved'], ['posted', 'مرحل', 'Posted'], ['rejected', 'مرفوض', 'Rejected']];
export const txList: PageFactory = () => ({
  title: ['المعاملات البنكية', 'Bank transactions'], crumbs: trail(here('المعاملات', 'Transactions')), actions: [add('إضافة معاملة بنكية', 'New transaction', '/deposits/transactions/add')],
  filters: [searchField(), statusField(['نوع المعاملة', 'Type'], TYPES.map((t) => [t[0], t[1], t[2]] as [string, string, string]), ['كل الأنواع', 'All'], 'typeKey'), statusField(['الحالة', 'Status'], txStatus)],
  sections: [{ rows: transactions(), columns: [col('number', 'رقم المعاملة', 'Number', 'num', txLink), col('type', 'النوع', 'Type'), col('bank', 'البنك', 'Bank'), sum$('amount', 'المبلغ', 'Amount'), col('date', 'التاريخ', 'Date', 'date'), col('status', 'الحالة', 'Status', 'status')],
    rowActions: [view(txLink), edit((r) => `${txLink(r)}/edit`), setStatus('إرسال للاعتماد', 'Submit', 'upload', 'draft_doc', 'submitted'), setStatus('اعتماد', 'Approve', 'check', 'submitted', 'approved'), setStatus('رفض', 'Reject', 'ban', 'submitted', 'rejected'), setStatus('ترحيل', 'Post', 'journal', 'approved', 'posted'), del()] }],
});
const txForm = (e?: Row) => {
  const m = mode(e, 'إضافة معاملة بنكية', 'New transaction', 'تعديل المعاملة', 'Edit transaction');
  return formPage({ title: m.title, crumbs: trail({ label: ['المعاملات', 'Transactions'], link: '/deposits/transactions' }, m.crumb), back: '/deposits/transactions', blocks: [[['بيانات المعاملة', 'Transaction'], fill([
    sel('typeKey', 'نوع المعاملة', 'Type', [all('-- اختر --', '-- Choose --'), ...TYPES.map((t) => ({ value: t[0], label: [t[1], t[2]] as L }))], { required: true }), sel('bank', 'البنك', 'Bank', choose(bankNames()), { required: true }), sel('branch', 'الفرع', 'Branch', choose(BRANCHES)), sel('cert', 'الوديعة المرتبطة', 'Linked certificate', choose(certificates().map((c) => String(c['number'])))), req('amount', 'المبلغ', 'Amount', 'number'), req('date', 'تاريخ المعاملة', 'Date', 'date', { value: '2026-12-25' }), fld('description', 'الوصف', 'Description', 'textarea')], e)]] });
};
export const txNew: PageFactory = () => txForm();
export const txEdit: PageFactory = (id) => txForm(pick(transactions(), id));
export const txDetail: PageFactory = (id) => {
  const e = pick(transactions(), id);
  return {
    title: [`معاملة ${e['number']}`, `Transaction ${e['number']}`], crumbs: trail({ label: ['المعاملات', 'Transactions'], link: '/deposits/transactions' }, here(String(e['number']), String(e['number']))),
    actions: [{ label: ['تعديل', 'Edit'], icon: 'edit', kind: 'primary', link: `${txLink(e)}/edit` }, PRINT, back('/deposits/transactions')],
    info: [{ title: ['بيانات المعاملة', 'Details'], items: [{ label: ['النوع', 'Type'], value: e['type'] as L }, { label: ['البنك', 'Bank'], value: e['bank'] as L }, { label: ['الفرع', 'Branch'], value: e['branch'] as L }, { label: ['المبلغ', 'Amount'], value: n(Number(e['amount'])), type: 'num' }, { label: ['التاريخ', 'Date'], value: String(e['date']), type: 'num' }, { label: ['الوديعة', 'Certificate'], value: String(e['cert']), type: 'num' }, { label: ['الحالة', 'Status'], value: String(e['status']), type: 'status' }] }],
  };
};

export const typeList: PageFactory = () => ({
  title: ['أنواع المعاملات البنكية', 'Transaction types'], crumbs: trail(here('أنواع المعاملات', 'Types')), actions: [add('إضافة نوع معاملة', 'New type', '/deposits/transaction-types/add'), { label: ['ربط الحسابات', 'Account mapping'], icon: 'link', link: '/deposits/transaction-types/mapping' }],
  filters: [searchField()],
  sections: [{ rows: types(), columns: [col('code', 'الرمز', 'Code', 'num'), col('name', 'الاسم', 'Name'), col('nature', 'الطبيعة', 'Nature'), col('linked', 'الحساب المرتبط', 'Linked account', 'num'), col('debit', 'حساب المدين', 'Debit account', 'num'), col('credit', 'حساب الدائن', 'Credit account', 'num'), col('description', 'الوصف', 'Description'), col('status', 'الحالة', 'Status', 'status')], rowActions: [edit((r) => `/deposits/transaction-types/${r.id}/edit`), toggle, del()] }],
});
const typeForm = (e?: Row) => {
  const m = mode(e, 'إضافة نوع معاملة', 'New type', 'تعديل نوع المعاملة', 'Edit type');
  return formPage({ title: m.title, crumbs: trail({ label: ['أنواع المعاملات', 'Types'], link: '/deposits/transaction-types' }, m.crumb), back: '/deposits/transaction-types', blocks: [[['بيانات النوع', 'Type'], fill([req('code', 'الرمز', 'Code'), req('name', 'الاسم', 'Name'), sel('natureKey', 'الطبيعة', 'Nature', tri(['debit', 'مدين', 'Debit'], ['credit', 'دائن', 'Credit'])), sel('debit', 'حساب المدين', 'Debit account', accounts), sel('credit', 'حساب الدائن', 'Credit account', accounts), check('active', 'الحالة (نشط)', 'Status (active)'), fld('description', 'الوصف', 'Description', 'textarea')], e)]] });
};
export const typeNew: PageFactory = () => typeForm();
export const typeEdit: PageFactory = (id) => typeForm(pick(types(), id));

const card = (ar: string, en: string, icon: 'calendar' | 'percent' | 'bars', link: string) => ({ title: [ar, en] as L, desc: ['على الودائع والشهادات', 'Over deposits and certificates'] as L, icon, links: [{ label: ['عرض التقرير', 'Open report'] as L, link }] });
export const reports = (): HubConfig => ({
  title: ['تقارير الودائع', 'Deposit reports'], desc: ['الاستحقاقات والفوائد وملخص البنوك', 'Maturities, interest and bank summary'], crumbs: trail(here('التقارير', 'Reports')), actions: [],
  cards: [card('تقرير الاستحقاقات', 'Maturity report', 'calendar', '/deposits/reports/maturity'), card('تقرير الفوائد', 'Interest report', 'percent', '/deposits/reports/interest'), card('ملخص البنوك', 'Bank summary', 'bars', '/deposits/reports/bank-summary')],
});
const reportActions = [PRINT, EXCEL, back('/deposits/reports', ['العودة للتقارير', 'Back to reports'])];
export const maturity: PageFactory = () => ({
  title: ['تقرير الاستحقاقات', 'Maturity report'], crumbs: trail(here('الاستحقاقات', 'Maturities')), actions: reportActions, filters: [bankFilter(), fromField('end'), toField('end'), branchField()],
  sections: [{ title: ['المستحقة', 'Matured'], rows: certificates().filter((c) => Number(c['days']) <= 0).map((c) => ({ ...c, late: -Number(c['days']) })), empty: ['لا توجد', 'None'], columns: [...certColumns, col('end', 'تاريخ الاستحقاق', 'Maturity', 'date'), col('late', 'الأيام المتأخرة', 'Days late', 'num'), col('start', 'تاريخ البداية', 'Start', 'date'), col('status', 'الحالة', 'Status', 'status'), sum$('interest', 'الفوائد المتوقعة', 'Interest')] },
    { title: ['القادمة', 'Upcoming'], rows: certificates().filter((c) => Number(c['days']) > 0), columns: [...certColumns, col('end', 'تاريخ الاستحقاق', 'Maturity', 'date'), col('days', 'الأيام المتبقية', 'Days left', 'num'), sum$('interest', 'الفوائد المتوقعة', 'Interest'), col('start', 'تاريخ البداية', 'Start', 'date'), col('status', 'الحالة', 'Status', 'status')] }],
});
export const interest: PageFactory = () => ({
  title: ['تقرير الفوائد', 'Interest report'], crumbs: trail(here('الفوائد', 'Interest')), actions: reportActions, filters: [bankFilter(), fromField('start'), toField('start')],
  sections: [{ rows: certificates().map((c) => ({ ...c, term: Number(c['months']) * 30, final: Number(c['amount']) + Number(c['interest']) })), columns: [...certColumns, col('start', 'تاريخ البداية', 'Start', 'date'), col('end', 'تاريخ الاستحقاق', 'Maturity', 'date'), col('term', 'المدة (أيام)', 'Term (days)', 'num'), col('days', 'المدة المتبقية', 'Days left', 'num'), sum$('interest', 'الفوائد المتوقعة', 'Interest'), sum$('final', 'المبلغ النهائي المتوقع', 'Final amount')] }],
});
export const bankSummary: PageFactory = () => {
  const rows = banks().map((b) => ({ ...b, certs: Math.max(0, Number(b['deposits']) - 1), count: Number(b['deposits']) * 2 - 1, average: Math.round(Number(b['total']) / (Number(b['deposits']) * 2 - 1)) }));
  return {
    title: ['ملخص البنوك', 'Bank summary'], crumbs: trail(here('ملخص البنوك', 'Bank summary')), actions: reportActions, chart: { title: ['إجمالي المبالغ', 'Totals'], series: banks().map((b) => ({ label: b['name'] as L, a: Number(b['total']) })) },
    sections: [{ rows, columns: [col('name', 'اسم البنك', 'Bank'), col('deposits', 'عدد الودائع', 'Deposits', 'num'), col('certs', 'عدد الشهادات', 'Certificates', 'num'), col('count', 'إجمالي العدد', 'Count', 'num'), sum$('total', 'إجمالي المبالغ', 'Total'), col('average', 'متوسط المبلغ', 'Average', 'money'), col('status', 'الحالة', 'Status', 'status')] }],
  };
};

export const typeMapping: PageFactory = () => ({
  title: ['ربط أنواع المعاملات بالحسابات', 'Map transaction types to accounts'], crumbs: trail({ label: ['أنواع المعاملات', 'Types'], link: '/deposits/transaction-types' }, here('الربط', 'Mapping')), actions: [{ label: ['العودة للأنواع', 'Back to types'], link: '/deposits/transaction-types' }],
  notices: [{ kind: 'info', title: ['إعدادات الربط', 'Mapping'], lines: [['حساب المدين والدائن يُستخدمان في القيد التلقائي لكل نوع', 'Debit and credit accounts drive the automatic entry of each type']] }],
  sections: [{ rows: types(), columns: [col('code', 'الرمز', 'Code', 'num'), col('name', 'اسم المعاملة', 'Transaction'), col('nature', 'الطبيعة', 'Nature'), col('debit', 'حساب مدين', 'Debit account', 'num'), col('credit', 'حساب دائن', 'Credit account', 'num')], rowActions: [edit((r) => `/deposits/transaction-types/${r.id}/edit`)] }],
});
