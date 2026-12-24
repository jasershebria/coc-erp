import { L } from '../../../core/i18n';
import { Field, Row, RowAction, Stat } from '../models/page.models';
import { PageConfig, PageFactory } from '../models/config';
import { ACCOUNTS, MONTHS, accountOptions, all, fiscalYears, journalEntries, opts, periods } from '../../../shared/mock-data/accounting';
import { C_FISCAL, C_PERIODS, back, crumbs, here, searchField, statusField, yearField } from './common';

const view = (r: Row) => `/accounting/periods/${r.id}`;
const STATUSES: [string, string, string][] = [['open', 'مفتوحة', 'Open'], ['closed', 'مقفلة', 'Closed'], ['locked', 'مؤمنة', 'Locked']];
const periodStats = (rows: Row[]): Stat[] => [
  { label: ['فترات مفتوحة', 'Open periods'], value: rows.filter((r) => r['status'] === 'open').length, icon: 'unlock' },
  { label: ['فترات مقفلة', 'Closed periods'], value: rows.filter((r) => r['status'] === 'closed').length, icon: 'lock', tone: 'danger' },
  { label: ['فترات مؤمنة', 'Locked periods'], value: rows.filter((r) => r['status'] === 'locked').length, icon: 'shield', tone: 'warn' },
  { label: ['فترات حالية', 'Current periods'], value: rows.filter((r) => r['current'] === 'current').length, icon: 'star', tone: 'info' },
];
const periodActions: RowAction[] = [
  { label: ['عرض التفاصيل', 'View'], icon: 'eye', link: view },
  { label: ['تعديل', 'Edit'], icon: 'edit', link: (r) => `${view(r)}/edit`, visible: (r) => r['status'] !== 'locked' },
  { label: ['إقفال الفترة', 'Close period'], icon: 'lock', visible: (r) => r['status'] === 'open', confirm: ['إقفال هذه الفترة؟', 'Close this period?'], apply: (r) => ({ ...r, status: 'closed' }) },
  { label: ['إعادة فتح', 'Reopen'], icon: 'unlock', visible: (r) => r['status'] === 'closed', confirm: ['إعادة فتح الفترة؟', 'Reopen this period?'], apply: (r) => ({ ...r, status: 'open' }) },
  { label: ['تأمين الفترة', 'Lock period'], icon: 'shield', visible: (r) => r['status'] === 'closed', confirm: ['التأمين نهائي. متابعة؟', 'Locking is permanent. Continue?'], apply: (r) => ({ ...r, status: 'locked' }) },
  { label: ['تعيين كفترة حالية', 'Set as current'], icon: 'star', visible: (r) => r['status'] === 'open' && r['current'] !== 'current', apply: (r) => ({ ...r, current: 'current' }) },
  { label: ['حذف', 'Delete'], icon: 'trash', danger: true, confirm: ['حذف الفترة؟', 'Delete this period?'], apply: () => null },
];
const periodColumns = [
  { key: 'name', label: ['اسم الفترة', 'Period'] as L, link: view }, { key: 'year', label: ['السنة المالية', 'Fiscal year'] as L, type: 'num' as const },
  { key: 'start', label: ['تاريخ البداية', 'Start'] as L, type: 'date' as const }, { key: 'end', label: ['تاريخ النهاية', 'End'] as L, type: 'date' as const },
  { key: 'status', label: ['الحالة', 'Status'] as L, type: 'status' as const }, { key: 'current', label: ['الحالة الحالية', 'Current'] as L, type: 'status' as const },
  { key: 'created', label: ['تاريخ الإنشاء', 'Created'] as L, type: 'date' as const },
];
const periodInfo = { kind: 'info' as const, title: ['معلومات مهمة حول الفترات المحاسبية:', 'About accounting periods:'] as L, lines: [
  ['الفترة المقفلة لا تقبل قيوداً جديدة.', 'A closed period accepts no new entries.'], ['الفترة المؤمنة لا يمكن إعادة فتحها.', 'A locked period cannot be reopened.'],
  ['الفترات عامة على جميع الفروع.', 'Periods apply to all branches.'],
] as L[] };

