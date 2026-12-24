import { L } from '../../core/i18n';
import { PageFactory } from '../accounting/models/config';
import { Field, Row } from '../accounting/models/page.models';
import { ACCOUNTS, BRANCHES, branchOf } from '../../shared/mock-data/accounting';
import { pick } from '../../shared/mock-data/payables';
import { EXCEL, PDF, PRINT, REFRESH, back, branchField, here, searchField, statusField } from '../accounting/pages/common';
import { add, check, choose, col, del, doIt, edit, fill, fld, formPage, mode, moduleTrail, req, sel, stat, sum$, tri, view } from '../../shared/kit';
import { components, departments, employees, periods } from './data';

const trail = moduleTrail('الموارد البشرية', 'Human resources', '/hr/employees');
const C_EMP = { label: ['الموظفون', 'Employees'] as L, link: '/hr/employees' };
const C_DEP = { label: ['الأقسام', 'Departments'] as L, link: '/hr/departments' };
const C_COMP = { label: ['مكونات الراتب', 'Salary components'] as L, link: '/hr/salary-components' };
const C_PER = { label: ['فترات الرواتب', 'Payroll periods'] as L, link: '/hr/payroll-periods' };
const EMP_STATUS: [string, string, string][] = [['active', 'نشط', 'Active'], ['inactive', 'غير نشط', 'Inactive'], ['terminated', 'منتهي', 'Terminated'], ['on_leave', 'في إجازة', 'On leave']];
const ACTIVE: [string, string, string][] = [['active', 'نشط', 'Active'], ['inactive', 'غير نشط', 'Inactive']];
const emp = (r: Row) => `/hr/employees/${r.id}`;
const empColumns = [col('number', 'رقم الموظف', 'Number', 'num', emp), col('name', 'الاسم', 'Name'), col('position', 'المنصب', 'Position'), col('status', 'الحالة', 'Status', 'status')];

export const employeeList: PageFactory = () => ({
  title: ['قائمة الموظفين', 'Employees'], crumbs: trail(here('الموظفون', 'Employees')), actions: [add('إضافة موظف جديد', 'New employee', '/hr/employees/add'), REFRESH],
  filters: [searchField(['البحث', 'Search'], ['رقم الموظف، الاسم، أو البريد الإلكتروني', 'Number, name or email']), sel('company', 'الشركة', 'Company', choose([['الغرفة التجارية', 'Chamber of Commerce']], ['جميع الشركات', 'All companies'])), branchField(['الفرع الرئيسي', 'Main branch']), sel('sub', 'الفرع الفرعي', 'Sub-branch', choose([], ['اختر فرع فرعي', 'Choose sub-branch'])), statusField(['الحالة', 'Status'], EMP_STATUS, ['جميع الحالات', 'All'])],
  sections: [{ rows: employees(), empty: ['لا توجد موظفين', 'No employees'], columns: [col('photo', 'الصورة', 'Photo'), col('number', 'رقم الموظف', 'Number', 'num', emp), col('name', 'الاسم', 'Name'), col('email', 'البريد الإلكتروني', 'Email', 'num'), col('company', 'الشركة', 'Company'), col('branch', 'الفرع', 'Branch'), col('position', 'المنصب', 'Position'), col('status', 'الحالة', 'Status', 'status')],
    rowActions: [view(emp), edit((r) => `/hr/employees/${r.id}/edit`), del(['حذف هذا الموظف؟', 'Delete this employee?'])] }],
});

