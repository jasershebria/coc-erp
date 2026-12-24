/** Remaining account, permission and closing screens of the old system. */
import { L } from '../../core/i18n';
import { PageFactory } from '../accounting/models/config';
import { Row } from '../accounting/models/page.models';
import { BRANCHES, accountOptions, all, journalEntries, fiscalYears } from '../../shared/mock-data/accounting';
import { n, pick, payments, sum } from '../../shared/mock-data/payables';
import { add, check, choose, col, del, edit, fld, formPage, moduleTrail, req, sel, stat, sum$, tri, view } from '../../shared/kit';
import { EXCEL, PDF, PRINT, back, here } from '../accounting/pages/common';

const trail = moduleTrail('الإعدادات', 'Settings', '/settings/admin');
const COMPANY: L = ['الغرفة التجارية المصرية بالاسكندرية', 'Alexandria Chamber of Commerce'];
const accounts = accountOptions(all('-- اختر الحساب --', '-- Account --'), 3);
const PEOPLE: L[] = [['مدير النظام', 'System administrator'], ['محمد حسن', 'Mohamed Hassan'], ['سارة علي', 'Sara Ali'], ['أحمد فؤاد', 'Ahmed Fouad']];
const DEPTS: L[] = [['الغرفة', 'Chamber'], ['سوق الحضرة', 'Hadra market'], ['سوق العامرية', 'Ameria market']];

/* ---------- my account ---------- */
export const profile: PageFactory = () => ({
  title: ['الملف الشخصي', 'My profile'], crumbs: trail(here('الملف الشخصي', 'Profile')), actions: [{ label: ['تعديل الملف الشخصي', 'Edit profile'], icon: 'edit', kind: 'primary', link: '/settings/profile/edit' }, { label: ['إجراءات سريعة: التوقيعات', 'Signatures'], icon: 'pen', link: '/settings/signatures' }],
  stats: [stat('القيود المدخلة', 'Entries created', 214, 'journal'), stat('الفواتير', 'Invoices', 86, 'receipt', 'info'), stat('الاعتمادات', 'Approvals', 41, 'checkCircle', 'violet')],
  info: [
    { title: ['معلومات الحساب', 'Account'], items: [{ label: ['اسم المستخدم', 'Username'], value: 'admin' }, { label: ['الاسم', 'Name'], value: PEOPLE[0] }, { label: ['البريد الإلكتروني', 'Email'], value: 'admin@example.com' }, { label: ['آخر دخول', 'Last sign-in'], value: '2026-12-25', type: 'num' }] },
    { title: ['الصلاحيات', 'Permissions'], items: [{ label: ['المجموعة', 'Group'], value: ['مدير النظام', 'System administrator'] }, { label: ['الشركة', 'Company'], value: COMPANY }, { label: ['الحالة', 'Status'], value: 'active', type: 'status' }] },
  ],
});
export const profileEdit: PageFactory = () => formPage({
  title: ['تعديل الملف الشخصي', 'Edit profile'], crumbs: trail({ label: ['الملف الشخصي', 'Profile'], link: '/settings/profile' }, here('تعديل', 'Edit')), back: '/settings/profile',
  blocks: [[['المعلومات الشخصية', 'Personal details'], [fld('firstName', 'الاسم الأول', 'First name', 'text', { value: 'مدير' }), fld('lastName', 'اسم العائلة', 'Last name', 'text', { value: 'النظام' }), fld('email', 'البريد الإلكتروني', 'Email', 'text', { value: 'admin@example.com' })]], [['صورة الملف الشخصي', 'Profile image'], [fld('image', 'اختيار صورة', 'Choose image', 'file')]]],
});
export const loginCompany: PageFactory = () => formPage({
  title: ['الدخول باختيار الشركة', 'Sign in with a company'], desc: ['واجهة فقط، بدون تحقق فعلي', 'Interface only, no real sign-in'], crumbs: trail(here('اختيار الشركة', 'Company sign-in')), back: '/settings/admin', submit: ['دخول', 'Sign in'],
  blocks: [[COMPANY, [sel('company', 'الشركة', 'Company', choose([COMPANY]), { required: true }), req('username', 'اسم المستخدم', 'Username'), req('password', 'كلمة المرور', 'Password', 'password')]]],
});
export const welcome: PageFactory = () => ({
  title: ['مرحباً بك في النظام', 'Welcome'], crumbs: trail(here('مرحباً', 'Welcome')), actions: [{ label: ['الرئيسية', 'Home'], icon: 'home', kind: 'primary', link: '/' }],
  notices: [{ kind: 'info', lines: [['لا توجد صلاحيات على أي موديول بعد، تواصل مع مدير النظام', 'No module access yet, contact your administrator']] }],
  info: [{ title: ['التاريخ والوقت', 'Date and time'], items: [{ label: ['التاريخ', 'Date'], value: '2026-12-25', type: 'num' }, { label: ['المستخدم', 'User'], value: 'admin' }] }],
});
export const executives: PageFactory = () => {
  const forms: Row[] = payments(8).map((p, i) => ({ ...p, signed: `${i % 3} / 3` }));
  return {
    title: ['لوحة التحكم - نظام التوقيعات الإلكترونية', 'Executive signatures'], crumbs: trail(here('لوحة المديرين', 'Executives')), actions: [{ label: ['شاشة التوقيعات', 'Signature screen'], icon: 'pen', kind: 'primary', link: '/payables/signatures' }],
    stats: [stat('استمارات بانتظار التوقيع', 'Awaiting', 5, 'clock', 'warn'), stat('تم توقيعها', 'Signed', 3, 'checkCircle', 'info')],
    sections: [
      { title: ['الاستمارات المالية', 'Payment forms'], rows: forms, columns: [col('number', 'رقم الدفعة', 'Payment', 'num', (r) => `/payables/payments/${r.id}`), col('supplier', 'المورد', 'Supplier'), sum$('amount', 'المبلغ', 'Amount'), col('date', 'التاريخ', 'Date', 'date'), col('signed', 'التوقيعات', 'Signatures', 'num')] },
      { title: ['آخر التوقيعات', 'Latest signatures'], rows: PEOPLE.map((name, i) => ({ id: i + 1, name, form: `PAY-2026-${310 - i}`, at: `2026-12-2${4 - i}` })), columns: [col('name', 'الموقّع', 'Signer'), col('form', 'الاستمارة', 'Form', 'num'), col('at', 'التاريخ', 'Date', 'date')] },
    ],
  };
};

