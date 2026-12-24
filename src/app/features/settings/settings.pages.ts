import { L } from '../../core/i18n';
import { PageFactory } from '../accounting/models/config';
import { Row } from '../accounting/models/page.models';
import { HubConfig } from '../accounting/components/hub-page';
import { BRANCHES, accountOptions, all, day, fiscalYears } from '../../shared/mock-data/accounting';
import { USERS, pick } from '../../shared/mock-data/payables';
import { add, check, choose, col, del, doIt, edit, fill, fld, formPage, mode, moduleTrail, req, sel, stat, toggle, tri, view } from '../../shared/kit';
import { EXCEL, PRINT, back, fromField, here, searchField, statusField, toField } from '../accounting/pages/common';

const trail = moduleTrail('الإعدادات', 'Settings', '/settings/admin');
const accounts = accountOptions(all('-- اختر الحساب --', '-- Account --'), 3);
const COMPANY: L = ['الغرفة التجارية المصرية بالاسكندرية', 'Alexandria Chamber of Commerce'];
const ROLES: L[] = [['مدير النظام', 'System administrator'], ['محاسب', 'Accountant'], ['مراجع', 'Reviewer'], ['أمين مخزن', 'Storekeeper']];

const companies = (): Row[] => [{ id: 1, logo: '—', name: COMPANY, english: COMPANY[1], phone: '03 480 9000', email: 'info@example.com', currency: 'EGP', taxNumber: '000-000-000', address: ['الإسكندرية', 'Alexandria'] as L, status: 'active' }];
const branches = (): Row[] => BRANCHES.map((name, i) => ({ id: i + 1, serial: i + 1, number: `BR-0${i + 1}`, name, type: (i ? ['فرع تابع', 'Sub-branch'] : ['فرع رئيسي', 'Main']) as L, status: 'active', created: '2026-01-05' }));
const users = (): Row[] => [...USERS, 'a.fouad', 'm.samir'].map((u, i) => ({ id: i + 1, username: u, name: ['مدير النظام', 'محمد حسن', 'سارة علي', 'أحمد فؤاد', 'منى سمير'][i], email: `${u.replace('.', '_')}@example.com`, role: ROLES[[0, 1, 2, 3, 1][i]], added: '2026-01-05', companies: 1, status: i === 4 ? 'inactive' : 'active' }));
const roles = (): Row[] => ROLES.map((name, i) => ({ id: i + 1, name, permissions: [86, 34, 18, 12][i], users: [1, 2, 1, 1][i], type: (i < 2 ? ['أساسي', 'Built-in'] : ['مخصص', 'Custom']) as L }));
const MODULES: [string, string, string][] = [['accounting', 'المحاسبة', 'Accounting'], ['payables', 'المدفوعات', 'Payments'], ['revenues', 'الإيرادات', 'Revenues'], ['deposits', 'الودائع', 'Deposits'], ['inventory', 'المخازن', 'Inventory'], ['assets', 'الأصول الثابتة', 'Fixed assets'], ['settings', 'الإعدادات', 'Settings']];