const DOCS: [string, string][] = [['بطاقة الهوية', 'ID card'], ['جواز السفر', 'Passport'], ['عقد العمل', 'Contract'], ['شهادة مؤهل', 'Certificate'], ['أخرى', 'Other']];
export const employeeDetail: PageFactory = (id) => {
  const e = pick(employees(), id);
  const item = (ar: string, en: string, key: string, type?: 'status' | 'num') => ({ label: [ar, en] as L, value: e[key] as L, type });
  return {
    title: ['تفاصيل الموظف', 'Employee details'], desc: e['name'] as L, crumbs: trail(C_EMP, here('التفاصيل', 'Details')),
    actions: [{ label: ['تعديل الموظف', 'Edit'], icon: 'edit', kind: 'primary', link: `${emp(e)}/edit` }, { label: ['رفع مستند', 'Upload document'], icon: 'upload', link: `${emp(e)}/documents/add` }, back('/hr/employees')],
    info: [{ title: ['البيانات الوظيفية', 'Job'], items: [item('رقم الموظف', 'Number', 'number', 'num'), item('الاسم', 'Name', 'name'), item('المنصب', 'Position', 'position'), item('القسم', 'Department', 'department'), item('الفرع', 'Branch', 'branch'), item('المدير المباشر', 'Manager', 'manager'), item('البريد الإلكتروني', 'Email', 'email', 'num'), item('الحالة', 'Status', 'status', 'status')] }],
    sections: [
      { title: ['المعلومات المالية', 'Salary structure'], rows: components().map((c, i) => ({ id: i + 1, component: c['name'], type: c['type'], value: [Number(e['salary']), 1200, 600, 1100, 800][i] })), columns: [col('component', 'المكون', 'Component'), col('type', 'النوع', 'Type'), col('value', 'القيمة', 'Value', 'money')] },
      { title: ['المستندات', 'Documents'], rows: [{ id: 1, type: ['عقد العمل', 'Contract'] as L, title: ['عقد التعيين', 'Employment contract'] as L, description: '—', uploaded: '2026-01-10' }], columns: [col('type', 'نوع الوثيقة', 'Type'), col('title', 'العنوان', 'Title'), col('description', 'الوصف', 'Description'), col('uploaded', 'تم الرفع في', 'Uploaded', 'date')], rowActions: [del()] },
    ],
  };
};

export const employeeDocument: PageFactory = (id) => formPage({ title: ['رفع مستند للموظف', 'Upload employee document'], desc: pick(employees(), id)['name'] as L, crumbs: trail(C_EMP, here('رفع مستند', 'Upload')), back: `/hr/employees/${id}`, submit: ['رفع المستند', 'Upload'],
  blocks: [[['المستند', 'Document'], [req('type', 'نوع المستند', 'Type', 'select', { options: choose(DOCS) }), req('title', 'عنوان المستند', 'Title'), req('file', 'الملف', 'File', 'file'), fld('description', 'الوصف (اختياري)', 'Description', 'textarea')]]] });

