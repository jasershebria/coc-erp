/** Remaining accounting screens of the old system: budget lists, fiscal-year closing, archive, monthly data and data tools. */
import { L } from '../../../core/i18n';
import { PageConfig, PageFactory } from '../models/config';
import { Row } from '../models/page.models';
import { HubConfig } from '../components/hub-page';
import { ACCOUNTS, BRANCHES, MONTHS, accountOptions, all, budgetLines, budgets, day, fiscalYears, journalEntries } from '../../../shared/mock-data/accounting';
import { n, pick, sum } from '../../../shared/mock-data/payables';
import { add, check, choose, col, del, doIt, edit, formPage, req, sel, stat, sum$, view } from '../../../shared/kit';
import { C_BUDGETS, C_FISCAL, EXCEL, PDF, PRINT, back, crumbs, fromField, here, searchField, statusField, toField, yearField } from './common';

const accounts = accountOptions(all('-- اختر الحساب --', '-- Account --'), 3);
const yearOptions = choose(['2027', '2026', '2025', '2024'], ['-- اختر السنة --', '-- Year --']);
const monthOptions = choose(MONTHS, ['-- اختر الشهر --', '-- Month --']);
const branchChoice = choose(BRANCHES, ['-- اختر الفرع --', '-- Branch --']);
const C_ARCHIVE = { label: ['الأرشيف والبيانات', 'Archive and data'] as L, link: '/accounting/archive' };
const trail = (ar: string, en: string) => crumbs(C_ARCHIVE, here(ar, en));
const ENTRY_COLUMNS = [col('number', 'رقم القيد', 'Entry', 'num'), col('date', 'التاريخ', 'Date', 'date'), col('description', 'الوصف', 'Description'), col('source', 'المصدر', 'Source'), sum$('debit', 'مدين', 'Debit'), sum$('credit', 'دائن', 'Credit'), col('status', 'الحالة', 'Status', 'status')];
const REPORTS: L[] = [['ميزان المراجعة', 'Trial balance'], ['قائمة الدخل', 'Income statement'], ['المركز المالي', 'Balance sheet'], ['التدفقات النقدية', 'Cash flow']];
const reportRows = (year = '2025'): Row[] => REPORTS.map((name, i) => ({ id: i + 1, name, year, created: `${year}-12-31`, size: `${120 + i * 38} KB` }));
const reportColumns = [col('name', 'اسم التقرير', 'Report'), col('year', 'السنة المالية', 'Year', 'num'), col('created', 'تاريخ الإنشاء', 'Created', 'date'), col('size', 'الحجم', 'Size', 'num')];
const download = { label: ['تحميل', 'Download'] as L, icon: 'download' as const, apply: (r: Row) => r };