/* ---------- companies & branches ---------- */
const companyLink = (r: Row) => `/settings/companies/${r.id}`;
export const companyList: PageFactory = () => ({
  title: ['إدارة الشركات', 'Companies'], crumbs: trail(here('الشركات', 'Companies')), actions: [add('إضافة شركة', 'New company', '/settings/companies/add')], filters: [searchField(['البحث في الشركات', 'Search companies'])],
  sections: [{ rows: companies(), columns: [col('logo', 'الشعار', 'Logo'), col('name', 'اسم الشركة', 'Company', undefined, companyLink), col('phone', 'معلومات الاتصال', 'Contact', 'num'), col('email', 'البريد الإلكتروني', 'Email'), col('currency', 'العملة', 'Currency', 'num'), col('status', 'الحالة', 'Status', 'status')], rowActions: [view(companyLink), edit((r) => `${companyLink(r)}/edit`)] }],
});
const companyForm = (e?: Row) => {
  const m = mode(e, 'إضافة شركة', 'New company', 'تعديل الشركة', 'Edit company');
  return formPage({ title: m.title, crumbs: trail({ label: ['الشركات', 'Companies'], link: '/settings/companies' }, m.crumb), back: '/settings/companies', blocks: [[['بيانات الشركة', 'Company'], fill([req('name', 'اسم الشركة', 'Name'), fld('english', 'الاسم بالإنجليزية', 'English name'), fld('logo', e ? 'اختيار شعار جديد' : 'الشعار', e ? 'New logo' : 'Logo', 'file'), ...(e ? [fld('currentLogo', 'الشعار الحالي', 'Current logo', 'text', { value: '—', readonly: true })] : []), fld('phone', 'الهاتف', 'Phone'), fld('email', 'البريد الإلكتروني', 'Email'), fld('website', 'الموقع الإلكتروني', 'Website'), sel('currency', 'العملة', 'Currency', tri(['EGP', 'جنيه مصري', 'Egyptian pound'], ['USD', 'دولار', 'US dollar'])), fld('decimals', 'عدد الخانات العشرية', 'Decimal places', 'number', { value: '2' }), fld('taxNumber', 'الرقم الضريبي', 'Tax number'), fld('taxRate', 'معدل الضريبة الافتراضي', 'Default tax rate', 'number', { value: '14' }), fld('yearStart', 'بداية السنة المالية', 'Fiscal year start', 'date', { value: '2026-01-01' }), fld('address', 'العنوان', 'Address', 'textarea'), fld('symbol', 'رمز العملة', 'Currency symbol', 'text', { value: 'ج.م' }), fld('description', 'الوصف', 'Description', 'textarea'), check('isDefault', 'الشركة الافتراضية', 'Default company', false), check('active', 'نشطة', 'Active')], e)]] });
};
export const companyNew: PageFactory = () => companyForm();
export const companyEdit: PageFactory = (id) => companyForm(pick(companies(), id));
export const companyDetail: PageFactory = (id) => {
  const c = pick(companies(), id);
  return {
    title: c['name'] as L, crumbs: trail({ label: ['الشركات', 'Companies'], link: '/settings/companies' }, { label: c['name'] as L }), actions: [{ label: ['تعديل', 'Edit'], icon: 'edit', kind: 'primary', link: `${companyLink(c)}/edit` }, back('/settings/companies')],
    info: [{ title: ['بيانات الشركة', 'Details'], items: [{ label: ['الهاتف', 'Phone'], value: String(c['phone']), type: 'num' }, { label: ['البريد', 'Email'], value: String(c['email']) }, { label: ['العملة', 'Currency'], value: String(c['currency']), type: 'num' }, { label: ['الرقم الضريبي', 'Tax number'], value: String(c['taxNumber']), type: 'num' }] }],
    sections: [{ title: ['المستخدمين', 'Users'], rows: users(), columns: [col('name', 'المستخدم', 'User'), col('role', 'مستوى الصلاحية', 'Access'), col('added', 'تاريخ الإضافة', 'Added', 'date'), col('status', 'الحالة', 'Status', 'status')] }],
  };
};
export const branchList: PageFactory = () => ({
  title: ['إدارة الفروع', 'Branches'], crumbs: trail(here('الفروع', 'Branches')), filters: [searchField()],
  sections: [{ rows: branches(), columns: [col('serial', 'م', '#', 'num'), col('number', 'الرقم', 'Number', 'num'), col('name', 'اسم الفرع', 'Branch'), col('type', 'النوع', 'Type'), col('status', 'الحالة', 'Status', 'status'), col('created', 'تاريخ الإنشاء', 'Created', 'date')], rowActions: [toggle, del(['حذف الفرع؟', 'Delete the branch?'])] }],
  form: { blocks: [{ title: ['إضافة فرع جديد', 'New branch'], fields: [sel('parent', 'الفرع الرئيسي', 'Parent branch', choose(BRANCHES, ['-- بدون (فرع رئيسي) --', '-- None --'])), req('name', 'اسم الفرع', 'Name'), fld('description', 'الوصف (اختياري)', 'Description', 'textarea'), check('active', 'فرع نشط ومتاح للاستخدام', 'Active')] }], submit: { label: ['إضافة الفرع', 'Add branch'], link: '/settings/branches' }, reset: true },
});