const employeeForm = (row?: Row) => {
  const m = mode(row, 'إضافة موظف جديد', 'New employee', 'تعديل بيانات الموظف', 'Edit employee');
  const blocks: [L, Field[]][] = [
    [['البيانات الشخصية', 'Personal'], [req('number', 'رقم الموظف', 'Employee number'), req('first', 'الاسم الأول', 'First name'), req('last', 'اسم العائلة', 'Last name'), req('email', 'البريد الإلكتروني', 'Email'), fld('phone', 'رقم الهاتف', 'Phone'), fld('birth', 'تاريخ الميلاد', 'Birth date', 'date'), sel('gender', 'الجنس', 'Gender', choose([['ذكر', 'Male'], ['أنثى', 'Female']])), sel('marital', 'الحالة الاجتماعية', 'Marital status', choose([['أعزب', 'Single'], ['متزوج', 'Married'], ['مطلق', 'Divorced'], ['أرمل', 'Widowed']])), fld('nationality', 'الجنسية', 'Nationality'), fld('nid', 'رقم الهوية', 'ID number'), fld('fingerprint', 'رقم البصمة (اختياري)', 'Fingerprint ID'), fld('picture', 'الصورة الشخصية (اختياري)', 'Photo', 'file')]],
    [['جهة اتصال الطوارئ', 'Emergency contact'], [fld('ename', 'اسم جهة الاتصال الطارئ', 'Name'), fld('ephone', 'رقم هاتف جهة الاتصال الطارئ', 'Phone'), fld('erelation', 'صلة القرابة بجهة الاتصال الطارئ', 'Relation')]],
    [['المؤهلات', 'Education'], [fld('level', 'المستوى التعليمي', 'Level'), fld('major', 'التخصص', 'Major'), fld('university', 'الجامعة/المؤسسة التعليمية', 'University'), fld('year', 'سنة التخرج', 'Graduation year', 'number')]],
    [['البيانات الوظيفية', 'Job'], [req('company', 'الشركة', 'Company', 'select', { options: choose([['الغرفة التجارية', 'Chamber of Commerce']]) }), req('branch', 'الفرع', 'Branch', 'select', { options: choose(BRANCHES) }), sel('department', 'القسم', 'Department', choose(departments().map((d) => d['name'] as L))), sel('manager', 'المدير المباشر', 'Manager', choose(employees().map((e) => e['name'] as L))), fld('position', 'المنصب', 'Position'), fld('hired', 'تاريخ التوظيف', 'Hire date', 'date'), sel('status', 'الحالة', 'Status', tri(...EMP_STATUS)), check('canManage', 'مدير (يمكن أن يكون تحته موظفين)', 'Can manage others', false)]],
    [['البيانات البنكية', 'Bank'], [fld('bank', 'اسم البنك', 'Bank'), fld('account', 'رقم الحساب البنكي', 'Account number'), fld('bankBranch', 'فرع البنك', 'Bank branch'), fld('iban', 'IBAN', 'IBAN')]],
    [['العنوان', 'Address'], [fld('city', 'المدينة', 'City'), fld('state', 'الولاية/المقاطعة', 'State'), fld('postal', 'الرمز البريدي', 'Postal code'), fld('country', 'البلد', 'Country'), fld('address', 'العنوان', 'Address', 'textarea')]],
  ];
  if (row) {
    const [first, ...rest] = (row['name'] as L)[0].split(' ');
    const data: Row = { ...row, first, last: rest.join(' ') };
    blocks.forEach((b) => (b[1] = fill(b[1], data)));
  }
  return formPage({ title: m.title, crumbs: trail(C_EMP, m.crumb), back: '/hr/employees', blocks, submit: row ? ['تحديث الموظف', 'Update'] : ['حفظ الموظف', 'Save'] });
};
export const employeeNew: PageFactory = () => employeeForm();
export const employeeEdit: PageFactory = (id) => employeeForm(pick(employees(), id));

