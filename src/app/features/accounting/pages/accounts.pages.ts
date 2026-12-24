import { L } from '../../../core/i18n';
import { Field, Row, RowAction } from '../models/page.models';
import { PageFactory } from '../models/config';
import { ACCOUNTS, ACCOUNT_TYPES, Account, accountById, accountOptions, all, branchOf, day, typeLabel } from '../../../shared/mock-data/accounting';
import { C_ACCOUNTS, C_BUDGETS, EXCEL, PRINT, back, branchField, crumbs, fromField, here, searchField, statusField, toField } from './common';

export const accountRow = (a: Account): Row => ({
  id: a.code, code: a.code, name: a.name, type: typeLabel(a.type), typeKey: a.type, level: a.level,
  parent: a.parent ? accountById(a.parent).name : '—', balance: a.balance, status: a.active ? 'active' : 'inactive',
});
export const accountActions: RowAction[] = [
  { label: ['كشف الحساب', 'Statement'], icon: 'file', link: (r) => `/accounting/accounts/${r.id}/statement` },
  { label: ['قيود الحساب', 'Account entries'], icon: 'list', link: (r) => `/accounting/accounts/${r.id}/entries` },
  { label: ['تعديل الحساب', 'Edit account'], icon: 'edit', link: (r) => `/accounting/accounts/${r.id}/edit` },
  { label: ['حذف الحساب', 'Delete account'], icon: 'trash', danger: true, link: (r) => `/accounting/accounts/${r.id}/delete` },
];
export const accountFilters: Field[] = [
  searchField(),
  statusField(['نوع الحساب', 'Account type'], ACCOUNT_TYPES.map((o) => [o.value, ...(o.label as L)] as [string, string, string]), ['جميع الأنواع', 'All types'], 'typeKey'),
  statusField(['المستوى', 'Level'], [1, 2, 3, 4, 5, 6].map((n) => [String(n), `المستوى ${n}`, `Level ${n}`] as [string, string, string]), ['جميع المستويات', 'All levels'], 'level'),
  statusField(['الحالة', 'Status'], [['active', 'نشط', 'Active'], ['inactive', 'غير نشط', 'Inactive']]),
];

export const accountsList: PageFactory = () => ({
  title: ['قائمة الحسابات', 'Accounts list'],
  desc: ['إدارة شاملة لجميع الحسابات المحاسبية في النظام', 'Manage all accounts in the system'],
  crumbs: crumbs(here('قائمة الحسابات', 'Accounts list')),
  actions: [
    { label: ['حساب جديد', 'New account'], icon: 'plus', kind: 'primary', link: '/accounting/accounts/new' },
    { label: ['مستوى 3', 'Level 3'], icon: 'plusSquare', link: '/accounting/accounts/new-level3' },
    { label: ['شجرة الحسابات', 'Chart of accounts'], icon: 'tree', link: '/accounting/accounts/tree' },
    { label: ['رفع شجرة', 'Upload tree'], icon: 'upload', link: '/accounting/accounts/upload' },
    { ...EXCEL, label: ['تحميل Excel', 'Download Excel'] },
    { label: ['إصلاح ربط الحسابات', 'Repair account links'], icon: 'link', confirm: ['إعادة ربط الحسابات بالشركة الحالية؟', 'Re-link accounts to the current company?'] },
  ],
  applyLabel: ['بحث', 'Search'], filters: accountFilters,
  sections: [{
    title: ['الحسابات', 'Accounts'],
    columns: [
      { key: 'code', label: ['رقم الحساب', 'Code'], type: 'num' }, { key: 'name', label: ['اسم الحساب', 'Name'], link: (r) => `/accounting/accounts/${r.id}/statement` },
      { key: 'type', label: ['نوع الحساب', 'Type'] }, { key: 'level', label: ['المستوى', 'Level'], type: 'num' }, { key: 'parent', label: ['الحساب الرئيسي', 'Parent'] },
      { key: 'balance', label: ['الرصيد', 'Balance'], type: 'money' }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' },
    ],
    rows: ACCOUNTS.map(accountRow), rowActions: accountActions,
  }],
});

