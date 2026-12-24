import { L } from '../../core/i18n';
import { Row, RowAction } from '../accounting/models/page.models';
import { PageFactory } from '../accounting/models/config';
import { HubConfig } from '../accounting/components/hub-page';
import { DashboardConfig } from '../../shared/components/dashboard-page';
import { DocFactory, DocLine } from '../../shared/components/doc-form';
import { Crumb } from '../../shared/components/ui';
import { ACCOUNTS, BRANCHES, MONTHS, accountOptions, all, branchOptions, opts } from '../../shared/mock-data/accounting';
import { USERS, count, n, pick, revenueEntries, sum } from '../../shared/mock-data/payables';
import { EXCEL, PDF, PRINT, REFRESH, back, branchField, fromField, here, searchField, statusField, toField } from '../accounting/pages/common';
import { money } from '../../shared/components/data-table';
import { branches, level2, level3 } from '../payables/lines';

const HOME: Crumb = { label: ['الرئيسية', 'Home'], link: '/' };
const REV: Crumb = { label: ['نظام الإيرادات', 'Revenues'], link: '/revenues/dashboard' };
const trail = (...c: Crumb[]): Crumb[] => [HOME, REV, ...c];
const C_ENTRIES: Crumb = { label: ['قيود الإيرادات', 'Revenue entries'], link: '/revenues/entries' };
const C_REPORTS: Crumb = { label: ['تقارير الإيرادات', 'Revenue reports'], link: '/revenues/reports' };
const view = (r: Row) => `/revenues/entries/${r.id}`;
const posted = () => revenueEntries(40).filter((r) => r['status'] === 'transferred');
const byBranch = (rows: Row[]) => BRANCHES.map((b) => sum(rows.filter((r) => r['branchKey'] === b[1]), 'credit'));
const revenueAccounts = ACCOUNTS.filter((a) => a.type === 'revenue' && a.level === 3);

const entryActions: RowAction[] = [
  { label: ['عرض', 'View'], icon: 'eye', link: view },
  { label: ['تعديل', 'Edit'], icon: 'edit', link: (r) => `/revenues/entries/${r.id}/edit`, visible: (r) => r['status'] === 'draft_doc' },
  { label: ['اعتماد', 'Approve'], icon: 'check', visible: (r) => r['status'] === 'draft_doc', confirm: ['اعتماد هذا القيد؟', 'Approve this entry?'], apply: (r) => ({ ...r, status: 'approved' }) },
  { label: ['ترحيل للحسابات', 'Transfer to accounts'], icon: 'upload', visible: (r) => r['status'] === 'approved', confirm: ['ترحيل القيد للحسابات؟', 'Transfer to accounts?'], apply: (r) => ({ ...r, status: 'transferred' }) },
  { label: ['حذف', 'Delete'], icon: 'trash', danger: true, visible: (r) => r['status'] !== 'transferred', confirm: ['حذف هذا القيد؟', 'Delete this entry?'], apply: () => null },
];
const entryColumns = [
  { key: 'number', label: ['رقم القيد', 'Entry no.'] as L, type: 'num' as const, link: view }, { key: 'date', label: ['التاريخ', 'Date'] as L, type: 'date' as const }, { key: 'description', label: ['الوصف', 'Description'] as L },
];