/* ---------- users & roles ---------- */
export const userList: PageFactory = () => ({
  title: ['إدارة المستخدمين', 'Users'], crumbs: trail(here('المستخدمين', 'Users')), actions: [add('إضافة مستخدم', 'New user', '/settings/users/add')], filters: [searchField(), statusField(['الحالة', 'Status'], [['active', 'نشط', 'Active'], ['inactive', 'غير نشط', 'Inactive']])],
  sections: [{ rows: users(), columns: [col('username', 'اسم المستخدم', 'Username', 'num'), col('name', 'الاسم', 'Name'), col('email', 'البريد', 'Email'), col('role', 'الدور الحالي', 'Role'), col('companies', 'الشركات', 'Companies', 'num'), col('status', 'الحالة', 'Status', 'status')], rowActions: [edit((r) => `/settings/users/${r.id}/edit`), { label: ['تغيير كلمة المرور', 'Change password'], icon: 'lock', link: (r) => `/settings/users/${r.id}/password` }, toggle, del(['حذف المستخدم؟', 'Delete the user?'])] }],
  form: { blocks: [{ title: ['تعيين دور', 'Assign role'], fields: [sel('user', 'المستخدم', 'User', choose(users().map((u) => String(u['username'])))), sel('newRole', 'الدور', 'Role', choose(ROLES)), sel('company', 'الشركة (اختياري)', 'Company (optional)', choose([COMPANY])), sel('level', 'مستوى الصلاحية', 'Access level', tri(['admin', 'مدير', 'Admin'], ['edit', 'تعديل', 'Edit'], ['read', 'قراءة', 'Read'])), check('auto', 'الدور التلقائي', 'Automatic role', false)] }], submit: { label: ['تعيين', 'Assign'], link: '/settings/users' } },
});
const userForm = (e?: Row) => {
  const m = mode(e, 'إضافة مستخدم', 'New user', 'تعديل المستخدم', 'Edit user');
  return formPage({ title: m.title, crumbs: trail({ label: ['المستخدمين', 'Users'], link: '/settings/users' }, m.crumb), back: '/settings/users', blocks: [[['بيانات المستخدم', 'User'], fill([req('username', 'اسم المستخدم', 'Username'), req('name', 'الاسم', 'Name'), fld('email', 'البريد الإلكتروني', 'Email'), fld('firstName', 'الاسم الأول', 'First name'), fld('lastName', 'اسم العائلة', 'Last name'), ...(e ? [] : [req('password1', 'كلمة المرور', 'Password', 'password'), req('password2', 'تأكيد كلمة المرور', 'Confirm password', 'password')]), fld('image', 'صورة الملف الشخصي', 'Profile image', 'file'), fld('signature', 'صورة التوقيع', 'Signature image', 'file'), sel('signatureRole', 'دور التوقيع', 'Signature role', choose([['المحاسب', 'Accountant'], ['مدير الحسابات', 'Accounts manager'], ['المدير المالي', 'Finance director']])), check('staff', 'دخول لوحة الإدارة', 'Staff access', false), sel('role', 'الدور', 'Role', choose(ROLES)), sel('company', 'الشركة (اختياري)', 'Company', choose([COMPANY])), sel('level', 'مستوى الصلاحية', 'Access level', tri(['admin', 'مدير', 'Admin'], ['edit', 'تعديل', 'Edit'], ['read', 'قراءة', 'Read'])), check('active', 'حساب نشط', 'Active')], e)]] });
};
export const userNew: PageFactory = () => userForm();
export const userEdit: PageFactory = (id) => userForm(pick(users(), id));
export const userPassword: PageFactory = (id) => {
  const u = pick(users(), id);
  return formPage({ title: ['تغيير كلمة المرور', 'Change password'], desc: [String(u['name']), String(u['username'])], crumbs: trail({ label: ['المستخدمين', 'Users'], link: '/settings/users' }, here('كلمة المرور', 'Password')), back: '/settings/users', blocks: [[['كلمة المرور الجديدة', 'New password'], [req('password1', 'كلمة المرور الجديدة', 'New password', 'password'), req('password2', 'تأكيد كلمة المرور', 'Confirm password', 'password')]]] });
};
export const roleList: PageFactory = () => ({
  title: ['إدارة الأدوار والصلاحيات', 'Roles and permissions'], crumbs: trail(here('الأدوار', 'Roles')), actions: [add('إضافة دور', 'New role', '/settings/roles/add')], filters: [searchField()],
  sections: [{ rows: roles(), columns: [col('name', 'اسم الدور', 'Role'), col('permissions', 'عدد الصلاحيات', 'Permissions', 'num'), col('users', 'عدد المستخدمين', 'Users', 'num'), col('type', 'نوع الدور', 'Type')], rowActions: [edit((r) => `/settings/roles/${r.id}/edit`), del(['حذف الدور؟', 'Delete the role?'])] }],
});
const roleForm = (e?: Row) => {
  const m = mode(e, 'إضافة دور', 'New role', 'تعديل الدور', 'Edit role');
  return formPage({ title: m.title, crumbs: trail({ label: ['الأدوار', 'Roles'], link: '/settings/roles' }, m.crumb), back: '/settings/roles', blocks: [
    [['بيانات الدور', 'Role'], fill([req('name', 'اسم الدور', 'Name'), sel('template', 'قالب الدور', 'Role template', choose(ROLES, ['-- بدون قالب --', '-- No template --'])), fld('description', 'الوصف', 'Description', 'textarea')], e)],
    ...MODULES.map(([k, ar, en]) => [[ar, en] as L, ['view:عرض:View', 'add:إضافة:Add', 'change:تعديل:Edit', 'delete:حذف:Delete'].map((p) => { const [a, x, y] = p.split(':'); return check(`${k}_${a}`, x, y, a === 'view'); })] as [L, ReturnType<typeof check>[]]),
  ] });
};
export const roleNew: PageFactory = () => roleForm();
export const roleEdit: PageFactory = (id) => roleForm(pick(roles(), id));
export const permissionCheck: PageFactory = () => ({
  title: ['فحص الصلاحيات', 'Permission check'], crumbs: trail(here('فحص الصلاحيات', 'Permissions')),
  sections: [{ rows: MODULES.map(([, ar, en], i) => ({ id: i + 1, module: [ar, en] as L, view: ['نعم', 'Yes'] as L, add: ['نعم', 'Yes'] as L, change: ['نعم', 'Yes'] as L, remove: (i === 6 ? ['لا', 'No'] : ['نعم', 'Yes']) as L })), columns: [col('module', 'القسم', 'Module'), col('view', 'عرض', 'View'), col('add', 'إضافة', 'Add'), col('change', 'تعديل', 'Edit'), col('remove', 'حذف', 'Delete')] }],
});