export const periodsDashboard: PageFactory = () => ({
  title: ['إدارة الفترات المحاسبية', 'Accounting periods'], desc: ['نظرة عامة على الفترات', 'Overview of periods'], crumbs: crumbs(here('لوحة تحكم الفترات', 'Periods dashboard')),
  actions: [
    { label: ['إضافة فترة جديدة', 'New period'], icon: 'plus', kind: 'primary', link: '/accounting/periods/new' },
    { label: ['إعدادات متقدمة', 'Advanced'], icon: 'sliders', link: '/accounting/periods/actions' },
    { label: ['تحديث البيانات', 'Refresh'], icon: 'refresh', toast: ['تم تحديث البيانات', 'Data refreshed'] },
  ],
  stats: periodStats(periods()), notices: [periodInfo], applyLabel: ['بحث', 'Search'],
  filters: [searchField(), statusField(['الحالة', 'Status'], STATUSES), yearField('year')],
  sections: [{ title: ['الفترات', 'Periods'], columns: [...periodColumns.slice(0, 3), { key: 'end', label: ['إلى تاريخ', 'To date'] as L, type: 'date' as const }, { key: 'branch', label: ['الفرع', 'Branch'] as L }, { key: 'entries', label: ['عدد القيود', 'Entries'] as L, type: 'num' as const }, ...periodColumns.slice(4, 6)], rows: periods().reverse().map((p, i) => ({ ...p, branch: ['كل الفروع', 'All branches'] as L, entries: 40 - i * 3 })), rowActions: periodActions, empty: ['لا توجد فترات محاسبية', 'No accounting periods'] }],
});

export const periodsList: PageFactory = () => ({
  title: ['قائمة الفترات المحاسبية', 'Periods list'], desc: ['إدارة وعرض جميع الفترات المحاسبية للشركة (عامة على جميع الفروع)', 'All company accounting periods (shared by all branches)'],
  crumbs: crumbs(C_PERIODS, here('قائمة الفترات', 'List')),
  actions: [
    { label: ['إضافة فترة جديدة', 'New period'], icon: 'plus', kind: 'primary', link: '/accounting/periods/new' },
    { label: ['لوحة تحكم الفترات', 'Dashboard'], icon: 'gauge', link: '/accounting/periods' },
    { label: ['تقارير الفترات', 'Reports'], icon: 'chart', link: '/accounting/periods/reports' },
    { label: ['إجراءات متقدمة', 'Advanced actions'], icon: 'sliders', link: '/accounting/periods/actions' },
  ],
  sections: [{ title: ['سنة 2026', 'Year 2026'], columns: periodColumns, rows: periods(), rowActions: periodActions, empty: ['لا توجد فترات محاسبية', 'No accounting periods'] }],
});

const periodFields = (p?: Row): Field[] => [
  { key: 'name', label: ['اسم الفترة المحاسبية', 'Period name'], type: 'text', required: true, value: p ? (p['name'] as L)[0] : '', hint: ['أدخل اسماً وصفياً للفترة المحاسبية', 'A descriptive name'] },
  { key: 'year', label: ['السنة المالية', 'Fiscal year'], type: 'select', value: p ? '3' : '', options: [all('---------', '---------'), ...fiscalYears().map((y) => ({ value: String(y.id), label: y['name'] as L }))] },
  { key: 'status', label: ['حالة الفترة', 'Status'], type: 'select', value: p ? String(p['status']) : 'open', options: opts(...STATUSES) },
  { key: 'start', label: ['تاريخ البداية', 'Start date'], type: 'date', required: true, value: p ? String(p['start']) : '' },
  { key: 'end', label: ['تاريخ النهاية', 'End date'], type: 'date', required: true, value: p ? String(p['end']) : '' },
  { key: 'current', label: p ? ['تعيين كفترة حالية', 'Set as current'] : ['الفترة الحالية', 'Current period'], type: 'checkbox', value: p?.['current'] === 'current', hint: ['تُستخدم افتراضياً في العمليات المحاسبية', 'Used by default for accounting operations'] },
];