/* ---------- budgets ---------- */
const budgetRows = (): Row[] => BRANCHES.flatMap((branch, b) => budgetLines().slice(0, 4).map((l, i) => {
  const budget = Math.round(Number(l['budget']) / (b + 1)), spent = Math.round(budget * [0.45, 0.82, 1.08, 0.3][i]);
  return { id: b * 10 + i + 1, account: l['name'], branch, year: '2026', month: MONTHS[11], budget, spent, left: budget - spent, rate: `${Math.round((spent / budget) * 100)}%`, progress: Math.min(100, Math.round((spent / budget) * 100)) } as Row;
}));
const budgetColumns = [col('account', 'الحساب', 'Account'), col('branch', 'الفرع', 'Branch'), col('year', 'السنة', 'Year', 'num'), col('month', 'الشهر', 'Month'), sum$('budget', 'المبلغ المتوقع', 'Expected')];
export const accountBudgetList: PageFactory = () => ({
  title: ['قائمة الموازنات التقديرية', 'Account budgets'], crumbs: crumbs(C_BUDGETS, here('موازنات الحسابات', 'By account')),
  actions: [add('إدخال موازنة تقديرية', 'New account budget', '/accounting/budgets/accounts/add'), EXCEL, PRINT],
  sections: [{ rows: budgetRows(), columns: budgetColumns, rowActions: [del()] }],
});
export const accountBudgetNew: PageFactory = () => formPage({
  title: ['إدخال موازنة تقديرية', 'New account budget'], crumbs: crumbs(C_BUDGETS, here('إدخال', 'New')), back: '/accounting/budgets/accounts',
  blocks: [[['بيانات الموازنة', 'Budget'], [sel('account', 'الحساب', 'Account', accounts, { required: true }), sel('branch', 'الفرع', 'Branch', branchChoice, { required: true }), sel('year', 'السنة', 'Year', yearOptions, { required: true }), sel('month', 'الشهر', 'Month', monthOptions, { required: true }), req('amount', 'المبلغ المتوقع', 'Expected amount', 'number')]]],
});
export const actualComparison: PageFactory = () => {
  const rows = budgetRows();
  return {
    title: ['مقارنة الفعلي بالموازنة التقديرية', 'Actual vs budget by branch'], crumbs: crumbs(C_BUDGETS, here('الفعلي مقابل الموازنة', 'Actual vs budget')), actions: [EXCEL, PDF, PRINT],
    stats: [stat('مبلغ الموازنة', 'Budget', n(sum(rows, 'budget')), 'wallet'), stat('ما تم صرفه', 'Spent', n(sum(rows, 'spent')), 'cash', 'warn'), stat('المتبقي', 'Remaining', n(sum(rows, 'left')), 'trend', 'info')],
    filters: [sel('budget', 'الموازنة', 'Budget', choose(budgets().map((b) => b['name'] as L), ['-- اختر الموازنة --', '-- Budget --'])), fromField('none'), toField('none'), sel('group', 'مجموعة الحسابات', 'Account group', choose([['1 - الأصول', '1 - Assets'], ['3 - المصروفات', '3 - Expenses'], ['4 - الإيرادات', '4 - Revenue']], ['جميع المجموعات', 'All groups']))],
    sections: [{ rows, columns: [col('account', 'الحساب', 'Account'), col('branch', 'الفرع', 'Branch'), sum$('budget', 'مبلغ الموازنة', 'Budget'), sum$('spent', 'ما تم صرفه', 'Spent'), sum$('left', 'المتبقي', 'Remaining'), col('rate', 'التنفيذ', 'Execution', 'num'), col('progress', 'شريط التقدم', 'Progress', 'progress')] }],
  };
};
export const branchSummary: PageFactory = () => {
  const rows: Row[] = BRANCHES.map((branch, i) => { const debit = 420000 - i * 90000, credit = 510000 - i * 120000; return { id: i + 1, branch, entries: 64 - i * 17, debit, credit, net: credit - debit }; });
  return {
    title: ['تقرير ملخص حسب الفرع', 'Summary by branch'], crumbs: crumbs({ label: ['التقارير المحاسبية', 'Accounting reports'], link: '/accounting/reports' }, here('ملخص الفروع', 'By branch')), actions: [EXCEL, PDF, PRINT],
    filters: [fromField('none'), toField('none')],
    chart: { title: ['صافي كل فرع', 'Net by branch'], series: rows.map((r) => ({ label: r['branch'] as L, a: Number(r['net']) })) },
    sections: [{ rows, columns: [col('branch', 'الفرع', 'Branch'), col('entries', 'عدد القيود', 'Entries', 'num'), sum$('debit', 'مدين', 'Debit'), sum$('credit', 'دائن', 'Credit'), sum$('net', 'الصافي', 'Net')] }],
  };
};