/* ---------- audit ---------- */
const logs = (): Row[] => Array.from({ length: 24 }, (_, i) => {
  const a: [string, string, string] = ([['CREATE', 'إنشاء', 'Create'], ['UPDATE', 'تعديل', 'Update'], ['DELETE', 'حذف', 'Delete'], ['LOGIN', 'دخول', 'Login']] as [string, string, string][])[i % 4];
  return { id: i + 1, time: `${day(i)} ${String(15 - (i % 7)).padStart(2, '0')}:${String((i * 13) % 60).padStart(2, '0')}`, user: USERS[i % 3], action: [a[1], a[2]] as L, actionKey: a[0], description: [`${a[1]} قيد JV-2026-${1040 - i}`, `${a[2]} JV-2026-${1040 - i}`] as L, severity: i % 4 === 2 ? 'high' : 'normal', status: i % 11 === 5 ? 'failed' : 'success', ip: `10.0.0.${20 + (i % 9)}`, date: day(i) };
});
const actionFilter = () => statusField(['نوع العملية', 'Action'], [['CREATE', 'إنشاء', 'Create'], ['UPDATE', 'تعديل', 'Update'], ['DELETE', 'حذف', 'Delete'], ['LOGIN', 'دخول', 'Login']], ['كل العمليات', 'All'], 'actionKey');
const userFilter = () => statusField(['المستخدم', 'User'], USERS.map((u) => [u, u, u] as [string, string, string]), ['كل المستخدمين', 'All users'], 'user');
export const auditSimple: PageFactory = () => ({
  title: ['سجل التدقيق', 'Audit log'], crumbs: trail(here('سجل التدقيق', 'Audit log')), filters: [searchField(), userFilter(), actionFilter()],
  sections: [{ rows: logs(), columns: [col('time', 'التاريخ والوقت', 'When', 'date'), col('user', 'المستخدم', 'User', 'num'), col('action', 'العملية', 'Action'), col('description', 'الوصف', 'Description'), col('status', 'الحالة', 'Status', 'status')] }],
});
export const auditFull: PageFactory = () => ({
  title: ['سجل العمليات الكامل', 'Full audit log'], crumbs: trail(here('سجل العمليات', 'Audit trail')), actions: [EXCEL, PRINT],
  stats: [stat('العمليات', 'Operations', logs().length, 'clipboard'), stat('فاشلة', 'Failed', logs().filter((l) => l['status'] === 'failed').length, 'alert', 'danger'), stat('عمليات حذف', 'Deletions', logs().filter((l) => l['actionKey'] === 'DELETE').length, 'trash', 'warn')],
  filters: [searchField(), userFilter(), actionFilter(), sel('company', 'الشركة', 'Company', choose([COMPANY], ['كل الشركات', 'All companies'])), check('suspicious', 'العمليات المشبوهة فقط', 'Suspicious only', false), statusField(['مستوى الأهمية', 'Severity'], [['high', 'مهمة', 'High'], ['normal', 'عادية', 'Normal']], ['الكل', 'All'], 'severity'), statusField(['الحالة', 'Status'], [['success', 'نجحت', 'Succeeded'], ['failed', 'فشلت', 'Failed']]), fromField(), toField()],
  sections: [{ rows: logs(), columns: [col('time', 'التاريخ والوقت', 'When', 'date'), col('user', 'المستخدم', 'User', 'num'), col('action', 'العملية', 'Action'), col('description', 'الوصف', 'Description'), col('severity', 'الأهمية', 'Severity', 'status'), col('status', 'الحالة', 'Status', 'status'), col('ip', 'IP', 'IP', 'num')], rowActions: [{ label: ['تفاصيل', 'Details'], icon: 'eye', link: (r) => `/settings/audit-logs/database/${r.id}` }] }],
});
export const auditDetail: PageFactory = (id) => {
  const l = pick(logs(), id);
  return { title: ['تفاصيل العملية', 'Operation details'], crumbs: trail({ label: ['سجل العمليات', 'Audit trail'], link: '/settings/audit-logs/database' }, here(`#${l.id}`, `#${l.id}`)), actions: [back('/settings/audit-logs/database')],
    info: [{ title: ['العملية', 'Operation'], items: [{ label: ['الوقت', 'When'], value: String(l['time']), type: 'num' }, { label: ['المستخدم', 'User'], value: String(l['user']) }, { label: ['العملية', 'Action'], value: l['action'] as L }, { label: ['الوصف', 'Description'], value: l['description'] as L }, { label: ['عنوان IP', 'IP'], value: String(l['ip']), type: 'num' }, { label: ['الحالة', 'Status'], value: String(l['status']), type: 'status' }] }] };
};