/* ---------- permissions ---------- */
export const departments: PageFactory = () => ({
  title: ['إدارة أقسام المستخدمين', 'User departments'], crumbs: trail(here('أقسام المستخدمين', 'Departments')), actions: [back('/settings/users', ['المستخدمين', 'Users'])],
  form: { blocks: [{ title: ['تعيين مستخدم لقسم', 'Assign a user'], fields: [sel('user', 'المستخدم', 'User', choose(PEOPLE), { required: true }), sel('department', 'القسم', 'Department', choose(DEPTS), { required: true }), check('all', 'يمكنه رؤية جميع الأقسام (صلاحيات مدير)', 'Can see every department (manager)', false)] }], submit: { label: ['تعيين', 'Assign'], link: '/settings/user-departments' } },
  sections: [...DEPTS, ['المدراء', 'Managers'] as L].map((dept, d) => ({ title: dept, rows: PEOPLE.filter((_, i) => i % 4 === d).map((name, i) => ({ id: d * 10 + i + 1, name, scope: (d === 3 ? ['كل الأقسام', 'All departments'] : dept) as L })), columns: [col('name', 'المستخدم', 'User'), col('scope', 'يرى', 'Sees')], rowActions: [del(['إزالة المستخدم من القسم؟', 'Remove from department?'])], empty: ['لا يوجد مستخدمين', 'No users'] as L })),
});
export const companyUsers: PageFactory = () => ({
  title: ['مستخدمو الشركة', 'Company users'], desc: COMPANY, crumbs: trail({ label: ['الشركات', 'Companies'], link: '/settings/companies' }, here('المستخدمين', 'Users')), actions: [back('/settings/companies/1')],
  form: { blocks: [{ title: ['إضافة مستخدم للشركة', 'Add a user'], fields: [sel('user', 'المستخدم', 'User', choose(PEOPLE), { required: true }), sel('level', 'مستوى الصلاحية', 'Access', tri(['admin', 'مدير', 'Admin'], ['edit', 'تعديل', 'Edit'], ['read', 'قراءة', 'Read']))] }], submit: { label: ['إضافة', 'Add'], link: '/settings/companies/1/users' } },
  sections: [{ rows: PEOPLE.map((name, i) => ({ id: i + 1, name, level: (i ? ['تعديل', 'Edit'] : ['مدير', 'Admin']) as L, added: '2026-01-05' })), columns: [col('name', 'المستخدم', 'User'), col('level', 'مستوى الصلاحية', 'Access'), col('added', 'تاريخ الإضافة', 'Added', 'date')], rowActions: [del(['إزالة المستخدم من الشركة؟', 'Remove from company?'])] }],
});
export const automaticRoles: PageFactory = () => ({
  title: ['إدارة الأدوار التلقائية', 'Automatic roles'], crumbs: trail({ label: ['الأدوار', 'Roles'], link: '/settings/roles' }, here('الأدوار التلقائية', 'Automatic')), actions: [back('/settings/roles')],
  notices: [{ kind: 'info', title: ['معلومات مهمة حول الأدوار التلقائية', 'About automatic roles'], lines: [['تُمنح صلاحيات الدور تلقائياً عند تعيينه للمستخدم', 'Role permissions are granted when the role is assigned'], ['كيفية الاستخدام: اختر المستخدم ثم الدور', 'Pick a user, then a role']] }],
  stats: [stat('الأدوار المحددة مسبقاً', 'Predefined roles', 4, 'shield'), stat('مستخدمين لهم أدوار', 'Users with a role', 5, 'users', 'info')],
  form: { blocks: [{ title: ['تعيين دور تلقائي', 'Assign'], fields: [sel('user', 'المستخدم', 'User', choose(PEOPLE), { required: true }), sel('role', 'الدور', 'Role', choose([['مدير النظام', 'System administrator'], ['محاسب', 'Accountant'], ['مراجع', 'Reviewer'], ['أمين مخزن', 'Storekeeper']]), { required: true })] }], submit: { label: ['تعيين', 'Assign'], link: '/settings/automatic-roles' } },
  sections: [{ title: ['معاينة صلاحيات الدور', 'Role permissions'], rows: [['مدير النظام', 'System administrator', 'كل الموديولات', 'Every module', 86], ['محاسب', 'Accountant', 'المحاسبة والمدفوعات والإيرادات', 'Accounting, payments, revenues', 34], ['مراجع', 'Reviewer', 'عرض واعتماد', 'View and approve', 18], ['أمين مخزن', 'Storekeeper', 'المخزون', 'Inventory', 12]].map(([ar, en, sar, sen, count], i) => ({ id: i + 1, role: [ar, en] as L, scope: [sar, sen] as L, count: count as number })), columns: [col('role', 'الدور', 'Role'), col('scope', 'النطاق', 'Scope'), col('count', 'عدد الصلاحيات', 'Permissions', 'num')] }],
});