/* ---------- fiscal-year closing ---------- */
export const reopenConfirm: PageFactory = (id) => {
  const y = pick(fiscalYears(), id);
  return {
    ...formPage({ title: ['تأكيد إعادة فتح السنة المالية', 'Confirm reopening'], desc: y['name'] as L, crumbs: crumbs(C_FISCAL, here('إعادة فتح', 'Reopen')), back: `/accounting/fiscal-years/${y.id}`, submit: ['إعادة فتح السنة', 'Reopen year'],
      blocks: [[['التأكيد', 'Confirmation'], [req('reason', 'سبب إعادة الفتح', 'Reason', 'textarea'), req('confirm', 'أؤكد إعادة فتح السنة المالية', 'I confirm reopening', 'checkbox')]]] }),
    notices: [{ kind: 'warn', lines: [['إعادة الفتح تسمح بإضافة وتعديل القيود في هذه السنة', 'Reopening allows entries to be added and edited'], ['يجب إعادة الإقفال بعد الانتهاء', 'Close the year again when finished']] }],
  };
};
export const closeProcess: PageFactory = (id) => {
  const y = pick(fiscalYears(), id);
  return {
    ...formPage({ title: ['إقفال السنة المالية', 'Close fiscal year'], desc: y['name'] as L, crumbs: crumbs(C_FISCAL, here('عملية الإقفال', 'Closing process')), back: `/accounting/fiscal-years/${y.id}`, submit: ['إقفال السنة', 'Close year'],
      blocks: [[['تأكيد الإقفال', 'Confirm'], [req('confirm', 'هل أنت متأكد من إقفال السنة المالية', 'I am sure I want to close the year', 'checkbox')]]] }),
    notices: [
      { kind: 'danger', title: ['مشاكل تمنع الإقفال', 'Blocking problems'], lines: [['لا توجد مشاكل تمنع الإقفال', 'Nothing blocks closing']] },
      { kind: 'warn', title: ['تحذيرات', 'Warnings'], lines: [['يوجد قيود غير مرحلة في ديسمبر', 'Unposted entries exist in December']] },
      { kind: 'info', title: ['خطوات عملية الإقفال', 'Closing steps'], lines: [['1. إقفال الحسابات المؤقتة', '1. Close temporary accounts'], ['2. إقفال الأرصدة الدائمة', '2. Close permanent balances'], ['3. إنشاء السنة المالية الجديدة', '3. Create the new year'], ['4. قيود الافتتاح', '4. Opening entries'], ['5. أرشفة التقارير', '5. Archive reports']] },
    ],
    info: [{ title: ['معلومات السنة المالية', 'Fiscal year'], items: [{ label: ['السنة', 'Year'], value: String(y['year']), type: 'num' }, { label: ['الفترة', 'Range'], value: String(y['span']), type: 'num' }, { label: ['الحالة', 'Status'], value: String(y['status']), type: 'status' }] }],
    sections: [{ title: ['معاينة إقفال الفروع', 'Branch preview'], rows: BRANCHES.map((branch, i) => ({ id: i + 1, branch, revenue: 900000 - i * 210000, expense: 640000 - i * 150000, net: 260000 - i * 60000 })), columns: [col('branch', 'الفرع', 'Branch'), sum$('revenue', 'الإيرادات', 'Revenue'), sum$('expense', 'المصروفات', 'Expenses'), sum$('net', 'صافي الربح', 'Net')] }],
  };
};