export const dashboard = (): DashboardConfig => {
  const rows = revenueEntries(40);
  return {
    title: ['لوحة تحكم الإيرادات', 'Revenue dashboard'], desc: ['قيود الإيرادات وحالتها حسب الفروع', 'Revenue entries and their state by branch'], crumbs: trail(here('لوحة التحكم', 'Dashboard')),
    actions: [{ label: ['إضافة قيد إيرادات جديد', 'New revenue entry'], icon: 'plus', kind: 'primary', link: '/revenues/entries/add' }, { label: ['مزامنة من Oracle', 'Oracle sync'], icon: 'database', link: '/revenues/oracle-sync' }, REFRESH],
    stats: [
      { label: ['إجمالي القيود', 'Entries'], value: rows.length, icon: 'journal' },
      { label: ['إجمالي الإيرادات المرحلة', 'Transferred revenue'], value: n(sum(posted(), 'credit')), icon: 'coins', tone: 'info', hint: ['جنيه مصري', 'EGP'] },
      { label: ['قيود تحتاج موافقة', 'Awaiting approval'], value: count(rows, 'status', 'draft_doc'), icon: 'clock', tone: 'warn' },
      { label: ['قيود جاهزة للترحيل', 'Ready to transfer'], value: count(rows, 'status', 'approved'), icon: 'upload', tone: 'violet' },
    ],
    trend: { title: ['الإيرادات خلال آخر 6 شهور', 'Revenue, last 6 months'], labels: [6, 7, 8, 9, 10, 11].map((m) => MONTHS[m]), series: [{ name: ['الإيرادات', 'Revenue'], values: [520000, 610000, 575000, 690000, 645000, 820000] }] },
    columns: { title: ['أكثر الفروع نشاطاً في الإيرادات', 'Revenue by branch'], labels: BRANCHES, series: [{ name: ['الإيرادات', 'Revenue'], values: byBranch(posted()) }] },
    donut: { title: ['الإيرادات حسب الحساب', 'Revenue by account'], total: ['الإجمالي', 'Total'], items: revenueAccounts.map((a) => ({ label: a.name, value: a.balance })) },
    quick: [
      { label: ['قيد جديد', 'New entry'], icon: 'plusCircle', link: '/revenues/entries/add' }, { label: ['قائمة القيود', 'Entries'], icon: 'list', link: '/revenues/entries' },
      { label: ['التقارير', 'Reports'], icon: 'chart', link: '/revenues/reports' }, { label: ['مزامنة الحافظات', 'Portfolio sync'], icon: 'refresh', link: '/revenues/oracle-sync' }, { label: ['ربط الحسابات', 'Account mapping'], icon: 'link', link: '/revenues/account-mapping' },
    ],
    table: { title: ['آخر القيود المضافة', 'Latest entries'], link: '/revenues/entries', columns: [...entryColumns, { key: 'credit', label: ['المبلغ', 'Amount'], type: 'money' }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }], rows: rows.slice(0, 6) },
  };
};

export const entryList: PageFactory = () => ({
  title: ['قائمة قيود الإيرادات', 'Revenue entries'], crumbs: trail(here('قيود الإيرادات', 'Entries')),
  actions: [{ label: ['قيد جديد', 'New entry'], icon: 'plus', kind: 'primary', link: '/revenues/entries/add' }, { label: ['مزامنة من Oracle', 'Oracle sync'], icon: 'database', link: '/revenues/oracle-sync' }, REFRESH],
  filters: [searchField(['البحث', 'Search'], ['رقم القيد، المرجع، الوصف...', 'Number, reference, description...']), statusField(['الحالة', 'Status'], [['draft_doc', 'مسودة', 'Draft'], ['approved', 'معتمد', 'Approved'], ['transferred', 'مرحل للحسابات', 'Transferred']]), fromField(), toField(), branchField()],
  sections: [{ rows: revenueEntries(), rowActions: entryActions, empty: ['لا توجد قيود إيرادات', 'No revenue entries'], columns: [...entryColumns, { key: 'ref', label: ['رقم المرجع', 'Reference'], type: 'num' }, { key: 'branch', label: ['الفرع', 'Branch'] }, { key: 'debit', label: ['إجمالي المدين', 'Debit'], type: 'money', total: true }, { key: 'credit', label: ['إجمالي الدائن', 'Credit'], type: 'money', total: true }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }, { key: 'user', label: ['أنشئ بواسطة', 'By'] }] }],
});