const tips = { kind: 'info' as const, title: ['تنبيهات مهمة', 'Notes'] as L, lines: [['كود الحساب يجب أن يكون فريداً.', 'The account code must be unique.'], ['يحدد الحساب الرئيسي مستوى الحساب.', 'The parent account sets the level.']] as L[] };
const typeSelect: Field = { key: 'type', label: ['نوع الحساب', 'Account type'], type: 'select', required: true, value: '', options: [all('-- اختر نوع الحساب --', '-- Select type --'), ...ACCOUNT_TYPES] };

export const accountNew: PageFactory = () => ({
  title: ['إضافة حساب محاسبي جديد', 'New account'],
  desc: ['إنشاء حساب محاسبي جديد في دليل الحسابات', 'Add an account to the chart of accounts'],
  crumbs: crumbs(C_ACCOUNTS, here('حساب جديد', 'New account')),
  actions: [back('/accounting/accounts'), { label: ['شجرة الحسابات', 'Chart of accounts'], icon: 'tree', link: '/accounting/accounts/tree' }, { label: ['رفع شجرة', 'Upload tree'], icon: 'upload', link: '/accounting/accounts/upload' }],
  form: {
    blocks: [{ title: ['بيانات الحساب', 'Account details'], fields: [
      { key: 'code', label: ['كود الحساب', 'Account code'], type: 'text', required: true },
      { key: 'name', label: ['اسم الحساب', 'Account name'], type: 'text', required: true },
      typeSelect,
      { key: 'parent', label: ['الحساب الرئيسي (اختياري)', 'Parent account (optional)'], type: 'select', value: '', options: accountOptions(all('-- اختر الحساب الرئيسي (اختياري) --', '-- Parent (optional) --')) },
    ] }],
    submit: { label: ['حفظ الحساب', 'Save account'], link: '/accounting/accounts' }, reset: true, preview: true,
  },
  aside: [tips],
});

export const accountNewL3: PageFactory = () => ({
  title: ['إضافة حساب المستوى الثالث', 'New level-3 account'],
  desc: ['إنشاء حساب فرعي من المستوى الثالث تحت حساب من المستوى الثاني', 'Create a level-3 account under a level-2 account'],
  crumbs: crumbs(C_ACCOUNTS, here('حساب مستوى 3', 'Level-3 account')),
  actions: [back('/accounting/accounts'), { label: ['شجرة الحسابات', 'Chart of accounts'], icon: 'tree', link: '/accounting/accounts/tree' }],
  form: {
    blocks: [{ title: ['بيانات الحساب', 'Account details'], fields: [
      { key: 'parent', label: ['حساب المستوى الثاني (الأب)', 'Level-2 parent account'], type: 'select', required: true, value: '', options: accountOptions(all('-- اختر حساب المستوى 2 (الأب) --', '-- Select level-2 parent --'), 2) },
      { key: 'code', label: ['رقم الحساب (توليد تلقائي)', 'Account number (generated)'], type: 'text', readonly: true, placeholder: ['يُولَّد عند الحفظ', 'Generated on save'] },
      { key: 'name', label: ['اسم الحساب', 'Account name'], type: 'text', required: true },
    ] }],
    submit: { label: ['حفظ الحساب', 'Save account'], link: '/accounting/accounts' }, reset: true, preview: true,
  },
  aside: [tips],
});

export const accountEdit: PageFactory = (id) => {
  const a = accountById(id ?? '');
  const hasChildren = ACCOUNTS.some((x) => x.parent === a.code);
  return {
    title: ['تعديل بيانات الحساب', 'Edit account'],
    crumbs: crumbs(C_ACCOUNTS, here('تعديل الحساب', 'Edit account')),
    actions: [
      { label: ['العودة للشجرة', 'Back to tree'], link: '/accounting/accounts/tree' }, back('/accounting/accounts'),
      { label: ['حذف الحساب', 'Delete account'], icon: 'trash', kind: 'danger', link: `/accounting/accounts/${a.code}/delete` },
    ],
    notices: hasChildren ? [{ kind: 'warn', lines: [['تحذير: هذا الحساب له حسابات فرعية', 'This account has sub-accounts']] }] : [],
    info: [{ title: ['البيانات الحالية', 'Current data'], items: [
      { label: ['كود الحساب', 'Code'], value: a.code, type: 'num' }, { label: ['المستوى', 'Level'], value: a.level, type: 'num' },
      { label: ['اسم الحساب', 'Name'], value: a.name }, { label: ['نوع الحساب', 'Type'], value: typeLabel(a.type) },
      { label: ['الحساب الرئيسي', 'Parent'], value: a.parent ? accountById(a.parent).name : '—' },
    ] }],
    form: {
      blocks: [{ title: ['التعديل', 'Changes'], fields: [
        { key: 'code', label: ['كود الحساب', 'Account code'], type: 'text', required: true, value: a.code },
        { key: 'name', label: ['اسم الحساب', 'Account name'], type: 'text', required: true, value: a.name[0] },
        { ...typeSelect, value: a.type },
        { key: 'parent', label: ['الحساب الرئيسي', 'Parent account'], type: 'select', value: a.parent, options: accountOptions(all('بدون', 'None')) },
        { key: 'active', label: ['نشط', 'Active'], type: 'checkbox', value: a.active },
      ] }],
      submit: { label: ['حفظ التغييرات', 'Save changes'], link: '/accounting/accounts' },
    },
    aside: [tips],
  };
};