/* ---------- archive and data tools ---------- */
const hubCard = (ar: string, en: string, dar: string, den: string, icon: HubConfig['cards'][number]['icon'], link: string) => ({ title: [ar, en] as L, desc: [dar, den] as L, icon, links: [{ label: ['فتح', 'Open'] as L, link }] });
export const archiveHub = (): HubConfig => ({
  title: ['لوحة البيانات الموحدة', 'Archive and data'], desc: ['الأرشيف والتقارير التاريخية وأدوات البيانات', 'Archive, historical reports and data tools'], crumbs: crumbs(here('الأرشيف والبيانات', 'Archive and data')), actions: [],
  stats: [stat('السنوات المالية', 'Fiscal years', fiscalYears().length, 'calendar'), stat('قيود مؤرشفة', 'Archived entries', 1240, 'archive', 'violet'), stat('تقارير تاريخية', 'Historical reports', 8, 'file', 'info')],
  cards: [
    hubCard('لوحة الأرشيف', 'Archive dashboard', 'السنوات المؤرشفة وبياناتها', 'Archived years and their data', 'archive', '/accounting/archive/dashboard'),
    hubCard('أرشفة القيود', 'Archive entries', 'معاينة وتنفيذ الأرشفة', 'Preview and run archiving', 'folder', '/accounting/archive/entries'),
    hubCard('البحث المتقدم', 'Advanced search', 'بحث في كل البيانات', 'Search all data', 'search', '/accounting/archive/search'),
    hubCard('تحليلات البيانات', 'Analytics', 'اتجاهات وحسابات الأكثر نشاطاً', 'Trends and busiest accounts', 'chart', '/accounting/archive/analytics'),
    hubCard('تنظيم التقارير', 'Organise reports', 'التقارير حسب النوع', 'Reports by type', 'layers', '/accounting/archive/organize'),
    hubCard('تصدير البيانات', 'Export data', 'تصدير سنة مالية كاملة', 'Export a fiscal year', 'download', '/accounting/archive/export'),
    hubCard('البيانات المالية الشهرية', 'Monthly figures', 'إدخال ومقارنة بيانات الشهور', 'Enter and compare months', 'table', '/accounting/monthly-data'),
  ],
});
const yearRows = (): Row[] => fiscalYears().map((y, i) => ({ ...y, entries: [1045, 980, 860][i] ?? 500, reports: 8 - i * 2, archivedAt: i ? `${y['year']}-12-31` : '—' }));
const yearData = (r: Row) => `/accounting/archive/years/${r.id}`;
export const archiveDashboard: PageFactory = () => ({
  title: ['لوحة الأرشيف', 'Archive dashboard'], crumbs: trail('لوحة الأرشيف', 'Archive'), actions: [add('أرشفة القيود', 'Archive entries', '/accounting/archive/entries'), { label: ['بحث في الأرشيف', 'Search the archive'], icon: 'search', link: '/accounting/archive/years/2/search' }],
  stats: [stat('السنوات', 'Years', yearRows().length, 'calendar'), stat('القيود', 'Entries', n(sum(yearRows(), 'entries')), 'journal', 'info'), stat('التقارير', 'Reports', sum(yearRows(), 'reports'), 'file', 'violet')],
  sections: [{ rows: yearRows(), columns: [col('name', 'السنة المالية', 'Fiscal year', undefined, yearData), col('span', 'الفترة', 'Range', 'date'), col('entries', 'عدد القيود', 'Entries', 'num'), col('reports', 'التقارير', 'Reports', 'num'), col('archivedAt', 'تاريخ الأرشفة', 'Archived', 'date'), col('status', 'الحالة', 'Status', 'status')], rowActions: [view(yearData)] }],
});
export const archiveYear: PageFactory = (id) => {
  const y = pick(yearRows(), id), base = yearData(y);
  return {
    title: y['name'] as L, desc: ['بيانات السنة المالية المؤرشفة', 'Archived fiscal-year data'], crumbs: trail('بيانات السنة', 'Year data'),
    actions: [{ label: ['القيود', 'Entries'], icon: 'journal', kind: 'primary', link: `${base}/journal` }, { label: ['المعاملات', 'Transactions'], icon: 'swap', link: `${base}/transactions` }, { label: ['التقارير', 'Reports'], icon: 'file', link: `${base}/reports` }, { label: ['بحث', 'Search'], icon: 'search', link: `${base}/search` }, back('/accounting/archive/dashboard')],
    stats: [stat('القيود', 'Entries', n(Number(y['entries'])), 'journal'), stat('التقارير', 'Reports', Number(y['reports']), 'file', 'violet'), stat('الفترات', 'Periods', 12, 'calendar', 'info')],
    info: [{ title: ['معلومات السنة', 'Details'], items: [{ label: ['الشركة', 'Company'], value: y['company'] as L }, { label: ['الفترة', 'Range'], value: String(y['span']), type: 'num' }, { label: ['الحالة', 'Status'], value: String(y['status']), type: 'status' }] }],
  };
};
const archivePage = (title: L, id: string | undefined, rest: Partial<PageConfig>): PageConfig => {
  const y = pick(yearRows(), id);
  return { title, desc: y['name'] as L, crumbs: crumbs(C_ARCHIVE, { label: y['name'] as L, link: yearData(y) }, { label: title }), actions: [EXCEL, PRINT, back(yearData(y), ['العودة للسنة', 'Back to year'])], ...rest };
};
export const archiveJournal: PageFactory = (id) => archivePage(['القيود الأرشيفية', 'Archived entries'], id, {
  filters: [searchField(), statusField(['الحالة', 'Status'], [['posted', 'مرحل', 'Posted'], ['draft', 'غير مرحل', 'Unposted']]), fromField(), toField()],
  sections: [{ rows: journalEntries(20), columns: ENTRY_COLUMNS }],
});
export const archiveTransactions: PageFactory = (id) => archivePage(['المعاملات الأرشيفية', 'Archived transactions'], id, {
  filters: [searchField(), fromField(), toField()],
  sections: [{ rows: journalEntries(16).map((e, i) => ({ ...e, account: ACCOUNTS.filter((a) => a.level === 3)[i % 8].name })), columns: [col('date', 'التاريخ', 'Date', 'date'), col('number', 'رقم القيد', 'Entry', 'num'), col('account', 'الحساب', 'Account'), col('description', 'الوصف', 'Description'), sum$('debit', 'مدين', 'Debit'), sum$('credit', 'دائن', 'Credit')] }],
});
export const archiveReports: PageFactory = (id) => archivePage(['التقارير الأرشيفية', 'Archived reports'], id, {
  filters: [searchField()], sections: [{ rows: reportRows(String(pick(yearRows(), id)['year'])), columns: reportColumns, rowActions: [download] }],
});
const searchSections = (): PageConfig['sections'] => [
  { title: ['القيود اليومية', 'Journal entries'], rows: journalEntries(8), columns: ENTRY_COLUMNS, empty: ['لم يتم العثور على نتائج', 'No results'] },
  { title: ['التقارير التاريخية', 'Historical reports'], rows: reportRows(), columns: reportColumns, empty: ['لم يتم العثور على نتائج', 'No results'] },
  { title: ['الحسابات', 'Accounts'], rows: ACCOUNTS.filter((a) => a.level === 3).map((a) => ({ id: a.code, code: a.code, name: a.name, balance: a.balance })), columns: [col('code', 'الكود', 'Code', 'num'), col('name', 'اسم الحساب', 'Account'), col('balance', 'الرصيد', 'Balance', 'money')] },
];
export const archiveSearch: PageFactory = (id) => archivePage(['البحث في الأرشيف', 'Search the archive'], id, { filters: [searchField(['كلمة البحث', 'Keyword'])], applyLabel: ['بحث', 'Search'], sections: searchSections() });
export const advancedSearch: PageFactory = () => ({
  title: ['البحث المتقدم', 'Advanced search'], crumbs: trail('البحث المتقدم', 'Advanced search'), actions: [EXCEL],
  filterTitle: ['فلاتر البحث', 'Search filters'], applyLabel: ['بحث', 'Search'],
  filters: [searchField(['كلمة البحث', 'Keyword']), yearField('year'), sel('kind', 'نوع البيانات', 'Data type', choose([['القيود اليومية', 'Journal entries'], ['التقارير التاريخية', 'Historical reports'], ['القيود الأرشيفية', 'Archived entries'], ['الحسابات', 'Accounts']], ['كل البيانات', 'All data']))],
  sections: searchSections(),
});
export const archiveEntries: PageFactory = () => {
  const rows = journalEntries(40);
  const sources: Row[] = [['مانيوال', 'Manual'], ['المدفوعات', 'Payments'], ['الإيرادات', 'Revenues'], ['الأصول', 'Assets']].map(([ar, en], i) => ({ id: i + 1, source: [ar, en] as L, count: [420, 310, 180, 135][i], amount: [2400000, 1850000, 990000, 310000][i] }));
  return {
    title: ['أرشفة القيود', 'Archive entries'], crumbs: trail('أرشفة القيود', 'Archive entries'), actions: [doIt('تنفيذ الأرشفة', 'Run archiving', 'archive'), back('/accounting/archive')],
    notices: [
      { kind: 'ok', title: ['جاهز للأرشفة', 'Ready to archive'], lines: [['ما سيحدث عند الأرشفة: نقل قيود السنة المقفلة إلى الأرشيف', 'Entries of the closed year move to the archive'], ['ما لن يحدث: لن تُحذف أي بيانات أو أرصدة', 'No data or balances are deleted']] },
    ],
    filters: [yearField('year')],
    stats: [stat('عدد القيود', 'Entries', n(sum(sources, 'count')), 'journal'), stat('إجمالي المدين', 'Total debit', n(sum(rows, 'debit')), 'trend', 'info'), stat('إجمالي الدائن', 'Total credit', n(sum(rows, 'credit')), 'down', 'warn')],
    sections: [{ title: ['القيود حسب المصدر', 'Entries by source'], rows: sources, columns: [col('source', 'المصدر', 'Source'), col('count', 'عدد القيود', 'Entries', 'num'), sum$('amount', 'المبلغ', 'Amount')] }],
  };
};
export const organizeReports: PageFactory = () => ({
  title: ['تنظيم التقارير', 'Organise reports'], crumbs: trail('تنظيم التقارير', 'Organise reports'), actions: [doIt('إعادة تنظيم التقارير', 'Reorganise reports', 'refresh'), back('/accounting/archive')],
  notices: [{ kind: 'ok', lines: [['التقارير منظمة بشكل جيد', 'Reports are well organised']] }],
  stats: [stat('تقارير السنة الحالية', 'This year', 4, 'file'), stat('إجمالي التقارير', 'All reports', 12, 'layers', 'violet')],
  sections: [{ title: ['التقارير حسب النوع', 'Reports by type'], rows: REPORTS.map((name, i) => ({ id: i + 1, name, count: 3, last: `2025-12-3${i % 2}` })), columns: [col('name', 'نوع التقرير', 'Type'), col('count', 'العدد', 'Count', 'num'), col('last', 'آخر تقرير', 'Latest', 'date')] }],
});
export const exportData: PageFactory = () => ({
  ...formPage({ title: ['تصدير البيانات', 'Export data'], crumbs: trail('تصدير البيانات', 'Export data'), back: '/accounting/archive', submit: ['تنفيذ التصدير', 'Run export'],
    blocks: [[['خيارات التصدير', 'Options'], [sel('year', 'السنة المالية', 'Fiscal year', yearOptions, { required: true }), sel('format', 'صيغة الملف', 'Format', choose(['Excel', 'CSV', 'PDF', 'JSON'])), check('journal', 'القيود اليومية', 'Journal entries'), check('accounts', 'الحسابات', 'Accounts'), check('reports', 'التقارير التاريخية', 'Historical reports')]]] }),
  notices: [{ kind: 'info', title: ['معلومات مهمة', 'Notes'], lines: [['أنواع التصدير المتاحة: Excel و CSV و PDF و JSON', 'Formats: Excel, CSV, PDF and JSON'], ['قد يستغرق تصدير سنة كاملة بعض الوقت', 'Exporting a full year can take a while']] }],
});
export const dataAnalytics: PageFactory = () => ({
  title: ['تحليلات البيانات', 'Data analytics'], crumbs: trail('تحليلات البيانات', 'Analytics'), actions: [EXCEL, PRINT],
  filterTitle: ['اختيار السنة المالية', 'Fiscal year'], filters: [yearField('none')],
  stats: [stat('القيود اليومية', 'Journal entries', 1045, 'journal'), stat('الحسابات', 'Accounts', ACCOUNTS.length, 'tree', 'info'), stat('التقارير التاريخية', 'Historical reports', 8, 'file', 'violet')],
  chart: { title: ['القيود الشهرية', 'Entries per month'], series: MONTHS.map((m, i) => ({ label: m, a: 60 + ((i * 37) % 55) })) },
  sections: [{ title: ['الحسابات الأكثر نشاطاً', 'Busiest accounts'], rows: ACCOUNTS.filter((a) => a.level === 3).slice(0, 8).map((a, i) => ({ id: a.code, name: a.name, code: a.code, balance: a.balance, count: 140 - i * 13 })), columns: [col('name', 'اسم الحساب', 'Account'), col('code', 'الكود', 'Code', 'num'), col('balance', 'الرصيد', 'Balance', 'money'), col('count', 'عدد القيود', 'Entries', 'num')] }],
});