export const periodNew: PageFactory = () => ({
  title: ['إنشاء فترة محاسبية جديدة', 'New accounting period'], desc: ['قم بإنشاء فترة محاسبية جديدة لتنظيم العمليات المالية والقيود المحاسبية', 'Create a period to organise entries'],
  crumbs: crumbs(C_PERIODS, here('فترة جديدة', 'New period')), actions: [back('/accounting/periods', ['إلغاء والعودة', 'Cancel'])],
  form: {
    blocks: [
      { title: ['المعلومات الأساسية', 'Basics'], fields: periodFields().slice(0, 3) },
      { title: ['فترة التشغيل', 'Operating range'], fields: periodFields().slice(3, 5) },
      { title: ['الإعدادات الإضافية', 'Options'], fields: periodFields().slice(5) },
    ],
    submit: { label: ['إنشاء الفترة المحاسبية', 'Create period'], link: '/accounting/periods/list' },
  },
  aside: [
    { kind: 'ok', title: ['الإنشاء السريع', 'Quick create'], lines: [['اكتب الاسم ثم حدد تاريخي البداية والنهاية.', 'Name it, then set the two dates.']] },
    periodInfo,
  ],
});

export const periodEdit: PageFactory = (id) => {
  const p = periods().find((r) => String(r.id) === id) ?? periods()[11];
  return {
    title: ['تعديل الفترة المحاسبية', 'Edit period'], desc: p['name'] as L, crumbs: crumbs(C_PERIODS, here('تعديل', 'Edit')),
    actions: [{ label: ['عرض التفاصيل', 'View'], icon: 'eye', link: view(p) }, back('/accounting/periods/list')],
    info: [{ title: ['معلومات الفترة الحالية:', 'Current data:'], items: [{ label: ['اسم الفترة', 'Name'], value: p['name'] as L }, { label: ['المدة', 'Range'], value: `${p['start']} - ${p['end']}`, type: 'num' }, { label: ['الحالة', 'Status'], value: p['status'] as string, type: 'status' }] }],
    notices: p['status'] === 'locked' ? [{ kind: 'warn', lines: [['لا يمكن تغيير حالة الفترة المؤمنة', 'A locked period’s status cannot change']] }] : [],
    form: { blocks: [{ fields: periodFields(p) }], submit: { label: ['حفظ التعديلات', 'Save changes'], link: view(p) } },
    aside: [{ kind: 'info', title: ['إرشادات تعديل الفترة المحاسبية:', 'Editing guidance:'], lines: periodInfo.lines }],
  };
};