/* ---------- closing account settings ---------- */
const C_CLOSING = { label: ['حسابات الإقفال', 'Closing accounts'] as L, link: '/settings/closing-accounts' };
const closingInfo = () => [
  { title: ['معلومات الحسابات المحددة', 'Selected accounts'] as L, items: [{ label: ['حساب ملخص الدخل', 'Income summary'] as L, value: '3102 - الأرباح المحتجزة', type: 'num' as const }, { label: ['حساب الأرباح المحتجزة', 'Retained earnings'] as L, value: '3102', type: 'num' as const }] },
  { title: ['معلومات الشركة', 'Company'] as L, items: [{ label: ['الشركة', 'Company'] as L, value: COMPANY }, { label: ['حالة الإعدادات', 'State'] as L, value: 'active', type: 'status' as const }, { label: ['آخر تحديث', 'Updated'] as L, value: '2026-01-05', type: 'num' as const }] },
];
export const closingDetail: PageFactory = () => ({
  title: ['تفاصيل إعدادات حسابات الإقفال', 'Closing account settings'], crumbs: trail(C_CLOSING, here('التفاصيل', 'Details')),
  actions: [{ label: ['تعديل', 'Edit'], icon: 'edit', kind: 'primary', link: '/settings/closing-accounts/1/edit' }, { label: ['إعدادات الشركة', 'Company settings'], icon: 'building', link: '/settings/closing-accounts/company' }, back('/settings/closing-accounts')], info: closingInfo(),
});
const closingFields = () => [sel('income', 'حساب ملخص الدخل', 'Income summary account', accounts, { value: accounts[1]?.value ?? '' }), sel('retained', 'حساب الأرباح المحتجزة', 'Retained earnings account', accounts, { value: accounts[2]?.value ?? '' }), check('active', 'نشط', 'Active')];
export const closingEdit: PageFactory = () => formPage({ title: ['تعديل إعدادات حسابات الإقفال', 'Edit closing settings'], crumbs: trail(C_CLOSING, here('تعديل', 'Edit')), back: '/settings/closing-accounts', blocks: [[['الحسابات', 'Accounts'], closingFields()]] });
export const closingCompany: PageFactory = () => ({
  ...formPage({ title: ['إعدادات حسابات الإقفال للشركة', 'Company closing settings'], crumbs: trail(C_CLOSING, here('إعدادات الشركة', 'Company')), back: '/settings/closing-accounts', blocks: [[['الحسابات', 'Accounts'], closingFields()]] }),
  info: closingInfo(),
});