export const accountDelete: PageFactory = (id) => {
  const a = accountById(id ?? '');
  const children = ACCOUNTS.filter((x) => x.parent === a.code).length;
  const lines = a.level === 3 && a.balance ? 12 : 0;
  const blocked = children > 0 || lines > 0;
  return {
    title: ['تأكيد حذف الحساب', 'Confirm account deletion'],
    desc: [`${a.code} - ${a.name[0]}`, `${a.code} - ${a.name[1]}`],
    crumbs: crumbs(C_ACCOUNTS, here('حذف الحساب', 'Delete account')),
    actions: [back('/accounting/accounts'), { label: ['إلغاء', 'Cancel'], link: '/accounting/accounts/tree' }],
    notices: [{ kind: 'danger', title: ['تحذير مهم', 'Warning'], lines: [
      ['سيتم حذف الحساب نهائياً', 'The account is permanently deleted'], ['ستفقد جميع البيانات', 'All its data is lost'],
      ...(blocked ? [['لا يمكن حذف هذا الحساب: له حسابات فرعية أو قيود مرتبطة', 'This account cannot be deleted: it has sub-accounts or entries'] as L] : []),
    ] }],
    info: [
      { title: ['معلومات الحساب المراد حذفه', 'Account to delete'], items: [
        { label: ['كود الحساب', 'Code'], value: a.code, type: 'num' }, { label: ['نوع الحساب', 'Type'], value: typeLabel(a.type) }, { label: ['المستوى', 'Level'], value: a.level, type: 'num' },
        { label: ['الحساب الأب', 'Parent'], value: a.parent ? accountById(a.parent).name : '—' }, { label: ['الحالة', 'Status'], value: a.active ? 'active' : 'inactive', type: 'status' },
        { label: ['الطبيعة المحاسبية', 'Normal balance'], value: ['asset', 'expense'].includes(a.type) ? ['مدين', 'Debit'] : ['دائن', 'Credit'] },
      ] },
      { title: ['إحصائيات الاستخدام', 'Usage'], items: [{ label: ['سطور القيود', 'Journal lines'], value: lines, type: 'num' }, { label: ['الحسابات الفرعية', 'Sub-accounts'], value: children, type: 'num' }] },
    ],
    form: blocked ? undefined : { blocks: [], submit: { label: ['نعم، احذف الحساب نهائياً', 'Yes, delete the account'], icon: 'trash', kind: 'danger', link: '/accounting/accounts', confirm: ['لا يمكن التراجع عن الحذف.', 'Deletion cannot be undone.'], toast: ['تم الحذف من البيانات التجريبية', 'Deleted from the mock data'] } },
  };
};

const movements = (): Row[] => {
  let running = 120000;
  return Array.from({ length: 16 }, (_, i) => {
    const debit = i % 3 === 2 ? 0 : 6000 + ((i * 577) % 30) * 500;
    const credit = debit ? 0 : 4000 + i * 300;
    running += debit - credit;
    return { id: i + 1, date: day(15 - i), entry: `JV-2026-${1025 + i}`, entryId: 1025 + i, description: ['حركة على الحساب', 'Account movement'] as L, branch: branchOf(i), branchKey: branchOf(i)[1], doc: `DOC-${300 + i}`, debit, credit, running };
  });
};