/* ---------- accounting settings ---------- */
export const closingAccounts: PageFactory = () => ({
  title: ['إعدادات حسابات الإقفال', 'Closing account settings'], crumbs: trail(here('حسابات الإقفال', 'Closing accounts')), actions: [{ label: ['التفاصيل', 'Details'], icon: 'eye', link: '/settings/closing-accounts/1' }, add('إضافة إعدادات', 'New setting', '/settings/closing-accounts/add')],
  sections: [{ rows: [{ id: 1, company: COMPANY, summary: '3102 - الأرباح المحتجزة', retained: '3102', status: 'active' }], columns: [col('company', 'الشركة', 'Company'), col('summary', 'ملخص الدخل', 'Income summary'), col('retained', 'الأرباح المحتجزة', 'Retained earnings', 'num'), col('status', 'الحالة', 'Status', 'status')], rowActions: [edit(() => '/settings/closing-accounts/add'), del()] }],
});
export const closingAccountsForm: PageFactory = () => formPage({ title: ['إعداد حسابات الإقفال', 'Closing accounts'], crumbs: trail({ label: ['حسابات الإقفال', 'Closing accounts'], link: '/settings/closing-accounts' }, here('إعداد', 'Setup')), back: '/settings/closing-accounts', blocks: [[['الحسابات', 'Accounts'], [sel('company', 'الشركة', 'Company', choose([COMPANY])), sel('summary', 'حساب ملخص الدخل', 'Income summary account', accounts), sel('retained', 'حساب الأرباح المحتجزة', 'Retained earnings account', accounts), sel('revenue', 'حساب إقفال الإيرادات', 'Revenue closing account', accounts), sel('expense', 'حساب إقفال المصروفات', 'Expense closing account', accounts), check('active', 'نشط', 'Active')]]] });
export const autoJournal: PageFactory = () => formPage({ title: ['إعدادات القيود التلقائية', 'Automatic entry settings'], crumbs: trail(here('القيود التلقائية', 'Automatic entries')), back: '/settings/admin', blocks: [[['عام', 'General'], [check('enabled', 'تفعيل إنشاء القيود التلقائية', 'Create entries automatically'), check('post', 'ترحيل القيود تلقائياً (غير مستحسن)', 'Post automatically (not advised)', false), sel('invoiceCredit', 'الحساب الدائن للفواتير العادية', 'Credit account for invoices', accounts), sel('advanceCredit', 'الحساب الدائن للدفعات المقدمة', 'Credit account for advances', accounts)]]] });
export const paymentAccounts: PageFactory = () => formPage({ title: ['إعدادات حسابات الدفع', 'Payment account settings'], crumbs: trail(here('حسابات الدفع', 'Payment accounts')), back: '/settings/admin', blocks: ([['check', 'شيك', 'Check'], ['transfer', 'تحويل بنكي', 'Bank transfer'], ['cash', 'نقداً', 'Cash']] as const).map(([k, ar, en]) => [[ar, en] as L, [sel(`${k}_clearing`, 'شيكات تحت الصرف', 'Checks in clearing', accounts), sel(`${k}_settling`, 'مدفوعات تحت التسوية', 'Payments in settlement', accounts), sel(`${k}_cash`, 'النقدية في الصندوق', 'Cash on hand', accounts)]] as [L, ReturnType<typeof sel>[]]) });
export const systemSettings: PageFactory = () => formPage({ title: ['الإعدادات العامة للنظام', 'General system settings'], crumbs: trail(here('إعدادات النظام', 'System')), back: '/settings/admin', blocks: [
  [['عام', 'General'], [fld('name', 'اسم النظام', 'System name', 'text', { value: 'نظام إدارة الموارد' }), sel('lang', 'اللغة الافتراضية', 'Default language', tri(['ar', 'العربية', 'Arabic'], ['en', 'الإنجليزية', 'English'])), fld('session', 'مدة الجلسة (دقيقة)', 'Session length (minutes)', 'number', { value: '60' }), check('backup', 'نسخ احتياطي يومي', 'Daily backup')]],
  [['إصدار جديد', 'New release'], [fld('version', 'رقم الإصدار الجديد', 'New version number'), fld('notes', 'وصف الإصدار (اختياري)', 'Release notes', 'textarea')]],
] });
export const signatureSettings: PageFactory = () => ({
  title: ['إعدادات التوقيعات', 'Signature settings'], desc: ['أدوار التوقيع على استمارات الدفع', 'Signing roles on payment forms'], crumbs: trail(here('التوقيعات', 'Signatures')), actions: [{ label: ['شاشة التوقيعات', 'Signatures screen'], icon: 'pen', link: '/payables/signatures' }],
  sections: [{ rows: [['المحاسب', 'Accountant'], ['مدير الحسابات', 'Accounts manager'], ['المدير المالي', 'Finance director']].map(([ar, en], i) => ({ id: i + 1, order: i + 1, name: [ar, en] as L, status: 'active', created: '2026-02-01' })), columns: [col('order', 'الترتيب', 'Order', 'num'), col('name', 'اسم الدور', 'Role'), col('status', 'الحالة', 'Status', 'status'), col('created', 'تاريخ الإنشاء', 'Created', 'date')], rowActions: [toggle, del()] }],
  form: { blocks: [{ title: ['توقيعي', 'My signature'], fields: [fld('currentPin', 'الرقم السري الحالي', 'Current PIN', 'password'), fld('newPin', 'الرقم السري الجديد', 'New PIN', 'password'), fld('confirmPin', 'تأكيد الرقم السري', 'Confirm PIN', 'password')] }, { title: ['إضافة دور توقيع', 'New signing role'], fields: [req('name', 'اسم الدور', 'Role name'), fld('order', 'الترتيب', 'Order', 'number'), fld('image', 'صورة التوقيع', 'Signature image', 'file')] }], submit: { label: ['إضافة', 'Add'], link: '/settings/signatures' }, reset: true },
});