export const periodDetail: PageFactory = (id) => {
  const p = periods().find((r) => String(r.id) === id) ?? periods()[11];
  const entries = journalEntries(6);
  const drafts = entries.filter((e) => e['status'] === 'draft').length;
  const st = p['status'];
  const notices: PageConfig['notices'] = st === 'locked'
    ? [{ kind: 'danger', title: ['فترة مؤمنة', 'Locked period'], lines: [['لا يمكن إجراء أي تعديلات عليها أو على القيود الموجودة بها.', 'Neither the period nor its entries can change.']] }]
    : [{ kind: 'warn', title: ['قيود غير مرحلة', 'Unposted entries'], lines: [['يجب ترحيل أو حذف جميع القيود المسودة قبل إقفال الفترة.', 'Post or delete all drafts before closing.']] }];
  return {
    title: p['name'] as L, desc: ['تفاصيل الفترة', 'Period details'], crumbs: crumbs(C_PERIODS, { label: p['name'] as L }),
    actions: [
      ...(st !== 'locked' ? [{ label: ['تعديل الفترة', 'Edit'] as L, icon: 'edit' as const, link: `${view(p)}/edit` }] : []),
      ...(st === 'open' ? [{ label: ['إقفال الفترة', 'Close period'] as L, icon: 'lock' as const, kind: 'primary' as const, confirm: ['إقفال هذه الفترة؟', 'Close this period?'] as L }, { label: ['تعيين كفترة حالية', 'Set as current'] as L, icon: 'star' as const }] : []),
      ...(st === 'closed' ? [{ label: ['إعادة فتح الفترة', 'Reopen'] as L, icon: 'unlock' as const, confirm: ['إعادة فتح الفترة؟', 'Reopen?'] as L }, { label: ['تأمين الفترة نهائياً', 'Lock permanently'] as L, icon: 'shield' as const, kind: 'danger' as const, confirm: ['التأمين نهائي. متابعة؟', 'Locking is permanent. Continue?'] as L }] : []),
      { label: ['إضافة قيد جديد', 'New entry'], icon: 'plus', link: '/accounting/journal/new' }, back('/accounting/periods/list'),
    ],
    notices,
    info: [
      { title: ['معلومات أساسية', 'Basics'], items: [
        { label: ['اسم الفترة', 'Name'], value: p['name'] as L }, { label: ['النطاق', 'Scope'], value: ['جميع الفروع', 'All branches'] },
        { label: ['تاريخ البداية', 'Start'], value: String(p['start']), type: 'num' }, { label: ['تاريخ النهاية', 'End'], value: String(p['end']), type: 'num' },
        { label: ['مدة الفترة', 'Length'], value: [`${Number(String(p['end']).slice(-2))} يوم`, `${Number(String(p['end']).slice(-2))} days`] },
        { label: ['الحالة', 'Status'], value: String(st), type: 'status' }, { label: ['تاريخ الإنشاء', 'Created'], value: '2026-01-01 09:00', type: 'num' },
        { label: ['تاريخ الإقفال', 'Closed on'], value: st === 'open' ? '—' : String(p['end']), type: 'num' },
      ] },
      { title: ['إحصائيات القيود', 'Entry statistics'], items: [
        { label: ['إجمالي القيود', 'Total'], value: entries.length, type: 'num' }, { label: ['قيود مرحلة', 'Posted'], value: entries.length - drafts, type: 'num' },
        { label: ['قيود مسودة', 'Drafts'], value: drafts, type: 'num' }, { label: ['يمكن التعديل', 'Editable'], value: st === 'open' ? ['نعم', 'Yes'] : ['لا', 'No'] },
      ] },
    ],
    sections: [{ title: ['آخر القيود في هذه الفترة', 'Latest entries in this period'], empty: ['لا توجد قيود في هذه الفترة', 'No entries in this period'], columns: [
      { key: 'number', label: ['رقم القيد', 'Entry no.'], type: 'num' }, { key: 'date', label: ['التاريخ', 'Date'], type: 'date' }, { key: 'description', label: ['الوصف', 'Description'] }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' },
    ], rows: entries, rowActions: [{ label: ['عرض', 'View'], icon: 'eye', link: (r) => `/accounting/journal/${r.id}` }] }],
  };
};

export const fiscalList: PageFactory = () => {
  const rows = fiscalYears();
  const to = (r: Row) => `/accounting/fiscal-years/${r.id}`;
  return {
    title: ['إقفال السنوات المالية', 'Fiscal year closing'], crumbs: crumbs(here('السنوات المالية', 'Fiscal years')),
    actions: [{ label: ['إضافة سنة مالية', 'New fiscal year'], icon: 'plus', kind: 'primary', link: '/accounting/fiscal-years/new' }],
    stats: [
      { label: ['سنوات مفتوحة', 'Open years'], value: 1, icon: 'unlock' }, { label: ['سنوات مقفلة', 'Closed years'], value: 1, icon: 'lock', tone: 'danger' },
      { label: ['سنوات مؤمنة', 'Locked years'], value: 1, icon: 'shield', tone: 'warn' }, { label: ['سنوات حالية', 'Current years'], value: 1, icon: 'star', tone: 'info' },
    ],
    sections: [{ columns: [
      { key: 'name', label: ['اسم السنة المالية', 'Fiscal year'], link: to }, { key: 'year', label: ['السنة', 'Year'], type: 'num' }, { key: 'company', label: ['الشركة', 'Company'] },
      { key: 'span', label: ['فترة السنة', 'Range'], type: 'date' }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }, { key: 'current', label: ['سنة حالية', 'Current'], type: 'status' },
      { key: 'periods', label: ['الفترات', 'Periods'], type: 'num' },
    ], rows, empty: ['لا توجد سنوات مالية', 'No fiscal years'], rowActions: [
      { label: ['عرض', 'View'], icon: 'eye', link: to }, { label: ['تعديل', 'Edit'], icon: 'edit', link: (r) => `${to(r)}/edit`, visible: (r) => r['status'] !== 'locked' },
      { label: ['معاينة الإقفال', 'Closing preview'], icon: 'file', link: (r) => `${to(r)}/closing-preview`, visible: (r) => r['status'] === 'open' },
      { label: ['إقفال السنة', 'Close year'], icon: 'lock', link: (r) => `${to(r)}/closing`, visible: (r) => r['status'] === 'open' },
    ] }],
  };
};