export const entryDetail: PageFactory = (id) => {
  const e = pick(revenueEntries(40), id);
  return {
    title: [`قيد إيرادات ${e['number']}`, `Revenue entry ${e['number']}`], crumbs: trail(C_ENTRIES, here(String(e['number']), String(e['number']))),
    actions: [
      ...(e['status'] === 'draft_doc' ? [{ label: ['اعتماد', 'Approve'] as L, icon: 'check' as const, kind: 'primary' as const, confirm: ['اعتماد هذا القيد؟', 'Approve?'] as L }, { label: ['تعديل', 'Edit'] as L, icon: 'edit' as const, link: `/revenues/entries/${e.id}/edit` }, { label: ['حذف', 'Delete'] as L, icon: 'trash' as const, kind: 'danger' as const, confirm: ['حذف هذا القيد؟', 'Delete?'] as L, link: '/revenues/entries' }] : []),
      ...(e['status'] === 'approved' ? [{ label: ['ترحيل للحسابات', 'Transfer'] as L, icon: 'upload' as const, kind: 'primary' as const, confirm: ['ترحيل القيد للحسابات؟', 'Transfer to accounts?'] as L }] : []),
      PRINT, back('/revenues/entries'),
    ],
    info: [{ title: ['معلومات القيد', 'Entry details'], items: [{ label: ['رقم القيد', 'Number'], value: String(e['number']), type: 'num' }, { label: ['التاريخ', 'Date'], value: String(e['date']), type: 'num' }, { label: ['الفرع', 'Branch'], value: e['branch'] as L }, { label: ['رقم المرجع', 'Reference'], value: String(e['ref']), type: 'num' }, { label: ['الحالة', 'Status'], value: String(e['status']), type: 'status' }, { label: ['الوصف', 'Description'], value: e['description'] as L }] }],
    sections: [{ title: ['سطور القيد', 'Entry lines'], rows: [
      { id: 1, main: '11 - الأصول المتداولة', sub: '1101 - الخزينة الرئيسية', note: e['description'] as L, branch: e['branch'] as L, debit: Number(e['debit']), credit: 0 },
      { id: 2, main: '51 - إيرادات النشاط', sub: '5101 - اشتراكات الأعضاء', note: e['description'] as L, branch: e['branch'] as L, debit: 0, credit: Number(e['credit']) },
    ], columns: [{ key: 'main', label: ['الحساب الرئيسي', 'Main account'] }, { key: 'sub', label: ['الحساب الفرعي', 'Sub-account'] }, { key: 'note', label: ['البيان', 'Note'] }, { key: 'branch', label: ['الفرع', 'Branch'] }, { key: 'debit', label: ['مدين', 'Debit'], type: 'money', total: true }, { key: 'credit', label: ['دائن', 'Credit'], type: 'money', total: true }] }],
  };
};

const total = (lines: DocLine[], key: string) => lines.reduce((t, l) => t + (Number(l[key]) || 0), 0);
const entryDoc = (e?: Row): ReturnType<DocFactory> => ({
  title: e ? [`تعديل قيد الإيرادات ${e['number']}`, `Edit ${e['number']}`] : ['إضافة قيد إيرادات جديد', 'New revenue entry'],
  crumbs: trail(C_ENTRIES, e ? here('تعديل', 'Edit') : here('قيد جديد', 'New')), actions: [back('/revenues/entries')],
  header: [
    { key: 'date', label: ['تاريخ القيد', 'Entry date'], type: 'date', required: true, value: e ? String(e['date']) : '2026-12-24' },
    { key: 'branch', label: ['الفرع', 'Branch'], type: 'select', required: true, value: e ? String(e['branchKey']) : '', options: branchOptions(all('-- اختر الفرع --', '-- Branch --')) },
    { key: 'ref', label: ['رقم المرجع', 'Reference'], type: 'text', readonly: true, value: e ? String(e['ref']) : '', placeholder: ['تلقائي', 'Automatic'] },
    { key: 'description', label: ['وصف القيد', 'Description'], type: 'textarea', required: true, value: e ? (e['description'] as L)[0] : '' },
  ],
  linesTitle: ['سطور القيد', 'Entry lines'],
  columns: [
    { key: 'account', label: ['الحساب الرئيسي', 'Main account'], type: 'select', options: () => level2, clears: ['sub'], wide: true },
    { key: 'sub', label: ['الحساب الفرعي', 'Sub-account'], type: 'select', options: (l) => level3(String(l['account'])), wide: true },
    { key: 'debit', label: ['مدين', 'Debit'], type: 'number', clears: ['credit'] }, { key: 'credit', label: ['دائن', 'Credit'], type: 'number', clears: ['debit'] },
    { key: 'branch', label: ['الفرع', 'Branch'], type: 'select', options: () => branches }, { key: 'note', label: ['البيان', 'Note'], type: 'text' },
  ],
  lines: e ? [
    { id: 1, account: '11', sub: '1101', debit: Number(e['debit']), credit: null, branch: String(e['branchKey']), note: (e['description'] as L)[0] },
    { id: 2, account: '51', sub: '5101', debit: null, credit: Number(e['credit']), branch: String(e['branchKey']), note: (e['description'] as L)[0] },
  ] : [],
  totals: (lines) => {
    const d = total(lines, 'debit'), c = total(lines, 'credit');
    return [{ label: ['إجمالي المدين', 'Total debit'], value: money(d), icon: 'cash' }, { label: ['إجمالي الدائن', 'Total credit'], value: money(c), icon: 'wallet', tone: 'violet' }, { label: ['الفرق', 'Difference'], value: money(d - c), icon: d === c ? 'checkCircle' : 'alert', tone: d === c ? 'info' : 'danger' }];
  },
  check: (lines) => { const d = total(lines, 'debit'); return d > 0 && Math.abs(d - total(lines, 'credit')) < 0.005 ? null : ['القيد غير متوازن', 'The entry does not balance']; },
  submit: { label: e ? ['حفظ التعديلات', 'Save changes'] : ['حفظ القيد', 'Save entry'], link: '/revenues/entries' },
});
export const entryNew: DocFactory = () => entryDoc();
export const entryEdit: DocFactory = (id) => entryDoc(pick(revenueEntries(40), id));