const dep = (r: Row) => `/hr/departments/${r.id}`;
export const departmentList: PageFactory = () => ({
  title: ['قائمة الأقسام', 'Departments'], crumbs: trail(here('الأقسام', 'Departments')), actions: [add('إضافة قسم جديد', 'New department', '/hr/departments/add'), REFRESH],
  filters: [searchField(['البحث', 'Search'], ['البحث بالاسم أو الرمز', 'Name or code']), branchField(), statusField(['الحالة', 'Status'], ACTIVE, ['الجميع', 'All'])],
  sections: [{ rows: departments(), empty: ['لا توجد أقسام', 'No departments'], columns: [col('code', 'الرمز', 'Code', 'num'), col('name', 'الاسم', 'Name', 'text', dep), col('branch', 'الفرع', 'Branch'), col('manager', 'مدير القسم', 'Manager'), col('count', 'عدد الموظفين', 'Employees', 'num'), col('status', 'الحالة', 'Status', 'status')],
    rowActions: [view(dep), edit((r) => `/hr/departments/${r.id}/edit`), del(['حذف هذا القسم؟', 'Delete this department?'])] }],
});
export const departmentDetail: PageFactory = (id) => {
  const d = pick(departments(), id);
  const item = (ar: string, en: string, key: string, type?: 'status' | 'num') => ({ label: [ar, en] as L, value: d[key] as L, type });
  return {
    title: ['تفاصيل القسم', 'Department details'], desc: d['name'] as L, crumbs: trail(C_DEP, here('التفاصيل', 'Details')),
    actions: [{ label: ['عرض الهيكل الهرمي', 'Hierarchy'], icon: 'tree', link: `${dep(d)}/hierarchy` }, { label: ['تعديل', 'Edit'], icon: 'edit', kind: 'primary', link: `${dep(d)}/edit` }, { label: ['حذف', 'Delete'], icon: 'trash', kind: 'danger', confirm: ['حذف هذا القسم؟', 'Delete this department?'] }, back('/hr/departments')],
    info: [{ title: ['معلومات القسم', 'Department'], items: [item('الرمز', 'Code', 'code', 'num'), item('الاسم', 'Name', 'name'), item('الفرع', 'Branch', 'branch'), item('مدير القسم', 'Manager', 'manager'), item('الوصف', 'Description', 'description'), item('الحالة', 'Status', 'status', 'status'), { label: ['عدد الموظفين', 'Employees'], value: String(d['count']), type: 'num' }, { label: ['تاريخ الإنشاء', 'Created'], value: '2026-01-05', type: 'num' }, { label: ['تاريخ التحديث', 'Updated'], value: '2026-12-01', type: 'num' }] }],
    sections: [{ title: ['الموظفون في هذا القسم', 'Employees'], rows: employees().filter((e) => (e['department'] as L)[1] === (d['name'] as L)[1]), columns: empColumns }],
  };
};
const departmentForm = (row?: Row) => {
  const m = mode(row, 'إضافة قسم جديد', 'New department', 'تعديل القسم', 'Edit department');
  const fields = [req('name', 'اسم القسم', 'Name'), req('code', 'رمز القسم', 'Code'), req('branch', 'الفرع', 'Branch', 'select', { options: choose(BRANCHES) }), sel('manager', 'مدير القسم', 'Manager', choose(employees().map((e) => e['name'] as L))), check('active', 'نشط', 'Active'), fld('description', 'الوصف', 'Description', 'textarea')];
  return formPage({ title: m.title, crumbs: trail(C_DEP, m.crumb), back: '/hr/departments', blocks: [[['بيانات القسم', 'Department'], fill(fields, row)]], submit: row ? ['حفظ التعديلات', 'Save changes'] : ['إضافة القسم', 'Add department'] });
};
export const departmentNew: PageFactory = () => departmentForm();
export const departmentEdit: PageFactory = (id) => departmentForm(pick(departments(), id));

const comp = (r: Row) => `/hr/salary-components/${r.id}/edit`;
export const componentList: PageFactory = () => ({
  title: ['قائمة مكونات الراتب', 'Salary components'], crumbs: trail(here('مكونات الراتب', 'Salary components')), actions: [add('إضافة مكون راتب جديد', 'New component', '/hr/salary-components/add'), REFRESH],
  filters: [searchField(['البحث', 'Search'], ['رمز أو اسم المكون', 'Code or name']), statusField(['النوع', 'Type'], [['earning', 'مستحقات', 'Earnings'], ['deduction', 'خصومات', 'Deductions']], ['جميع الأنواع', 'All types'], 'typeKey'), statusField(['الحالة', 'Status'], ACTIVE, ['جميع الحالات', 'All'])],
  sections: [{ rows: components(), empty: ['لا توجد مكونات راتب', 'No components'], columns: [col('code', 'الرمز', 'Code', 'num'), col('name', 'الاسم', 'Name'), col('type', 'النوع', 'Type'), col('account', 'الحساب', 'Account', 'num'), col('status', 'الحالة', 'Status', 'status')], rowActions: [edit(comp), del(['حذف هذا المكون؟', 'Delete this component?'])] }],
});
const componentForm = (row?: Row) => {
  const m = mode(row, 'إضافة مكون راتب جديد', 'New salary component', 'تعديل مكون الراتب', 'Edit salary component');
  const basic = [req('code', 'رمز المكون', 'Code'), req('name', 'اسم المكون', 'Name'), req('typeKey', 'نوع المكون', 'Type', 'select', { options: tri(['earning', 'مستحقات', 'Earning'], ['deduction', 'خصومات', 'Deduction']), value: 'earning' }), sel('status', 'الحالة', 'Status', tri(...ACTIVE)), fld('description', 'الوصف', 'Description', 'textarea')];
  const acct = [sel('account', 'الحساب', 'Account', [{ value: '', label: ['-- اختر الحساب --', '-- Account --'] }, ...ACCOUNTS.filter((a) => a.level === 3).map((a) => ({ value: a.code, label: [`${a.code} - ${a.name[0]}`, `${a.code} - ${a.name[1]}`] as L }))])];
  return formPage({ title: m.title, crumbs: trail(C_COMP, m.crumb), back: '/hr/salary-components', blocks: [[['المعلومات الأساسية', 'Basics'], fill(basic, row)], [['معلومات المحاسبية', 'Accounting'], fill(acct, row)]], submit: row ? ['حفظ التغييرات', 'Save changes'] : ['حفظ المكون', 'Save component'] });
};
export const componentNew: PageFactory = () => componentForm();
export const componentEdit: PageFactory = (id) => componentForm(pick(components(), id));