const fiscalFields = (y?: Row): Field[] => [
  { key: 'name', label: ['اسم السنة المالية', 'Name'], type: 'text', required: true, value: y ? (y['name'] as L)[0] : '' },
  { key: 'company', label: ['الشركة', 'Company'], type: 'select', required: true, value: y ? '1' : '', options: [all('---------', '---------'), { value: '1', label: ['الغرفة التجارية المصرية بالاسكندرية', 'Alexandria Chamber of Commerce'] }] },
  { key: 'year', label: ['السنة', 'Year'], type: 'number', required: true, value: y ? String(y['year']) : '' },
  { key: 'start', label: ['تاريخ بداية السنة المالية', 'Start date'], type: 'date', required: true, value: y ? `${y['year']}-01-01` : '' },
  { key: 'end', label: ['تاريخ نهاية السنة المالية', 'End date'], type: 'date', required: true, value: y ? `${y['year']}-12-31` : '' },
  { key: 'status', label: ['حالة السنة', 'Status'], type: 'select', value: y ? String(y['status']) : 'open', options: opts(...STATUSES) },
  { key: 'current', label: ['السنة الحالية', 'Current year'], type: 'checkbox', value: y?.['current'] === 'current' },
  { key: 'income', label: ['حساب ملخص الدخل (اختياري)', 'Income summary account (optional)'], type: 'select', value: '', options: accountOptions(all('---------', '---------')) },
  { key: 'retained', label: ['حساب الأرباح المحتجزة (اختياري)', 'Retained earnings account (optional)'], type: 'select', value: y ? '3102' : '', options: accountOptions(all('---------', '---------')) },
];
const yearById = (id?: string) => fiscalYears().find((r) => String(r.id) === id) ?? fiscalYears()[0];

export const fiscalNew: PageFactory = () => ({
  title: ['إنشاء سنة مالية', 'New fiscal year'], crumbs: crumbs(C_FISCAL, here('سنة جديدة', 'New')), actions: [back('/accounting/fiscal-years')],
  form: { blocks: [{ title: ['بيانات السنة المالية', 'Fiscal year'], fields: fiscalFields() }], submit: { label: ['إنشاء السنة المالية', 'Create fiscal year'], link: '/accounting/fiscal-years' } },
});

export const fiscalEdit: PageFactory = (id) => {
  const y = yearById(id);
  return {
    title: ['تعديل السنة المالية', 'Edit fiscal year'], desc: y['name'] as L, crumbs: crumbs(C_FISCAL, here('تعديل', 'Edit')), actions: [back(`/accounting/fiscal-years/${y.id}`, ['إلغاء', 'Cancel'])],
    info: y['status'] !== 'open' ? [{ title: ['معلومات الإقفال', 'Closing'], items: [{ label: ['تاريخ الإقفال', 'Closed on'], value: `${y['year']}-12-31`, type: 'num' }, { label: ['أقفل بواسطة', 'Closed by'], value: 'admin' }] }] : [],
    form: { blocks: [{ fields: fiscalFields(y) }], submit: { label: ['حفظ التعديلات', 'Save changes'], link: `/accounting/fiscal-years/${y.id}` } },
  };
};