/* ---------- reports ---------- */
const report = (title: L, desc: L, icon: 'pie' | 'list' | 'building' | 'tree', link: string) => ({ title, desc, icon, links: [{ label: ['عرض التقرير', 'Open report'] as L, link }] });
export const reportsHub = (): HubConfig => ({
  title: ['تقارير الإيرادات', 'Revenue reports'], desc: ['التقارير المتاحة على قيود الإيرادات المرحلة', 'Reports over transferred revenue'], crumbs: trail(here('التقارير', 'Reports')),
  actions: [{ label: ['العودة للإيرادات', 'Back to revenues'], icon: 'gauge', link: '/revenues/dashboard' }],
  cards: [
    report(['تقرير ملخص الإيرادات', 'Revenue summary'], ['ملخص حسب الحساب', 'Summary by account'], 'pie', '/revenues/reports/summary'),
    report(['تقرير تفصيلي', 'Detailed report'], ['كل القيود المرحلة', 'All transferred entries'], 'list', '/revenues/reports/detailed'),
    report(['الإيرادات حسب الفرع', 'By branch'], ['توزيع الإيرادات على الفروع', 'Split across branches'], 'building', '/revenues/reports/by-branch'),
    report(['الإيرادات حسب الحساب', 'By account'], ['توزيع على حسابات المستوى', 'Split by account level'], 'tree', '/revenues/reports/by-account'),
  ],
});