export const periodList: PageFactory = () => ({
  title: ['فترات الرواتب', 'Payroll periods'], crumbs: trail(here('فترات الرواتب', 'Payroll periods')), actions: [add('إنشاء فترة جديدة', 'New period', '/hr/payroll-periods/add')],
  filters: [searchField(['البحث', 'Search'], ['البحث في الفترات...', 'Search periods...']), sel('company', 'الشركة', 'Company', choose([['الغرفة التجارية', 'Chamber of Commerce']], ['جميع الشركات', 'All companies'])), statusField(['الحالة', 'Status'], [['open', 'مفتوحة', 'Open'], ['closed', 'مقفلة', 'Closed'], ['locked', 'مؤمنة', 'Locked']], ['جميع الحالات', 'All'])],
  sections: [{ rows: periods(), columns: [col('name', 'اسم الفترة', 'Period'), col('branch', 'الفرع', 'Branch'), col('from', 'تاريخ البدء', 'From', 'date'), col('to', 'تاريخ الانتهاء', 'To', 'date'), col('status', 'الحالة', 'Status', 'status')],
    rowActions: [{ label: ['معالجة', 'Process'], icon: 'refresh', visible: (r) => r['status'] === 'open', link: (r) => `/hr/payroll-periods/${r.id}/process` }, { label: ['عرض قسائم الدفع', 'Payslips'], icon: 'receipt', link: (r) => `/hr/payroll-periods/${r.id}/payslips` }, edit((r) => `/hr/payroll-periods/${r.id}/edit`)] }],
});
const periodForm = (row?: Row) => {
  const m = mode(row, 'إنشاء فترة جديدة', 'New payroll period', 'تعديل الفترة', 'Edit period');
  const fields = [req('name', 'اسم الفترة', 'Period name'), sel('branch', 'الفرع', 'Branch', choose(BRANCHES)), req('from', 'تاريخ البدء', 'From', 'date'), req('to', 'تاريخ الانتهاء', 'To', 'date'), sel('status', 'الحالة', 'Status', tri(['open', 'مفتوحة', 'Open'], ['closed', 'مقفلة', 'Closed'], ['locked', 'مؤمنة', 'Locked']))];
  return formPage({ title: m.title, crumbs: trail(C_PER, m.crumb), back: '/hr/payroll-periods', blocks: [[['بيانات الفترة', 'Period'], fill(fields, row)]] });
};
export const periodNew: PageFactory = () => periodForm();
export const periodEdit: PageFactory = (id) => periodForm(pick(periods(), id));

const periodInfo = (p: Row) => [{ title: ['معلومات الفترة', 'Period'] as L, items: [{ label: ['اسم الفترة', 'Period'] as L, value: p['name'] as L }, { label: ['الفرع', 'Branch'] as L, value: branchOf(0) }, { label: ['من', 'From'] as L, value: String(p['from']), type: 'num' as const }, { label: ['إلى', 'To'] as L, value: String(p['to']), type: 'num' as const }, { label: ['الحالة', 'Status'] as L, value: String(p['status']), type: 'status' as const }] }];
const payColumns = [col('number', 'رقم الموظف', 'Number', 'num'), col('name', 'اسم الموظف', 'Employee'), col('position', 'المنصب', 'Position'), sum$('salary', 'الراتب الأساسي', 'Basic'), sum$('earnings', 'إجمالي المستحقات', 'Earnings'), sum$('deductions', 'إجمالي الخصومات', 'Deductions')];