/* ---------- historical reports and year-end ---------- */
const REPORTS: L[] = [['ميزان المراجعة', 'Trial balance'], ['قائمة الدخل', 'Income statement'], ['المركز المالي', 'Balance sheet']];
const report = (r: Row) => `/settings/historical-reports/${r.id}`;
const historicalRows = (): Row[] => ['2025', '2024'].flatMap((year, j) => REPORTS.map((name, i) => ({ id: j * 10 + i + 1, name, year, created: `${year}-12-31` })));
export const historicalDashboard: PageFactory = () => ({
  title: ['لوحة التقارير التاريخية', 'Historical reports dashboard'], crumbs: trail(here('لوحة التقارير', 'Reports dashboard')), actions: [{ label: ['كل التقارير', 'All reports'], icon: 'list', kind: 'primary', link: '/settings/historical-reports' }],
  stats: [stat('إجمالي التقارير', 'Reports', historicalRows().length, 'file'), stat('السنوات', 'Years', 2, 'calendar', 'violet')],
  sections: [{ title: ['أحدث التقارير', 'Latest reports'], empty: ['لا توجد تقارير', 'No reports'], rows: historicalRows(), columns: [col('name', 'اسم التقرير', 'Report', undefined, report), col('year', 'السنة المالية', 'Year', 'num'), col('created', 'تاريخ الإنشاء', 'Created', 'date')], rowActions: [view(report)] }],
});
export const historicalDetail: PageFactory = (id) => {
  const r = pick(historicalRows(), id);
  const lines = [['1101 - الصندوق', 'Cash', 840000, 0], ['2101 - الموردين', 'Suppliers', 0, 320000], ['3102 - الأرباح المحتجزة', 'Retained earnings', 0, 520000]].map(([ar, en, debit, credit], i) => ({ id: i + 1, account: [ar, en] as L, debit: debit as number, credit: credit as number }));
  return {
    title: r['name'] as L, crumbs: trail({ label: ['التقارير التاريخية', 'Historical reports'], link: '/settings/historical-reports' }, { label: r['name'] as L }), actions: [PRINT, EXCEL, PDF, back('/settings/historical-reports')],
    info: [{ title: ['بيانات التقرير', 'Report'], items: [{ label: ['السنة المالية', 'Fiscal year'], value: String(r['year']), type: 'num' }, { label: ['تاريخ الإنشاء', 'Created'], value: String(r['created']), type: 'num' }, { label: ['الشركة', 'Company'], value: COMPANY }] }],
    sections: [{ title: ['البنود', 'Lines'], rows: lines, columns: [col('account', 'الحساب', 'Account'), sum$('debit', 'مدين', 'Debit'), sum$('credit', 'دائن', 'Credit')] }],
  };
};
export const yearEndDetail: PageFactory = (id) => {
  const y = pick(fiscalYears(), id);
  const entries = (kind: L) => journalEntries(3).map((e) => ({ ...e, description: kind }));
  const columns = [col('number', 'رقم القيد', 'Entry', 'num'), col('date', 'التاريخ', 'Date', 'date'), col('description', 'تفاصيل القيد', 'Details'), sum$('debit', 'مدين', 'Debit'), sum$('credit', 'دائن', 'Credit')];
  return {
    title: ['تفاصيل إقفال السنة المالية', 'Year-end closing details'], desc: y['name'] as L, crumbs: trail({ label: ['إقفال السنة', 'Year-end'], link: '/settings/year-end-closing' }, here('التفاصيل', 'Details')), actions: [PRINT, back('/settings/year-end-closing')],
    stats: [stat('قيود الإقفال', 'Closing entries', 3, 'lock'), stat('قيود الافتتاح', 'Opening entries', 3, 'unlock', 'info'), stat('ملخص الإقفال', 'Net result', n(sum(entries(['', '']), 'debit')), 'cash', 'violet')],
    sections: [{ title: ['قيود الإقفال', 'Closing entries'], rows: entries(['قيد إقفال', 'Closing entry']), columns, empty: ['لا توجد قيود إقفال', 'No closing entries'] }, { title: ['قيود الافتتاح', 'Opening entries'], rows: entries(['قيد افتتاح', 'Opening entry']), columns, empty: ['لا توجد قيود افتتاح', 'No opening entries'] }],
  };
};