/* ---------- monthly financial figures ---------- */
const monthlyRows = (): Row[] => ACCOUNTS.filter((a) => a.level === 3).slice(0, 8).map((a, i) => ({ id: i + 1, year: '2026', month: MONTHS[11], monthKey: '12', branch: BRANCHES[i % 3], branchKey: BRANCHES[i % 3][1], account: a.name, current: 84000 + i * 7300, first: 76000 + i * 6100, second: 69000 + i * 5400, change: `${(((84000 + i * 7300) / (76000 + i * 6100) - 1) * 100).toFixed(1)}%` }));
const monthlyFields = (row?: Row) => [
  sel('year', 'السنة المالية', 'Fiscal year', yearOptions, { required: true, value: row ? '2026' : '' }), sel('month', 'الشهر', 'Month', monthOptions, { required: true, value: row ? 'December' : '' }),
  sel('branch', 'الفرع', 'Branch', branchChoice, { required: true, value: row ? String((row['branch'] as L)[1]) : '' }), sel('account', 'الحساب', 'Account', accounts, { required: true }),
  req('current', 'السنة الحالية', 'Current year', 'number', { value: row ? String(row['current']) : '' }), req('first', 'السنة السابقة الأولى', 'Previous year', 'number', { value: row ? String(row['first']) : '' }), req('second', 'السنة السابقة الثانية', 'Two years ago', 'number', { value: row ? String(row['second']) : '' }),
];
const C_MONTHLY = { label: ['البيانات المالية الشهرية', 'Monthly figures'] as L, link: '/accounting/monthly-data' };
export const monthlyData: PageFactory = () => ({
  title: ['البيانات المالية الشهرية', 'Monthly figures'], crumbs: crumbs(C_ARCHIVE, here('البيانات الشهرية', 'Monthly')),
  actions: [add('إضافة بيانات', 'Add figures', '/accounting/monthly-data/new'), { label: ['التقرير', 'Report'], icon: 'chart', link: '/accounting/monthly-data/report' }, { label: ['تحديث جماعي', 'Bulk update'], icon: 'listCheck', link: '/accounting/monthly-data/bulk' }, EXCEL, PRINT],
  filters: [yearField('year'), sel('month', 'الشهر', 'Month', [all('كل الشهور', 'All months'), ...MONTHS.map((m, i) => ({ value: String(i + 1), label: m }))], { match: { key: 'monthKey', op: 'eq' } }), sel('branch', 'الفرع', 'Branch', [all('كل الفروع', 'All branches'), ...BRANCHES.map((b) => ({ value: b[1], label: b }))], { match: { key: 'branchKey', op: 'eq' } })],
  sections: [{ rows: monthlyRows(), empty: ['لا توجد بيانات', 'No data'], columns: [col('year', 'السنة المالية', 'Year', 'num'), col('month', 'الشهر', 'Month'), col('branch', 'الفرع', 'Branch'), col('account', 'الحساب', 'Account'), sum$('current', 'السنة الحالية', 'Current'), sum$('first', 'السنة السابقة الأولى', 'Previous'), sum$('second', 'السنة السابقة الثانية', 'Two years ago'), col('change', 'نسبة التغيير', 'Change', 'num')], rowActions: [edit((r) => `/accounting/monthly-data/${r.id}/edit`), del()] }],
});
export const monthlyNew: PageFactory = () => formPage({ title: ['إضافة بيانات شهرية', 'Add monthly figures'], crumbs: crumbs(C_MONTHLY, here('إضافة', 'New')), back: '/accounting/monthly-data', blocks: [[['البيانات', 'Figures'], monthlyFields()]] });
export const monthlyEdit: PageFactory = (id) => formPage({ title: ['تعديل البيانات الشهرية', 'Edit monthly figures'], crumbs: crumbs(C_MONTHLY, here('تعديل', 'Edit')), back: '/accounting/monthly-data', blocks: [[['البيانات', 'Figures'], monthlyFields(pick(monthlyRows(), id))]] });
export const monthlyBulk: PageFactory = () => formPage({
  title: ['تحديث جماعي للبيانات الشهرية', 'Bulk update'], crumbs: crumbs(C_MONTHLY, here('تحديث جماعي', 'Bulk update')), back: '/accounting/monthly-data', submit: ['تحديث', 'Update'],
  blocks: [[['النطاق', 'Scope'], [sel('year', 'السنة المالية', 'Fiscal year', yearOptions, { required: true }), sel('month', 'الشهر', 'Month', monthOptions, { required: true }), sel('branch', 'الفرع', 'Branch', branchChoice)]], [['القيم', 'Values'], monthlyRows().slice(0, 6).map((r) => req(`acc${r.id}`, (r['account'] as L)[0], (r['account'] as L)[1], 'number', { value: String(r['current']), required: false }))]],
});