export const fiscalDetail: PageFactory = (id) => {
  const y = yearById(id);
  const open = y['status'] === 'open';
  const base = `/accounting/fiscal-years/${y.id}`;
  return {
    title: y['name'] as L, crumbs: crumbs(C_FISCAL, { label: y['name'] as L }),
    actions: [
      { label: ['تعديل', 'Edit'], icon: 'edit', link: `${base}/edit` },
      ...(open ? [{ label: ['معاينة الإقفال', 'Closing preview'] as L, icon: 'file' as const, link: `${base}/closing-preview` }, { label: ['عملية الإقفال', 'Closing process'] as L, icon: 'listCheck' as const, link: `${base}/close-process` }, { label: ['إقفال السنة', 'Close year'] as L, icon: 'lock' as const, kind: 'primary' as const, link: `${base}/closing` }]
        : [{ label: ['إعادة فتح', 'Reopen'] as L, icon: 'unlock' as const, link: `${base}/reopen` }, { label: ['تأمين نهائي', 'Lock permanently'] as L, icon: 'shield' as const, kind: 'danger' as const, confirm: ['التأمين نهائي. متابعة؟', 'Locking is permanent. Continue?'] as L }]),
      ...(y['current'] === 'current' ? [] : [{ label: ['تعيين كحالية', 'Set as current'] as L, icon: 'star' as const }]),
      { label: ['إضافة فترة محاسبية', 'Add period'], icon: 'plus', link: '/accounting/periods/new' },
    ],
    info: [{ title: ['بيانات السنة', 'Year'], items: [
      { label: ['السنة', 'Year'], value: y['year'] as string, type: 'num' }, { label: ['الشركة', 'Company'], value: y['company'] as L }, { label: ['تاريخ البداية', 'Start'], value: `${y['year']}-01-01`, type: 'num' },
      { label: ['تاريخ النهاية', 'End'], value: `${y['year']}-12-31`, type: 'num' }, { label: ['عدد الفترات', 'Periods'], value: 12, type: 'num' }, { label: ['أنشئ بواسطة', 'Created by'], value: 'admin' }, { label: ['الحالة', 'Status'], value: y['status'] as string, type: 'status' },
    ] }],
    sections: [{ title: ['الفترات المحاسبية', 'Accounting periods'], columns: [periodColumns[0], periodColumns[2], periodColumns[3], periodColumns[4]],
      rows: periods().map((p, i) => ({ ...p, name: [`${MONTHS[i][0]} ${y['year']}`, `${MONTHS[i][1]} ${y['year']}`] as L, start: String(p['start']).replace('2026', String(y['year'])), end: String(p['end']).replace('2026', String(y['year'])), status: open ? p['status'] : String(y['status']) })),
      rowActions: [{ label: ['عرض', 'View'], icon: 'eye', link: view }] }],
  };
};

const closingAmounts = () => {
  const list = (type: string) => ACCOUNTS.filter((a) => a.level === 3 && a.type === type && a.balance).map((a) => ({ id: a.code, code: a.code, name: a.name, amount: a.balance }));
  const rev = list('revenue'), exp = list('expense');
  const total = (r: { amount: number }[]) => r.reduce((t, x) => t + x.amount, 0);
  return { rev, exp, revenue: total(rev), expense: total(exp) };
};
const closingStats = (): Stat[] => {
  const c = closingAmounts();
  return [
    { label: ['إجمالي الإيرادات', 'Total revenue'], value: c.revenue.toLocaleString('en-US'), icon: 'trend' }, { label: ['إجمالي المصروفات', 'Total expenses'], value: c.expense.toLocaleString('en-US'), icon: 'down', tone: 'warn' },
    { label: ['صافي الدخل', 'Net income'], value: (c.revenue - c.expense).toLocaleString('en-US'), icon: 'wallet', tone: 'info' }, { label: ['عدد الحسابات للإقفال', 'Accounts to close'], value: c.rev.length + c.exp.length, icon: 'list', tone: 'violet' },
  ];
};