/* ---------- closing ---------- */
const yearRows = (): Row[] => fiscalYears().map((y, i) => ({ ...y, closed: i ? `${y['year']}-12-31` : '—', status: i ? 'closed' : 'open', entries: [1040, 912, 870][i], user: 'admin' }));
const yearColumns = (link: (r: Row) => string) => [col('name', 'السنة المالية', 'Fiscal year', undefined, link), col('closed', 'تاريخ الإقفال', 'Closed on', 'date'), col('status', 'الحالة', 'Status', 'status'), col('entries', 'عدد القيود', 'Entries', 'num'), col('user', 'أنشأ بواسطة', 'By', 'num')];
const fyLink = (r: Row) => `/settings/fiscal-year-management/${r.id}`;
export const fyManagement: PageFactory = () => ({
  title: ['إدارة السنوات المالية', 'Fiscal year management'], crumbs: trail(here('السنوات المالية', 'Fiscal years')), actions: [add('سنة مالية جديدة', 'New fiscal year', '/accounting/fiscal-years/new'), { label: ['التقارير التاريخية', 'Historical reports'], icon: 'archive', link: '/settings/historical-reports' }],
  sections: [{ rows: yearRows(), columns: yearColumns(fyLink), rowActions: [view(fyLink), { label: ['إقفال', 'Close'], icon: 'lock', link: () => '/settings/year-end-closing', visible: (r) => r['status'] === 'open' }, { label: ['إعادة فتح', 'Reopen'], icon: 'unlock', visible: (r) => r['status'] === 'closed', confirm: ['إعادة فتح السنة؟', 'Reopen the year?'], apply: (r) => ({ ...r, status: 'open', closed: '—' }) }] }],
});
export const fyDetails: PageFactory = (id) => {
  const y = pick(yearRows(), id);
  return { title: y['name'] as L, crumbs: trail({ label: ['السنوات المالية', 'Fiscal years'], link: '/settings/fiscal-year-management' }, { label: y['name'] as L }), actions: [EXCEL, PRINT, back('/settings/fiscal-year-management')],
    stats: [stat('عدد القيود', 'Entries', Number(y['entries']), 'journal'), stat('الفترات', 'Periods', 12, 'calendar', 'info')],
    sections: [{ title: ['الفترات', 'Periods'], rows: Array.from({ length: 12 }, (_, i) => ({ id: i + 1, name: [`فترة ${i + 1}`, `Period ${i + 1}`] as L, start: `${y['year']}-${String(i + 1).padStart(2, '0')}-01`, end: `${y['year']}-${String(i + 1).padStart(2, '0')}-28`, status: y['status'], current: (i === 11 ? ['نعم', 'Yes'] : ['لا', 'No']) as L })), columns: [col('name', 'اسم الفترة', 'Period'), col('start', 'تاريخ البداية', 'Start', 'date'), col('end', 'تاريخ النهاية', 'End', 'date'), col('status', 'الحالة', 'Status', 'status'), col('current', 'الحالية', 'Current')] }, { title: ['قيود السنة', 'Entries'], rows: [1040, 1039, 1038].map((n, i) => ({ id: n, number: `JV-${y['year']}-${n}`, description: ['قيد تسوية', 'Adjustment'] as L, date: `${y['year']}-12-${20 - i}`, amount: 12500 * (i + 1) })), columns: [col('number', 'رقم القيد', 'Entry', 'num'), col('description', 'الوصف', 'Description'), col('date', 'التاريخ', 'Date', 'date'), col('amount', 'المبلغ', 'Amount', 'money')] }, { title: ['التقارير المحفوظة', 'Saved reports'], rows: [['ميزان المراجعة', 'Trial balance', '420 KB'], ['قائمة الدخل', 'Income statement', '180 KB'], ['المركز المالي', 'Balance sheet', '210 KB']].map(([ar, en, size], i) => ({ id: i + 1, name: [ar, en] as L, kind: ['ختامي', 'Year-end'] as L, category: ['محاسبي', 'Accounting'] as L, size, created: `${y['year']}-12-31` })), columns: [col('name', 'اسم التقرير', 'Report'), col('kind', 'نوع التقرير', 'Type'), col('category', 'فئة التقرير', 'Category'), col('created', 'تاريخ الإنشاء', 'Created', 'date'), col('size', 'حجم الملف', 'Size', 'num')], rowActions: [{ label: ['تحميل', 'Download'], icon: 'download' }] }] };
};
export const yearEnd: PageFactory = () => ({
  title: ['إقفال نهاية السنة', 'Year-end closing'], crumbs: trail(here('إقفال السنة', 'Year-end')),
  notices: [{ kind: 'warn', lines: [['الإقفال ينشئ قيود إقفال ويمنع التعديل على السنة', 'Closing posts closing entries and locks the year']] }],
  sections: [{ rows: yearRows(), columns: yearColumns(fyLink), rowActions: [{ label: ['معاينة الإقفال', 'Preview closing'], icon: 'eye', link: (r) => `/settings/year-end-closing/${r.id}`, visible: (r) => r['status'] === 'open' }, view(fyLink)] }],
});
export const yearPreview: PageFactory = (id) => {
  const y = pick(yearRows(), id);
  return { title: ['معاينة الإقفال', 'Closing preview'], desc: y['name'] as L, crumbs: trail({ label: ['إقفال السنة', 'Year-end'], link: '/settings/year-end-closing' }, here('معاينة', 'Preview')), actions: [doIt('تنفيذ الإقفال', 'Run closing', 'lock'), back('/settings/year-end-closing')],
    stats: [stat('الإيرادات', 'Revenue', '4,580,000', 'coins', 'info'), stat('المصروفات', 'Expenses', '3,180,000', 'receipt', 'warn'), stat('صافي الفائض', 'Net surplus', '1,400,000', 'wallet', 'violet')],
    sections: [{ title: ['قيود الإقفال المتوقعة', 'Expected closing entries'], rows: [{ id: 1, account: ['5 - الإيرادات', '5 - Revenue'] as L, debit: 4580000, credit: 0 }, { id: 2, account: ['4 - المصروفات', '4 - Expenses'] as L, debit: 0, credit: 3180000 }, { id: 3, account: ['3102 - الأرباح المحتجزة', '3102 - Retained earnings'] as L, debit: 0, credit: 1400000 }], columns: [col('account', 'الحساب', 'Account'), { key: 'debit', label: ['مدين', 'Debit'], type: 'money', total: true }, { key: 'credit', label: ['دائن', 'Credit'], type: 'money', total: true }] }] };
};
export const historical: PageFactory = () => ({
  title: ['التقارير التاريخية', 'Historical reports'], crumbs: trail(here('التقارير التاريخية', 'Historical reports')),
  filters: [searchField(), sel('kind', 'نوع التقرير', 'Report type', choose([['ميزان المراجعة', 'Trial balance'], ['قائمة الدخل', 'Income statement'], ['المركز المالي', 'Balance sheet']], ['كل الأنواع', 'All types'])), statusField(['السنة المالية', 'Fiscal year'], [['2025', '2025', '2025'], ['2024', '2024', '2024']], ['كل السنوات', 'All years'], 'year')],
  sections: [{ rows: ['2025', '2024'].flatMap((year, j) => [['ميزان المراجعة', 'Trial balance'], ['قائمة الدخل', 'Income statement'], ['المركز المالي', 'Balance sheet']].map(([ar, en], i) => ({ id: j * 3 + i + 1, name: [ar, en] as L, year, created: `${year}-12-31`, size: `${180 + i * 90} KB` }))), columns: [col('name', 'اسم التقرير', 'Report'), col('year', 'السنة المالية', 'Year', 'num'), col('created', 'تاريخ الإنشاء', 'Created', 'date'), col('size', 'حجم الملف', 'Size', 'num')], rowActions: [view((r) => `/settings/historical-reports/${r.id}`), { label: ['تحميل', 'Download'], icon: 'download' }] }],
});