export const statement: PageFactory = (id) => {
  const a = accountById(id ?? '');
  const rows = movements();
  const debit = rows.reduce((n, r) => n + Number(r['debit']), 0), credit = rows.reduce((n, r) => n + Number(r['credit']), 0);
  return {
    title: [`كشف حساب: ${a.code} ${a.name[0]}`, `Statement: ${a.code} ${a.name[1]}`],
    crumbs: crumbs({ label: ['قائمة الحسابات', 'Accounts'], link: '/accounting/accounts' }, here('كشف حساب', 'Statement')),
    actions: [EXCEL, PRINT, { label: ['اختيار حساب آخر', 'Pick another account'], link: '/accounting/reports/account-statement' }],
    stats: [
      { label: ['إجمالي المدين', 'Total debit'], value: debit.toLocaleString('en-US'), icon: 'trend' },
      { label: ['إجمالي الدائن', 'Total credit'], value: credit.toLocaleString('en-US'), icon: 'down', tone: 'warn' },
      { label: ['الرصيد الحالي', 'Current balance'], value: Number(rows.at(-1)!['running']).toLocaleString('en-US'), icon: 'wallet', tone: 'info' },
      { label: ['عدد الحركات', 'Movements'], value: rows.length, icon: 'list', tone: 'violet' },
    ],
    applyLabel: ['تصفية', 'Filter'], filters: [fromField(), toField()],
    sections: [{
      title: ['الحركات', 'Movements'], empty: ['لا توجد حركات', 'No movements'],
      columns: [
        { key: 'date', label: ['التاريخ', 'Date'], type: 'date' }, { key: 'entry', label: ['رقم القيد', 'Entry no.'], type: 'num', link: (r) => `/accounting/journal/${r['entryId']}` },
        { key: 'description', label: ['الشرح', 'Description'] }, { key: 'branch', label: ['الفرع', 'Branch'] }, { key: 'doc', label: ['رقم المستند', 'Document'], type: 'num' },
        { key: 'debit', label: ['مدين', 'Debit'], type: 'money', total: true }, { key: 'credit', label: ['دائن', 'Credit'], type: 'money', total: true },
        { key: 'running', label: ['الرصيد الجاري', 'Running balance'], type: 'money' },
      ],
      rows, rowActions: [{ label: ['عرض القيد', 'View entry'], icon: 'eye', link: (r) => `/accounting/journal/${r['entryId']}` }],
    }],
  };
};

export const statementSelect: PageFactory = () => ({
  title: ['كشف حساب مفصل', 'Detailed account statement'],
  desc: [`اختيار الحساب والفلاتر المطلوبة (${ACCOUNTS.length} حساب متاح)`, `Choose an account and filters (${ACCOUNTS.length} accounts available)`],
  crumbs: crumbs({ label: ['قائمة الحسابات', 'Accounts'], link: '/accounting/accounts' }, here('كشف حساب', 'Statement')),
  notices: [{ kind: 'info', title: ['معلومات مهمة', 'Good to know'], lines: [['اختر الحساب أولاً، والفرع والفترة اختيارية.', 'Pick an account; branch and period are optional.']] }],
  filterTitle: ['تضييق قائمة الحسابات', 'Narrow the account list'], applyLabel: ['تصفية', 'Filter'],
  filters: [searchField(), branchField(), fromField('none'), toField('none')],
  sections: [{
    title: ['اختيار الحساب', 'Choose an account'],
    columns: [{ key: 'code', label: ['رقم الحساب', 'Code'], type: 'num' }, { key: 'name', label: ['اسم الحساب', 'Name'], link: (r) => `/accounting/accounts/${r.id}/statement` }, { key: 'type', label: ['نوع الحساب', 'Type'] }, { key: 'balance', label: ['الرصيد', 'Balance'], type: 'money' }],
    rows: ACCOUNTS.map(accountRow), rowActions: [{ label: ['عرض كشف الحساب', 'Show statement'], icon: 'file', link: (r) => `/accounting/accounts/${r.id}/statement` }],
  }],
});