const reportActions = [PRINT, EXCEL, back('/revenues/reports', ['العودة للتقارير', 'Back to reports'])];
const accountField = { key: 'account', label: ['الحساب', 'Account'] as L, type: 'select' as const, options: accountOptions(all('كل الحسابات', 'All accounts'), 3), match: { key: 'code', op: 'eq' as const } };
const accountRows = () => revenueAccounts.map((a, i) => ({ id: i + 1, serial: i + 1, code: a.code, name: a.name, debit: 0, credit: a.balance, net: a.balance, entries: [42, 31, 9][i] ?? 5, percent: Math.round((a.balance / revenueAccounts.reduce((t, x) => t + x.balance, 0)) * 100) } as Row));
const accountCols = [
  { key: 'serial', label: ['#', '#'] as L, type: 'num' as const }, { key: 'code', label: ['كود الحساب', 'Code'] as L, type: 'num' as const }, { key: 'name', label: ['اسم الحساب', 'Account'] as L },
  { key: 'debit', label: ['إجمالي المدين', 'Debit'] as L, type: 'money' as const, total: true }, { key: 'credit', label: ['إجمالي الدائن', 'Credit'] as L, type: 'money' as const, total: true },
  { key: 'net', label: ['صافي الإيرادات', 'Net revenue'] as L, type: 'money' as const, total: true }, { key: 'entries', label: ['عدد القيود', 'Entries'] as L, type: 'num' as const },
];
export const summaryReport: PageFactory = () => ({
  title: ['ملخص الإيرادات المرحلة للحسابات', 'Transferred revenue summary'], crumbs: trail(C_REPORTS, here('الملخص', 'Summary')), actions: reportActions,
  filters: [fromField(), toField(), branchField(), accountField],
  stats: [{ label: ['صافي الإيرادات', 'Net revenue'], value: n(sum(accountRows(), 'net')), icon: 'coins' }, { label: ['عدد القيود', 'Entries'], value: sum(accountRows(), 'entries'), icon: 'journal', tone: 'info' }],
  sections: [{ title: ['ملخص حسب الحساب', 'By account'], rows: accountRows(), columns: accountCols, empty: ['لا توجد بيانات', 'No data'] }],
});
export const detailedReport: PageFactory = () => ({
  title: ['تفاصيل قيود الإيرادات المرحلة', 'Transferred revenue entries'], crumbs: trail(C_REPORTS, here('تفصيلي', 'Detailed')), actions: [PRINT, EXCEL, PDF, back('/revenues/reports', ['العودة للتقارير', 'Back to reports'])],
  filters: [{ key: 'account', label: ['الحساب', 'Account'], type: 'select', options: [{ value: '', label: ['كل الحسابات', 'All accounts'] }] }, fromField(), toField(), branchField()],
  sections: [{ rows: posted(), empty: ['لا توجد قيود', 'No entries'], columns: [...entryColumns, { key: 'ref', label: ['رقم المرجع', 'Reference'], type: 'num' }, { key: 'branch', label: ['الفرع', 'Branch'] }, { key: 'debit', label: ['مدين', 'Debit'], type: 'money', total: true }, { key: 'credit', label: ['دائن', 'Credit'], type: 'money', total: true }] }],
});
export const branchReport: PageFactory = () => {
  const values = byBranch(posted()), all_ = values.reduce((a, b) => a + b, 0);
  const rows = BRANCHES.map((b, i) => ({ id: i + 1, serial: i + 1, name: b, debit: values[i], credit: values[i], net: values[i], entries: posted().filter((r) => r['branchKey'] === b[1]).length, percent: Math.round((values[i] / all_) * 100) } as Row));
  return {
    title: ['توزيع الإيرادات المرحلة على الفروع', 'Revenue by branch'], crumbs: trail(C_REPORTS, here('حسب الفرع', 'By branch')), actions: reportActions,
    filters: [fromField(), toField()],
    chart: { title: ['توزيع الإيرادات حسب الفرع', 'Revenue by branch'], series: BRANCHES.map((b, i) => ({ label: b, a: values[i] })) },
    sections: [{ title: ['تفاصيل الإيرادات حسب الفرع', 'Branch details'], rows, columns: [accountCols[0], { key: 'name', label: ['اسم الفرع', 'Branch'] }, ...accountCols.slice(3), { key: 'percent', label: ['النسبة', 'Share'], type: 'progress' }] }],
  };
};
export const accountReport: PageFactory = () => ({
  title: ['توزيع الإيرادات على حسابات المستوى', 'Revenue by account'], crumbs: trail(C_REPORTS, here('حسب الحساب', 'By account')), actions: reportActions,
  filters: [fromField(), toField(), branchField(), { key: 'level', label: ['مستوى الحساب', 'Account level'], type: 'select', options: opts(['3', 'المستوى 3', 'Level 3'], ['2', 'المستوى 2', 'Level 2']), value: '3' }],
  chart: { title: ['الإيرادات حسب الحساب', 'By account'], series: revenueAccounts.map((a) => ({ label: a.name, a: a.balance })) },
  sections: [{ title: ['تفاصيل الإيرادات حسب الحساب', 'Account details'], rows: accountRows(), columns: [...accountCols, { key: 'percent', label: ['النسبة', 'Share'], type: 'progress' }] }],
});