export const monthlyReport: PageFactory = () => {
  const lines = (codes: string): Row[] => monthlyRows().slice(0, 4).map((r, i) => ({ ...r, id: `${codes}${i}`, diff: Number(r['current']) - Number(r['first']) }));
  const columns = [col('account', 'الحساب', 'Account'), sum$('current', 'السنة الحالية', 'Current'), sum$('first', 'السنة السابقة الأولى', 'Previous'), sum$('second', 'السنة السابقة الثانية', 'Two years ago'), col('change', 'نسبة التغيير', 'Change', 'num'), sum$('diff', 'الفرق المطلق', 'Difference')];
  return {
    title: ['تقرير الحركة المالية الشهرية', 'Monthly activity report'], crumbs: crumbs(C_MONTHLY, here('التقرير', 'Report')), actions: [PRINT, EXCEL, PDF],
    filterTitle: ['معايير التقرير', 'Report criteria'], applyLabel: ['عرض التقرير', 'Show report'],
    filters: [yearField('none'), sel('month', 'الشهر', 'Month', monthOptions), sel('branch', 'الفرع', 'Branch', branchChoice), check('subs', 'تضمين الفروع التابعة', 'Include sub-branches')],
    sections: [{ title: ['المقبوضات (الإيرادات)', 'Receipts (revenue)'], rows: lines('r'), columns }, { title: ['المدفوعات (المصروفات)', 'Payments (expenses)'], rows: lines('e'), columns }],
  };
};