/* ---------- hubs & documentation ---------- */
const link = (ar: string, en: string, to: string) => ({ label: [ar, en] as L, link: to });
export const admin = (): HubConfig => ({
  title: ['لوحة الإدارة', 'Administration'], desc: ['كل إعدادات النظام في مكان واحد', 'Every system setting in one place'], crumbs: trail(here('لوحة الإدارة', 'Admin panel')), actions: [],
  cards: [
    { title: ['حسابي', 'My account'], desc: ['الملف الشخصي والتوقيعات', 'Profile and signatures'], icon: 'user', links: [link('الملف الشخصي', 'My profile', '/settings/profile'), link('أقسام المستخدمين', 'User departments', '/settings/user-departments'), link('الأدوار التلقائية', 'Automatic roles', '/settings/automatic-roles'), link('مستخدمو الشركة', 'Company users', '/settings/companies/1/users')] },
    { title: ['صفحات إضافية', 'More screens'], desc: ['التقارير التاريخية والدخول', 'Historical reports and sign-in'], icon: 'archive', links: [link('لوحة التقارير التاريخية', 'Historical dashboard', '/settings/historical-reports/dashboard'), link('لوحة المديرين', 'Executives', '/settings/executives'), link('الدخول باختيار الشركة', 'Company sign-in', '/settings/login-company'), link('شاشة الترحيب', 'Welcome screen', '/settings/welcome')] },
    { title: ['الشركات والفروع', 'Companies and branches'], desc: ['بيانات المؤسسة', 'Organisation data'], icon: 'building', links: [link('الشركات', 'Companies', '/settings/companies'), link('الفروع', 'Branches', '/settings/branches')] },
    { title: ['المستخدمين والصلاحيات', 'Users and permissions'], desc: ['من يرى ماذا', 'Who sees what'], icon: 'shield', links: [link('المستخدمين', 'Users', '/settings/users'), link('الأدوار', 'Roles', '/settings/roles'), link('سجل العمليات', 'Audit trail', '/settings/audit-logs/database')] },
    { title: ['الإعدادات المحاسبية', 'Accounting settings'], desc: ['القيود والحسابات', 'Entries and accounts'], icon: 'calculator', links: [link('القيود التلقائية', 'Automatic entries', '/settings/auto-journal'), link('حسابات الدفع', 'Payment accounts', '/payables/settings/payment-accounts'), link('حسابات الإقفال', 'Closing accounts', '/settings/closing-accounts')] },
    { title: ['الإقفال', 'Closing'], desc: ['السنوات المالية', 'Fiscal years'], icon: 'calendar', links: [link('السنوات المالية', 'Fiscal years', '/settings/fiscal-year-management'), link('إقفال نهاية السنة', 'Year-end closing', '/settings/year-end-closing')] },
  ],
});
export const userGuide: PageFactory = () => ({
  title: ['دليل الاستخدام الشامل', 'Complete user guide'], crumbs: trail(here('دليل الاستخدام', 'User guide')), filters: [searchField()],
  sections: [{ title: ['مثال على قيد محاسبي متوازن', 'A balanced entry example'], rows: [{ id: 1, account: ['1101 - الصندوق', '1101 - Cash'], debit: 5000, credit: 0 }, { id: 2, account: ['4101 - الإيرادات', '4101 - Revenue'], debit: 0, credit: 5000 }], columns: [col('account', 'الحساب', 'Account'), col('debit', 'مدين', 'Debit', 'money'), col('credit', 'دائن', 'Credit', 'money')] }, { rows: MODULES.map(([k, ar, en], i) => ({ id: i + 1, module: [ar, en] as L, content: [`خطوات العمل الأساسية في قسم ${ar}`, `Core workflows of ${en}`] as L, k })), columns: [col('module', 'القسم', 'Module'), col('content', 'المحتوى', 'Content')], rowActions: [view((r) => (r['k'] === 'settings' ? '/settings/admin' : r['k'] === 'accounting' ? '/accounting/journal' : `/${r['k']}`))] }],
});
export const adminDocs: PageFactory = () => ({
  title: ['مركز التوثيق الإداري', 'Admin documentation'], crumbs: trail(here('التوثيق', 'Documentation')), filters: [searchField()],
  sections: [{ rows: [['دليل حذف الفواتير', 'Invoice deletion guide'], ['أدوات إدارة الفواتير', 'Invoice management tools'], ['ملخص الحماية', 'Protection summary'], ['دليل القيود التلقائية', 'Automatic entries guide']].map(([ar, en], i) => ({ id: i + 1, title: [ar, en] as L, updated: `2026-0${i + 5}-1${i}` })), columns: [col('title', 'المستند', 'Document'), col('updated', 'آخر تحديث', 'Updated', 'date')], rowActions: [{ label: ['عرض', 'View'], icon: 'eye' }] }],
});