/* ---------- Oracle ---------- */
export const oracleSync: PageFactory = () => {
  const portfolios = Array.from({ length: 9 }, (_, i) => ({ id: 5200 - i, serial: i + 1, portfolio: `HF-${9100 - i}`, date: `2026-12-${String(23 - i).padStart(2, '0')}`, total: 8200 + i * 1730, operations: 14 + i * 3, status: i < 3 ? 'pending' : 'success', entry: i < 3 ? '—' : `REV-2026-${480 - i}` } as Row));
  const sync: (r: Row) => Row = (r) => ({ ...r, status: 'success', entry: `REV-2026-${490 - Number(r['serial'])}` });
  return {
    title: ['مزامنة الحافظات من نظام الشهادات (Oracle)', 'Portfolio sync from Oracle'], crumbs: trail(here('مزامنة Oracle', 'Oracle sync')),
    actions: [{ label: ['جلب الحافظات', 'Fetch portfolios'], icon: 'download', kind: 'primary', toast: ['تمت محاكاة الجلب، لا يوجد اتصال فعلي', 'Simulated fetch, no real connection'] }, { label: ['مزامنة كل الحافظات للفترة', 'Sync the whole period'], icon: 'refresh', confirm: ['مزامنة جميع الحافظات للفترة المحددة؟', 'Sync every portfolio in the period?'] }, { label: ['ربط الحسابات', 'Account mapping'], icon: 'link', link: '/revenues/account-mapping' }],
    info: [{ title: ['معلومات الاتصال', 'Connection'], items: [{ label: ['النظام', 'System'], value: ['نظام الشهادات', 'Certificates system'] }, { label: ['الحالة', 'Status'], value: ['نسخة تجريبية بدون اتصال', 'Mock, not connected'] }, { label: ['آخر مزامنة', 'Last sync'], value: '2026-12-23', type: 'num' }] }],
    stats: [{ label: ['حافظات متزامنة', 'Synced'], value: count(portfolios, 'status', 'success'), icon: 'checkCircle', tone: 'info' }, { label: ['في الانتظار', 'Pending'], value: count(portfolios, 'status', 'pending'), icon: 'clock', tone: 'warn' }, { label: ['إجمالي المبالغ', 'Total'], value: n(sum(portfolios, 'total')), icon: 'cash' }],
    filters: [{ key: 'sort', label: ['ترتيب حسب', 'Sort by'], type: 'select', value: 'date', options: [{ value: 'date', label: ['التاريخ', 'Date'] }, { value: 'amount', label: ['المبلغ', 'Amount'] }] }, searchField(['رقم الحافظة', 'Portfolio number'], ['رقم الحافظة...', 'Portfolio number...']), fromField(), toField()],
    sections: [
      { title: ['الحافظات المتاحة', 'Available portfolios'], rows: portfolios, selectable: true, bulk: [{ label: ['مزامنة المحدد', 'Sync selected'], apply: sync }], columns: [{ key: 'serial', label: ['#', '#'], type: 'num' }, { key: 'id', label: ['معرف الحافظة', 'ID'], type: 'num' }, { key: 'portfolio', label: ['رقم الحافظة', 'Portfolio'], type: 'num' }, { key: 'date', label: ['التاريخ', 'Date'], type: 'date' }, { key: 'total', label: ['الإجمالي', 'Total'], type: 'money', total: true }, { key: 'operations', label: ['عدد المعاملات', 'Items'], type: 'num' }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }, { key: 'entry', label: ['قيد الإيرادات', 'Revenue entry'], type: 'num' }],
        rowActions: [{ label: ['مزامنة', 'Sync'], icon: 'refresh', visible: (r) => r['status'] === 'pending', apply: sync }, { label: ['حذف', 'Delete'], icon: 'trash', danger: true, confirm: ['حذف هذه الحافظة؟', 'Delete this portfolio?'], apply: () => null }] },
      { title: ['سجلات المزامنة الأخيرة', 'Recent sync log'], rows: [['2026-12-23 09:14', 'success', 6], ['2026-12-22 09:05', 'success', 4], ['2026-12-21 16:40', 'failed', 0]].map(([at, status, items], i) => ({ id: i + 1, at: String(at), status: String(status), items: Number(items), user: USERS[i] })), columns: [{ key: 'at', label: ['التاريخ', 'When'], type: 'date' }, { key: 'status', label: ['النتيجة', 'Result'], type: 'status' }, { key: 'items', label: ['عدد الحافظات', 'Portfolios'], type: 'num' }, { key: 'user', label: ['بواسطة', 'By'] }] },
    ],
  };
};