export const closingPreview: PageFactory = (id) => {
  const y = yearById(id), c = closingAmounts(), base = `/accounting/fiscal-years/${y.id}`;
  const cols = [{ key: 'code', label: ['كود الحساب', 'Code'] as L, type: 'num' as const }, { key: 'name', label: ['اسم الحساب', 'Account'] as L }, { key: 'amount', label: ['المبلغ', 'Amount'] as L, type: 'money' as const, total: true }];
  return {
    title: ['معاينة إقفال السنة المالية', 'Closing preview'], desc: ['مراجعة شاملة لقيود الإقفال التي سيتم إنشاؤها', 'Review the closing entries that would be created'],
    crumbs: crumbs(C_FISCAL, { label: y['name'] as L, link: base }, here('معاينة الإقفال', 'Preview')),
    actions: [{ label: ['المتابعة للإقفال', 'Continue to closing'], icon: 'lock', kind: 'primary', link: `${base}/closing` }, { label: ['عرض تفاصيل السنة', 'Year details'], link: base }, back('/accounting/fiscal-years', ['العودة للوحة التحكم', 'Back'])],
    info: [{ title: ['ملخص عملية الإقفال', 'Closing summary'], items: [
      { label: ['الفترة', 'Range'], value: `${y['year']}-01-01 - ${y['year']}-12-31`, type: 'num' }, { label: ['الشركة', 'Company'], value: y['company'] as L }, { label: ['تاريخ الإقفال المتوقع', 'Expected date'], value: `${y['year']}-12-31`, type: 'num' },
      { label: ['النتيجة النهائية', 'Result'], value: [`ربح قدره ${(c.revenue - c.expense).toLocaleString('en-US')}`, `Profit of ${(c.revenue - c.expense).toLocaleString('en-US')}`] },
    ] }],
    stats: closingStats(),
    notices: [{ kind: 'info', title: ['تحذيرات', 'Notes'], lines: [['سيتم تحويل صافي النتيجة إلى حساب الأرباح المحتجزة', 'The result is moved to retained earnings']] }],
    sections: [{ title: ['حسابات الإيرادات', 'Revenue accounts'], columns: cols, rows: c.rev }, { title: ['حسابات المصروفات', 'Expense accounts'], columns: cols, rows: c.exp }, { title: ['حسابات المسحوبات', 'Drawing accounts'], columns: cols, rows: [], empty: ['لا توجد حسابات', 'No accounts'] }],
  };
};

export const closingForm: PageFactory = (id) => {
  const y = yearById(id), base = `/accounting/fiscal-years/${y.id}`;
  return {
    title: ['إقفال السنة المالية', 'Close fiscal year'], desc: y['name'] as L, crumbs: crumbs(C_FISCAL, { label: y['name'] as L, link: base }, here('الإقفال', 'Closing')),
    actions: [back(base, ['إلغاء والعودة', 'Cancel'])],
    notices: [{ kind: 'danger', title: ['تنبيه مهم جداً', 'Very important'], lines: [['سيتم إنشاء قيود الإقفال ولن تقبل السنة قيوداً جديدة.', 'Closing entries are created and the year stops accepting entries.']] }],
    stats: closingStats(),
    form: {
      blocks: [{ title: ['تأكيد الإقفال', 'Confirmation'], fields: [
        { key: 'confirmation', label: ['أؤكد مراجعة البيانات وأرغب في الإقفال', 'I reviewed the data and want to close the year'], type: 'checkbox', required: true, wide: true },
        { key: 'force', label: ['إقفال قسري مع وجود تحذيرات', 'Force closing despite warnings'], type: 'checkbox', wide: true },
      ] }],
      submit: { label: ['إقفال السنة المالية نهائياً', 'Close the fiscal year'], icon: 'lock', kind: 'danger', link: '/accounting/fiscal-years', confirm: ['لا يمكن التراجع. متابعة؟', 'This cannot be undone. Continue?'], toast: ['تم الإقفال في النموذج فقط', 'Closed in the prototype only'] },
    },
  };
};

export const periodReportsStats = () => periodStats(periods());