export const accountEntries: PageFactory = (id) => {
  const a = accountById(id ?? '');
  const rows = movements().map((r, i) => ({ ...r, net: Number(r['debit']) - Number(r['credit']), status: i % 5 === 3 ? 'draft' : 'posted', reference: `REF-${900 + i}` }));
  return {
    title: [`قيود الحساب: ${a.name[0]}`, `Account entries: ${a.name[1]}`],
    crumbs: crumbs(C_BUDGETS, here('قيود الحساب', 'Account entries')),
    actions: [PRINT, EXCEL, { label: ['العودة لمقارنة الفعلي بالموازنة', 'Back to actual vs budget'], link: '/accounting/budgets/comparison' }],
    filters: [fromField(), toField(), branchField(), statusField(['حالة القيد', 'Entry status'], [['draft', 'غير مرحل', 'Unposted'], ['posted', 'مرحل', 'Posted']])],
    sections: [{
      title: ['القيود', 'Entries'], empty: ['لا توجد قيود', 'No entries'],
      columns: [
        { key: 'entry', label: ['رقم القيد', 'Entry no.'], type: 'num', link: (r) => `/accounting/journal/${r['entryId']}` }, { key: 'date', label: ['التاريخ', 'Date'], type: 'date' },
        { key: 'description', label: ['الوصف', 'Description'] }, { key: 'reference', label: ['المرجع', 'Reference'], type: 'num' },
        { key: 'debit', label: ['المدين', 'Debit'], type: 'money', total: true }, { key: 'credit', label: ['الدائن', 'Credit'], type: 'money', total: true },
        { key: 'net', label: ['صافي المبلغ', 'Net'], type: 'money', total: true }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' },
      ],
      rows, rowActions: [{ label: ['عرض القيد', 'View entry'], icon: 'eye', link: (r) => `/accounting/journal/${r['entryId']}` }],
    }],
  };
};

export const uploadTree: PageFactory = () => ({
  title: ['رفع شجرة الحسابات', 'Upload chart of accounts'],
  desc: ['قم برفع ملف Excel أو CSV يحتوي على شجرة الحسابات لإضافتها بشكل جماعي', 'Upload an Excel or CSV file to add accounts in bulk'],
  crumbs: crumbs(C_ACCOUNTS, here('رفع شجرة', 'Upload')),
  actions: [
    { label: ['تحميل القالب', 'Download template'], icon: 'download' }, { label: ['إضافة حساب واحد', 'Add one account'], icon: 'plus', link: '/accounting/accounts/new' },
    { label: ['عرض جميع الحسابات', 'All accounts'], icon: 'list', link: '/accounting/accounts' },
  ],
  info: [{ title: ['الشركة الحالية', 'Current company'], items: [{ label: ['اسم الشركة', 'Company'], value: ['الغرفة التجارية المصرية بالاسكندرية', 'Alexandria Chamber of Commerce'] }, { label: ['رقم الشركة', 'Company no.'], value: 1, type: 'num' }] }],
  sections: [{ title: ['أنواع الحسابات المتاحة', 'Available account types'], columns: [{ key: 'type', label: ['نوع الحساب', 'Type'] }, { key: 'nature', label: ['الطبيعة المحاسبية', 'Normal balance'] }],
    rows: ACCOUNT_TYPES.map((o, i) => ({ id: i, type: o.label as L, nature: ['asset', 'expense'].includes(o.value) ? ['مدين', 'Debit'] : ['دائن', 'Credit'] })) }],
  form: {
    blocks: [{ title: ['اسحب الملف هنا أو اضغط للاختيار', 'Choose a file'], fields: [{ key: 'file', label: ['اختيار ملف', 'File'], type: 'file', required: true, wide: true, hint: ['يدعم ملفات Excel (.xlsx, .xls) و CSV (.csv)', 'Excel (.xlsx, .xls) and CSV (.csv)'] }] }],
    submit: { label: ['رفع الملف', 'Upload file'], icon: 'upload', toast: ['لا يتم رفع أي ملف في النموذج', 'No file is uploaded in the prototype'] },
  },
  aside: [{ kind: 'info', title: ['معلومات مهمة', 'Steps'], lines: [['قم بتحميل قالب Excel الجاهز مع الأعمدة المطلوبة والبيانات النموذجية', 'Download the template with the required columns'], ['قم بملء القالب ببيانات الحسابات المطلوبة مع التأكد من صحة البيانات', 'Fill it in and check the data'], ['ارفع الملف', 'Upload it']] }],
});