const mappings = (): Row[] => revenueAccounts.concat(revenueAccounts).map((a, i) => ({ id: i + 1, oracle: String(7001 + i), oracleName: [`${a.name[0]} - ${i < 3 ? 'نقدي' : 'شيكات'}`, `${a.name[1]} - ${i < 3 ? 'cash' : 'checks'}`] as L, code: a.code, name: a.name, type: ['إيرادات', 'Revenue'] as L, status: i === 5 ? 'inactive' : 'active', user: USERS[i % 3], created: `2026-0${i + 1}-12` }));
export const mappingList: PageFactory = () => ({
  title: ['ربط الحسابات', 'Account mapping'], desc: ['ربط أكواد برنامج الشهادات بشجرة الحسابات', 'Map certificate-system codes to the chart of accounts'], crumbs: trail(here('ربط الحسابات', 'Mapping')),
  actions: [{ label: ['إضافة ربط جديد', 'New mapping'], icon: 'plus', kind: 'primary', link: '/revenues/account-mapping/add' }],
  filters: [searchField(['البحث', 'Search'], ['الكود أو اسم الحساب...', 'Code or name...']), statusField(['الحالة', 'Status'], [['active', 'نشط', 'Active'], ['inactive', 'غير نشط', 'Inactive']])],
  sections: [{ rows: mappings(), columns: [{ key: 'oracle', label: ['الكود (Oracle)', 'Oracle code'], type: 'num' }, { key: 'oracleName', label: ['اسم الحساب (Oracle)', 'Oracle name'] }, { key: 'code', label: ['كود الحساب (ERP)', 'ERP code'], type: 'num' }, { key: 'name', label: ['اسم الحساب (ERP)', 'ERP name'] }, { key: 'type', label: ['نوع الحساب', 'Type'] }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }, { key: 'user', label: ['أنشأ بواسطة', 'By'] }, { key: 'created', label: ['تاريخ الإنشاء', 'Created'], type: 'date' }],
    rowActions: [{ label: ['تعديل', 'Edit'], icon: 'edit', link: (r) => `/revenues/account-mapping/${r.id}/edit` }, { label: ['حذف', 'Delete'], icon: 'trash', danger: true, confirm: ['حذف هذا الربط؟', 'Delete this mapping?'], apply: () => null }] }],
});
const mappingForm = (e?: Row): ReturnType<PageFactory> => ({
  title: e ? ['تعديل الربط', 'Edit mapping'] : ['إضافة ربط جديد', 'New mapping'], crumbs: trail({ label: ['ربط الحسابات', 'Mapping'], link: '/revenues/account-mapping' }, e ? here('تعديل', 'Edit') : here('إضافة', 'New')), actions: [back('/revenues/account-mapping')],
  form: { blocks: [{ fields: [
    { key: 'oracle', label: ['كود الحساب في برنامج الشهادات (Oracle)', 'Oracle code'], type: 'text', required: true, value: e ? String(e['oracle']) : '' },
    { key: 'oracleName', label: ['اسم الحساب في برنامج الشهادات', 'Oracle name'], type: 'text', value: e ? (e['oracleName'] as L)[0] : '' },
    { key: 'account', label: ['الحساب في شجرة الحسابات (ERP)', 'ERP account'], type: 'select', required: true, value: e ? String(e['code']) : '', options: accountOptions(all('-- اختر الحساب --', '-- Account --'), 3) },
    { key: 'active', label: ['نشط', 'Active'], type: 'checkbox', value: e ? e['status'] === 'active' : true },
    { key: 'description', label: ['الوصف (اختياري)', 'Description (optional)'], type: 'textarea' },
  ] }], submit: { label: e ? ['تحديث', 'Update'] : ['حفظ', 'Save'], link: '/revenues/account-mapping' }, reset: true },
});
export const mappingNew: PageFactory = () => mappingForm();
export const mappingEdit: PageFactory = (id) => mappingForm(pick(mappings(), id));