export const payrollProcess: PageFactory = (id) => {
  const p = pick(periods(), id);
  return {
    title: ['معالجة الرواتب', 'Process payroll'], desc: p['name'] as L, crumbs: trail(C_PER, here('المعالجة', 'Process')), actions: [doIt('بدء معالجة الرواتب', 'Start processing', 'refresh'), back('/hr/payroll-periods')], info: periodInfo(p),
    sections: [{ title: ['حالة معالجة رواتب الموظفين', 'Processing status'], rows: employees().map((e, i) => ({ ...e, state: i < 3 ? 'done' : 'pending' })), columns: [...payColumns, col('state', 'الحالة', 'Status', 'status')] }],
  };
};
export const payslipList: PageFactory = (id) => {
  const p = pick(periods(), id);
  const slip = (r: Row) => `/hr/payslips/${r.id}`;
  return {
    title: ['قسائم الرواتب', 'Payslips'], desc: p['name'] as L, crumbs: trail(C_PER, here('القسائم', 'Payslips')), actions: [{ label: ['معالجة الرواتب', 'Process'], icon: 'refresh', link: `/hr/payroll-periods/${p.id}/process` }, PDF, EXCEL, back('/hr/payroll-periods')], info: periodInfo(p),
    filters: [searchField(['البحث', 'Search'], ['رقم الموظف أو الاسم', 'Number or name'])],
    sections: [{ rows: employees(), empty: ['لا توجد قسائم رواتب', 'No payslips'], columns: [...payColumns, sum$('net', 'صافي الراتب', 'Net')], rowActions: [view(slip), { label: ['طباعة', 'Print'], icon: 'print', link: slip }] }],
  };
};
export const payslipDetail: PageFactory = (id) => {
  const e = pick(employees(), id);
  const lines = (type: string, values: number[]) => components().filter((c) => c['typeKey'] === type).map((c, i) => ({ id: i + 1, component: c['name'], amount: values[i] }));
  const salary = Number(e['salary']);
  const earn = lines('earning', [salary, 1200, 600]);
  const ded = lines('deduction', [1100, 800]);
  const cols = [col('component', 'المكون', 'Component'), sum$('amount', 'المبلغ', 'Amount')];
  return {
    title: ['قسيمة الراتب', 'Payslip'], desc: ['الغرفة التجارية المصرية بالاسكندرية', 'Alexandria Chamber of Commerce'], crumbs: trail(C_PER, here('القسيمة', 'Payslip')), actions: [{ ...PRINT, label: ['طباعة القسيمة', 'Print payslip'] }, PDF, back('/hr/payroll-periods/1/payslips')],
    stats: [stat('إجمالي المستحقات', 'Earnings', (salary + 1800).toLocaleString('en-US'), 'trend'), stat('إجمالي الخصومات', 'Deductions', '1,900', 'down', 'danger'), stat('صافي الراتب', 'Net pay', (salary - 100).toLocaleString('en-US'), 'wallet', 'info')],
    info: [{ title: ['معلومات الموظف', 'Employee'], items: [{ label: ['رقم الموظف', 'Number'], value: String(e['number']), type: 'num' }, { label: ['الاسم', 'Name'], value: e['name'] as L }, { label: ['المنصب', 'Position'], value: e['position'] as L }, { label: ['القسم', 'Department'], value: e['department'] as L }] }, ...periodInfo(periods()[0])],
    sections: [{ title: ['المستحقات', 'Earnings'], rows: earn, columns: cols }, { title: ['الخصومات', 'Deductions'], rows: ded, columns: cols }],
  };
};
