import { L } from '../../core/i18n';
import { PageFactory } from '../accounting/models/config';
import { Row } from '../accounting/models/page.models';
import { DashboardConfig } from '../../shared/components/dashboard-page';
import { HubConfig } from '../accounting/components/hub-page';
import { BRANCHES, MONTHS, SUPPLIERS, accountOptions, all, branchOf, branchOptions } from '../../shared/mock-data/accounting';
import { n, pick, sum } from '../../shared/mock-data/payables';
import { add, check, choose, col, del, edit, fill, fld, formPage, mode, moduleTrail, req, sel, setStatus, stat, sum$, toggle, tri, view } from '../../shared/kit';
import { EXCEL, PDF, PRINT, back, branchField, fromField, here, searchField, statusField, toField, yearField } from '../accounting/pages/common';

const trail = moduleTrail('الأصول الثابتة', 'Fixed assets', '/assets');
const accounts = accountOptions(all('-- اختر الحساب --', '-- Account --'), 3);
const CATS: L[] = [['المباني', 'Buildings'], ['الأثاث والتجهيزات', 'Furniture'], ['أجهزة الكمبيوتر', 'Computers'], ['وسائل النقل', 'Vehicles']];
const NAMES: L[] = [['مبنى المقر', 'Head office building'], ['طقم مكتب المدير', 'Director desk set'], ['خادم البيانات', 'Data server'], ['سيارة ميكروباص', 'Microbus'], ['مخزن العامرية', 'Amreya store building'], ['طاولة اجتماعات', 'Meeting table'], ['أجهزة استقبال', 'Reception PCs'], ['سيارة إدارية', 'Staff car'], ['تكييف مركزي', 'Central AC']];
const METHODS: [string, string, string][] = [['straight', 'القسط الثابت', 'Straight line'], ['declining', 'القسط المتناقص', 'Declining balance'], ['units', 'وحدات الإنتاج', 'Units of production']];
const RATE = [2.5, 10, 25, 20], LIFE = [40, 10, 4, 5];

export const assets = (): Row[] => NAMES.map((name, i) => {
  const k = i % 4, cost = [9500000, 85000, 320000, 640000, 2100000, 42000, 150000, 480000, 260000][i], rate = RATE[k];
  const years = [8, 3, 2, 3, 6, 4, 1, 2, 5][i], acc = Math.min(cost, Math.round((cost * rate * years) / 100)), manual = i % 4 === 0;
  return {
    id: i + 1, number: `FA-${String(1001 + i)}`, name, category: CATS[k], categoryKey: CATS[k][1], branch: branchOf(i), branchKey: branchOf(i)[1], cost, acc, book: cost - acc, rate: `${rate}%`, life: LIFE[k], salvage: 0,
    date: `${2026 - years}-03-15`, years, source: (manual ? ['موجود مسبقاً', 'Pre-existing'] : ['من فاتورة', 'From invoice']) as L, manual: manual ? 1 : 0, status: i === 7 ? 'maintenance' : i === 6 ? 'inactive' : 'active',
  };
});
const categories = (): Row[] => CATS.map((name, i) => ({ id: i + 1, name, branch: BRANCHES[0], assets: assets().filter((a) => a['categoryKey'] === name[1]).length, life: LIFE[i], rate: `${RATE[i]}%`, method: ['القسط الثابت', 'Straight line'] as L, status: 'active' }));
const groups = (): Row[] => [['أجهزة المقر 2026', 'Head office devices 2026'], ['تجهيزات قاعة المؤتمرات', 'Conference hall fit-out'], ['أثاث العامرية', 'Amreya furniture']].map(([ar, en], i) => ({ id: i + 1, number: `AG-0${i + 1}`, name: [ar, en] as L, category: CATS[[2, 1, 1][i]], branch: BRANCHES[[0, 0, 1][i]], items: [3, 5, 2][i], total: [410000, 275000, 96000][i], description: '', status: i === 2 ? 'done' : 'open' }));
const pending = (): Row[] => Array.from({ length: 6 }, (_, i) => ({ id: i + 1, invoice: `INV-2026-${548 - i * 3}`, date: `2026-1${i % 3}-1${i}`, supplier: SUPPLIERS[i % SUPPLIERS.length], description: NAMES[(i + 1) % 9], amount: 18000 + i * 7400, status: 'pending' }));
export const transfers = (): Row[] => Array.from({ length: 6 }, (_, i) => { const a = assets()[i + 1]; return { id: i + 1, number: `TR-${300 + i}`, asset: a['name'], assetId: a.id, from: BRANCHES[i % 3], to: BRANCHES[(i + 1) % 3], branchKey: BRANCHES[i % 3][1], date: `2026-${String(12 - i).padStart(2, '0')}-08`, reason: ['احتياج الفرع', 'Branch need'] as L, approver: i < 2 ? '—' : 'admin', status: i < 2 ? 'pending' : 'approved' }; });
export const retirements = (): Row[] => Array.from({ length: 4 }, (_, i) => { const a = assets()[[5, 1, 6, 3][i]]; const price = [6000, 30000, 0, 250000][i]; return { id: i + 1, number: `RT-${200 + i}`, asset: a['name'], assetId: a.id, type: (i === 2 ? ['تخريد', 'Scrapping'] : ['بيع', 'Sale']) as L, typeKey: i === 2 ? 'scrap' : 'sale', date: `2026-${11 - i}-12`, price, gain: price - Number(a['book']), status: i === 0 ? 'pending' : 'approved' }; });
export const schedule = (a: Row): Row[] => {
  const monthly = Math.round((Number(a['cost']) * parseFloat(String(a['rate']))) / 1200);
  return MONTHS.map((m, i) => { const acc = Math.min(Number(a['cost']), Number(a['acc']) - monthly * (11 - i)); return { id: i + 1, month: [`${m[0]} 2026`, `${m[1]} 2026`] as L, date: `2026-${String(i + 1).padStart(2, '0')}-28`, amount: monthly, acc, book: Number(a['cost']) - acc, status: i < 10 ? 'posted' : i === 10 ? 'calculated' : 'pending', postedAt: i < 10 ? `2026-${String(i + 1).padStart(2, '0')}-28` : '—', postedBy: i < 10 ? 'admin' : '—' }; });
};

const assetLink = (r: Row) => `/assets/assets/${r.id}`;
const catFilter = () => statusField(['الفئة', 'Category'], CATS.map((c) => [c[1], c[0], c[1]] as [string, string, string]), ['كل الفئات', 'All categories'], 'categoryKey');
const assetFilters = () => [searchField(['بحث', 'Search'], ['رقم أو اسم الأصل...', 'Number or name...']), catFilter(), branchField(), statusField(['الحالة', 'Status'], [['active', 'نشط', 'Active'], ['inactive', 'غير نشط', 'Inactive'], ['maintenance', 'تحت الصيانة', 'Maintenance']])];
const assetColumns = [col('number', 'رقم الأصل', 'Number', 'num', assetLink), col('name', 'اسم الأصل', 'Asset'), col('category', 'الفئة', 'Category'), col('branch', 'الفرع', 'Branch'), sum$('cost', 'التكلفة', 'Cost'), sum$('acc', 'الإهلاك المتراكم', 'Accumulated'), sum$('book', 'القيمة الدفترية', 'Book value'), col('status', 'الحالة', 'Status', 'status')];
const scheduleColumns = [col('month', 'الفترة', 'Period'), col('date', 'تاريخ الفترة', 'Period date', 'date'), sum$('amount', 'مبلغ الإهلاك', 'Depreciation'), col('acc', 'مجمع الإهلاك', 'Accumulated', 'money'), col('book', 'القيمة الدفترية', 'Book value', 'money'), col('status', 'الحالة', 'Status', 'status'), col('postedAt', 'تاريخ الترحيل', 'Posted on', 'date'), col('postedBy', 'مرحل بواسطة', 'Posted by')];
const post = setStatus('ترحيل', 'Post', 'journal', 'calculated', 'posted');
const totals = () => [stat('إجمالي الأصول', 'Assets', assets().length, 'building'), stat('إجمالي التكلفة', 'Cost', n(sum(assets(), 'cost')), 'cash', 'info'), stat('مجمع الإهلاك', 'Accumulated', n(sum(assets(), 'acc')), 'down', 'warn'), stat('القيمة الدفترية', 'Book value', n(sum(assets(), 'book')), 'wallet', 'violet')];
const byCategory = (key: string) => CATS.map((c) => sum(assets().filter((a) => a['categoryKey'] === c[1]), key));

export const dashboard = (): DashboardConfig => ({
  title: ['لوحة تحكم الأصول', 'Assets dashboard'], desc: ['الأصول الثابتة وإهلاكها', 'Fixed assets and depreciation'], crumbs: trail(here('لوحة التحكم', 'Dashboard')),
  actions: [add('إضافة أصل جديد', 'New asset', '/assets/simple'), { label: ['حساب الإهلاك', 'Calculate depreciation'], icon: 'calculator', link: '/assets/depreciation/calculate' }],
  stats: totals(),
  columns: { title: ['التكلفة والقيمة الدفترية حسب الفئة', 'Cost and book value by category'], labels: CATS, series: [{ name: ['التكلفة', 'Cost'], values: byCategory('cost') }, { name: ['القيمة الدفترية', 'Book value'], values: byCategory('book') }] },
  donut: { title: ['توزيع القيمة الدفترية', 'Book value split'], total: ['الإجمالي', 'Total'], items: CATS.map((c, i) => ({ label: c, value: byCategory('book')[i] })) },
  quick: [{ label: ['قائمة الأصول', 'Assets'], icon: 'list', link: '/assets/assets' }, { label: ['إعداد البيانات', 'Setup'], icon: 'database', link: '/assets/setup' }, { label: ['جدولة الإهلاك', 'Schedule'], icon: 'calendar', link: '/assets/depreciation/schedule' }, { label: ['دليل الإهلاك', 'Guide'], icon: 'book', link: '/assets/depreciation/guide' }, { label: ['الأصول المعلقة', 'Pending'], icon: 'clock', link: '/assets/pending' }, { label: ['الإهلاك', 'Depreciation'], icon: 'down', link: '/assets/depreciation' }, { label: ['التحويلات', 'Transfers'], icon: 'swap', link: '/assets/transfers' }, { label: ['الاستبعاد', 'Retirements'], icon: 'trash', link: '/assets/retirements' }, { label: ['التقارير', 'Reports'], icon: 'chart', link: '/assets/reports' }],
  table: { title: ['ملخص الفئات', 'By category'], link: '/assets/assets', columns: [col('category', 'الفئة', 'Category'), col('count', 'العدد', 'Count', 'num'), col('cost', 'إجمالي التكلفة', 'Cost', 'money'), col('acc', 'مجمع الإهلاك', 'Accumulated', 'money'), col('book', 'القيمة الدفترية', 'Book value', 'money')], rows: CATS.map((c, i) => ({ id: i + 1, category: c, count: assets().filter((a) => a['categoryKey'] === c[1]).length, cost: byCategory('cost')[i], acc: byCategory('acc')[i], book: byCategory('book')[i] })) },
});

export const assetList: PageFactory = () => ({
  title: ['قائمة الأصول', 'Assets'], crumbs: trail(here('الأصول', 'Assets')), actions: [add('إضافة أصل جديد', 'New asset', '/assets/simple'), EXCEL], filters: assetFilters(),
  sections: [{ rows: assets(), columns: [...assetColumns, col('source', 'المصدر', 'Source')], rowActions: [view(assetLink), edit((r) => `${assetLink(r)}/edit`), { label: ['جدول الإهلاك', 'Schedule'], icon: 'calendar', link: (r) => `/assets/depreciation/schedule/${r.id}` }, del(['حذف الأصل؟', 'Delete the asset?'])] }],
});
const assetForm = (e?: Row) => {
  const m = mode(e, 'إضافة أصل جديد', 'New asset', 'تعديل الأصل', 'Edit asset');
  const row = e && { ...e, rate: String(e['rate']).replace('%', '') };
  return formPage({ title: m.title, crumbs: trail({ label: ['الأصول', 'Assets'], link: '/assets/assets' }, m.crumb), back: '/assets/assets', blocks: [
    [['بيانات الأصل', 'Asset'], fill([req('name', 'اسم الأصل', 'Name'), sel('category', 'فئة الأصل', 'Category', choose(CATS), { required: true }), sel('branch', 'الفرع', 'Branch', choose(BRANCHES), { required: true }), req('cost', 'تكلفة الأصل', 'Cost', 'number'), req('date', 'تاريخ الاقتناء', 'Acquired', 'date'), fld('description', 'وصف إضافي', 'Description', 'textarea')], row)],
    [['الإهلاك', 'Depreciation'], fill([sel('method', 'طريقة الإهلاك', 'Method', tri(...METHODS)), fld('start', 'تاريخ بدء الخدمة', 'In service from', 'date'), fld('life', 'العمر الإنتاجي (سنوات)', 'Useful life (years)', 'number'), fld('rate', 'نسبة الإهلاك (%)', 'Rate (%)', 'number'), fld('salvage', 'القيمة التخريدية', 'Salvage value', 'number'), sel('account', 'حساب الأصل', 'Asset account', accounts), sel('expenseAccount', 'حساب مصروف الإهلاك', 'Expense account', accounts), sel('accumulatedAccount', 'حساب مجمع الإهلاك', 'Accumulated account', accounts)], row)],
  ] });
};
export const assetNew: PageFactory = () => assetForm();
export const assetEdit: PageFactory = (id) => assetForm(pick(assets(), id));
export const assetDetail: PageFactory = (id) => {
  const a = pick(assets(), id);
  return {
    title: a['name'] as L, crumbs: trail({ label: ['الأصول', 'Assets'], link: '/assets/assets' }, here(String(a['number']), String(a['number']))),
    actions: [{ label: ['تعديل', 'Edit'], icon: 'edit', kind: 'primary', link: `${assetLink(a)}/edit` }, { label: ['تحويل', 'Transfer'], icon: 'swap', link: '/assets/transfers/add' }, { label: ['استبعاد', 'Retire'], icon: 'trash', link: '/assets/retirements/add' }, PRINT, back('/assets/assets')],
    stats: [stat('التكلفة', 'Cost', n(Number(a['cost'])), 'cash'), stat('مجمع الإهلاك', 'Accumulated', n(Number(a['acc'])), 'down', 'warn'), stat('القيمة الدفترية', 'Book value', n(Number(a['book'])), 'wallet', 'info')],
    info: [{ title: ['بيانات الأصل', 'Details'], items: [{ label: ['رقم الأصل', 'Number'], value: String(a['number']), type: 'num' }, { label: ['الفئة', 'Category'], value: a['category'] as L }, { label: ['الفرع', 'Branch'], value: a['branch'] as L }, { label: ['تاريخ الاقتناء', 'Acquired'], value: String(a['date']), type: 'num' }, { label: ['نسبة الإهلاك', 'Rate'], value: String(a['rate']), type: 'num' }, { label: ['المصدر', 'Source'], value: a['source'] as L }, { label: ['الحالة', 'Status'], value: String(a['status']), type: 'status' }] }],
    sections: [
      { title: ['جدول الإهلاك 2026', 'Depreciation 2026'], rows: schedule(a), columns: scheduleColumns, rowActions: [post] },
      { title: ['القيود المحاسبية', 'Journal entries'], rows: [{ id: 1, number: 'JV-2026-1032', date: String(a['date']), account: ['1201 - المباني', '1201 - Buildings'] as L, memo: ['قيد اقتناء الأصل', 'Acquisition entry'] as L, debit: Number(a['cost']), credit: 0 }], columns: [col('number', 'رقم القيد', 'Entry', 'num'), col('date', 'التاريخ', 'Date', 'date'), col('account', 'الحساب', 'Account'), col('debit', 'مدين', 'Debit', 'money'), col('credit', 'دائن', 'Credit', 'money'), col('memo', 'البيان', 'Memo')] },
      { title: ['التحويلات', 'Transfers'], rows: transfers().filter((t) => t['assetId'] === a.id), empty: ['لا توجد تحويلات', 'No transfers'], columns: [col('from', 'من الفرع', 'From'), col('to', 'إلى الفرع', 'To'), col('date', 'التاريخ', 'Date', 'date'), col('reason', 'السبب', 'Reason'), col('approver', 'اعتمد بواسطة', 'Approved by'), col('status', 'الحالة', 'Status', 'status')] },
    ],
  };
};
export const pendingList: PageFactory = () => ({
  title: ['الأصول المعلقة', 'Pending assets'], desc: ['بنود فواتير في انتظار تسجيلها كأصول', 'Invoice lines waiting to become assets'], crumbs: trail(here('المعلقة', 'Pending')),
  actions: [{ label: ['حذف الكل', 'Delete all'], icon: 'trash', kind: 'danger', confirm: ['حذف كل الأصول المعلقة؟', 'Delete all pending assets?'] }], filters: [searchField()],
  sections: [{ rows: pending(), empty: ['لا توجد أصول معلقة', 'Nothing pending'], columns: [col('invoice', 'رقم الفاتورة', 'Invoice', 'num'), col('date', 'تاريخ الفاتورة', 'Date', 'date'), col('supplier', 'المورد', 'Supplier'), col('description', 'الوصف', 'Description'), sum$('amount', 'المبلغ', 'Amount')], rowActions: [{ label: ['إنشاء أصل', 'Create asset'], icon: 'plus', link: (r) => `/assets/pending/${r.id}` }, del()] }],
});
export const pendingProcess: PageFactory = (id) => {
  const p = pick(pending(), id);
  return formPage({ title: ['تسجيل أصل من فاتورة', 'Create asset from invoice'], desc: [`${p['invoice']} — ${n(Number(p['amount']))} جنيه`, `${p['invoice']} — ${n(Number(p['amount']))} EGP`], crumbs: trail({ label: ['المعلقة', 'Pending'], link: '/assets/pending' }, here('معالجة', 'Process')), back: '/assets/pending', submit: ['إنشاء أصل', 'Create asset'], blocks: [
    [['بيانات الأصل', 'Asset'], [req('name', 'اسم الأصل', 'Name', 'text', { value: (p['description'] as L)[0] }), sel('category', 'فئة الأصل', 'Category', choose(CATS), { required: true }), sel('branch', 'الفرع', 'Branch', choose(BRANCHES), { required: true }), fld('life', 'العمر الإنتاجي (سنوات)', 'Useful life (years)', 'number'), sel('method', 'طريقة الإهلاك', 'Method', tri(...METHODS)), fld('start', 'تاريخ بدء الخدمة', 'In service from', 'date'), fld('description', 'وصف إضافي', 'Description', 'textarea')]],
    [['المجموعة', 'Group'], [sel('mode', 'طريقة الإضافة', 'Add as', tri(['direct', 'إنشاء أصل مباشرة', 'Single asset'], ['existing', 'إضافة لمجموعة أصول موجودة', 'Add to a group'], ['new', 'إنشاء مجموعة أصول جديدة', 'New group'])), sel('group', 'اختر المجموعة', 'Group', choose(groups().map((g) => g['name'] as L))), fld('groupName', 'اسم المجموعة', 'Group name'), fld('groupDescription', 'وصف المجموعة', 'Group description', 'textarea')]],
  ] });
};

export const categoryList: PageFactory = () => ({
  title: ['فئات الأصول', 'Asset categories'], crumbs: trail(here('الفئات', 'Categories')), actions: [add('إضافة فئة جديدة', 'New category', '/assets/categories/add')], filters: [searchField(), statusField(['الحالة', 'Status'], [['active', 'نشطة', 'Active'], ['inactive', 'غير نشطة', 'Inactive']])],
  sections: [{ rows: categories(), columns: [col('name', 'اسم الفئة', 'Category', undefined, (r) => `/assets/categories/${r.id}`), col('branch', 'الفرع', 'Branch'), col('assets', 'عدد الأصول', 'Assets', 'num'), col('life', 'العمر الإنتاجي', 'Life (years)', 'num'), col('rate', 'نسبة الإهلاك', 'Rate', 'num'), col('method', 'طريقة الإهلاك', 'Method'), col('status', 'الحالة', 'Status', 'status')], rowActions: [view((r) => `/assets/categories/${r.id}`), edit((r) => `/assets/categories/${r.id}/edit`), toggle] }],
});
const categoryForm = (e?: Row) => {
  const m = mode(e, 'إضافة فئة جديدة', 'New category', 'تعديل الفئة', 'Edit category');
  const row = e && { ...e, rate: String(e['rate']).replace('%', '') };
  return formPage({ title: m.title, crumbs: trail({ label: ['الفئات', 'Categories'], link: '/assets/categories' }, m.crumb), back: '/assets/categories', blocks: [[['بيانات الفئة', 'Category'], fill([req('name', 'اسم الفئة', 'Name'), sel('branch', 'الفرع', 'Branch', choose(BRANCHES)), fld('life', 'العمر الإنتاجي (سنوات)', 'Useful life (years)', 'number'), fld('rate', 'نسبة الإهلاك (%)', 'Rate (%)', 'number'), sel('method', 'طريقة الإهلاك', 'Method', tri(...METHODS)), sel('asset', 'حساب الأصل', 'Asset account', accounts), sel('expense', 'حساب مصروف الإهلاك', 'Expense account', accounts), sel('accumulated', 'حساب مجمع الإهلاك', 'Accumulated account', accounts), check('active', 'فئة نشطة ومتاحة للاستخدام', 'Active')], row)]] });
};
export const categoryNew: PageFactory = () => categoryForm();
export const categoryEdit: PageFactory = (id) => categoryForm(pick(categories(), id));
export const categoryDetail: PageFactory = (id) => {
  const c = pick(categories(), id);
  return {
    title: c['name'] as L, crumbs: trail({ label: ['الفئات', 'Categories'], link: '/assets/categories' }, { label: c['name'] as L }), actions: [{ label: ['تعديل', 'Edit'], icon: 'edit', kind: 'primary', link: `/assets/categories/${c.id}/edit` }, back('/assets/categories')],
    info: [{ title: ['بيانات الفئة', 'Details'], items: [{ label: ['العمر الإنتاجي', 'Life'], value: String(c['life']), type: 'num' }, { label: ['نسبة الإهلاك', 'Rate'], value: String(c['rate']), type: 'num' }, { label: ['طريقة الإهلاك', 'Method'], value: c['method'] as L }] }],
    sections: [{ title: ['أصول الفئة', 'Assets'], rows: assets().filter((a) => a['categoryKey'] === (c['name'] as L)[1]), columns: assetColumns.filter((x) => x.key !== 'category' && x.key !== 'acc') }],
  };
};

const groupLink = (r: Row) => `/assets/groups/${r.id}`;
export const groupList: PageFactory = () => ({
  title: ['مجموعات الأصول', 'Asset groups'], crumbs: trail(here('المجموعات', 'Groups')), actions: [add('إضافة مجموعة جديدة', 'New group', '/assets/groups/add')], filters: [searchField()],
  sections: [{ rows: groups(), columns: [col('number', 'رقم المجموعة', 'Number', 'num', groupLink), col('name', 'اسم المجموعة', 'Group'), col('category', 'الفئة', 'Category'), col('branch', 'الفرع', 'Branch'), col('items', 'عدد البنود', 'Items', 'num'), sum$('total', 'إجمالي التكلفة', 'Total cost'), col('status', 'الحالة', 'Status', 'status')], rowActions: [view(groupLink), setStatus('إكمال المجموعة', 'Complete group', 'check', 'open', 'done')] }],
});
export const groupNew: PageFactory = () => formPage({ title: ['إضافة مجموعة جديدة', 'New group'], crumbs: trail({ label: ['المجموعات', 'Groups'], link: '/assets/groups' }, here('إضافة', 'New')), back: '/assets/groups', blocks: [[['بيانات المجموعة', 'Group'], [req('name', 'اسم المجموعة', 'Name'), sel('category', 'الفئة', 'Category', choose(CATS)), sel('branch', 'الفرع', 'Branch', choose(BRANCHES)), fld('description', 'وصف المجموعة', 'Description', 'textarea')]]] });
export const groupDetail: PageFactory = (id) => {
  const g = pick(groups(), id);
  return {
    title: g['name'] as L, crumbs: trail({ label: ['المجموعات', 'Groups'], link: '/assets/groups' }, { label: g['name'] as L }),
    actions: [...(g['status'] === 'open' ? [{ label: ['إكمال المجموعة', 'Complete'] as L, icon: 'check' as const, kind: 'primary' as const, confirm: ['إكمال المجموعة وإنشاء الأصل؟', 'Complete and create the asset?'] as L }] : []), back('/assets/groups')],
    stats: [stat('عدد البنود', 'Items', Number(g['items']), 'boxes'), stat('إجمالي التكلفة', 'Total', n(Number(g['total'])), 'cash', 'info')],
    sections: [{ title: ['فواتير المجموعة', 'Invoices'], rows: pending().slice(0, Number(g['items'])), columns: [col('invoice', 'رقم الفاتورة', 'Invoice', 'num'), col('date', 'تاريخ الفاتورة', 'Date', 'date'), col('supplier', 'المورد', 'Supplier'), col('description', 'الوصف', 'Description'), sum$('amount', 'المبلغ', 'Amount')] }],
  };
};

export const depreciation: PageFactory = () => ({
  title: ['لوحة تحكم الإهلاك', 'Depreciation dashboard'], crumbs: trail(here('الإهلاك', 'Depreciation')),
  actions: [{ label: ['حساب الإهلاك الشهري', 'Monthly calculation'], icon: 'calculator', kind: 'primary', link: '/assets/depreciation/calculate' }, { label: ['طرق الإهلاك', 'Methods'], icon: 'settings', link: '/assets/depreciation/methods' }, { label: ['حاسبة الإهلاك', 'Calculator'], icon: 'calculator', link: '/assets/depreciation/calculator' }],
  stats: totals().slice(1),
  chart: { title: ['مجمع الإهلاك حسب الفئة', 'Accumulated by category'], series: CATS.map((c, i) => ({ label: c, a: byCategory('acc')[i] })) },
  sections: [{ title: ['ملخص حسب الفئة', 'By category'], rows: CATS.map((c, i) => ({ id: i + 1, category: c, rate: `${RATE[i]}%`, count: assets().filter((a) => a['categoryKey'] === c[1]).length, cost: byCategory('cost')[i], done: i === 2 ? '2027-03' : '—' })), columns: [col('category', 'الفئة', 'Category'), col('rate', 'نسبة الإهلاك', 'Rate', 'num'), col('count', 'عدد الأصول', 'Assets', 'num'), col('cost', 'التكلفة الأصلية', 'Original cost', 'money'), col('done', 'تاريخ الإكمال', 'Fully depreciated', 'num')] }, { title: ['إهلاك الشهر الحالي', 'This month'], rows: assets().map((a) => ({ ...schedule(a)[11], id: a.id, name: a['name'], number: a['number'], status: 'pending' })), columns: [col('number', 'رقم الأصل', 'Number', 'num'), col('name', 'اسم الأصل', 'Asset'), sum$('amount', 'إهلاك الشهر', 'This month'), col('acc', 'مجمع الإهلاك', 'Accumulated', 'money'), col('book', 'القيمة الدفترية', 'Book value', 'money'), col('status', 'الحالة', 'Status', 'status')], rowActions: [{ label: ['جدول الإهلاك', 'Schedule'], icon: 'calendar', link: (r) => `/assets/depreciation/schedule/${r.id}` }] }],
});
export const methods: PageFactory = () => ({
  title: ['طرق الإهلاك', 'Depreciation methods'], crumbs: trail({ label: ['الإهلاك', 'Depreciation'], link: '/assets/depreciation' }, here('الطرق', 'Methods')), actions: [back('/assets/depreciation')],
  sections: [
    { title: ['الطرق المتاحة', 'Methods'], rows: METHODS.map(([, ar, en], i) => ({ id: i + 1, name: [ar, en] as L, description: ([['قيمة ثابتة كل فترة', 'Same amount each period'], ['نسبة من القيمة الدفترية', 'A share of book value'], ['حسب الاستخدام الفعلي', 'By actual usage']] as L[])[i], status: 'active' })), columns: [col('name', 'الطريقة', 'Method'), col('description', 'الوصف', 'Description'), col('status', 'الحالة', 'Status', 'status')], rowActions: [toggle] },
    { title: ['النسب المقترحة', 'Suggested rates'], rows: CATS.map((c, i) => ({ id: i + 1, category: c, rate: `${RATE[i]}%`, life: LIFE[i] })), columns: [col('category', 'فئة الأصل', 'Category'), col('rate', 'النسبة السنوية', 'Yearly rate', 'num'), col('life', 'العمر الإنتاجي', 'Life (years)', 'num')] },
  ],
});
export const calculate: PageFactory = () => formPage({ title: ['حساب الإهلاك الشهري', 'Monthly depreciation'], crumbs: trail({ label: ['الإهلاك', 'Depreciation'], link: '/assets/depreciation' }, here('الحساب', 'Calculate')), back: '/assets/depreciation', submit: ['حساب الإهلاك', 'Calculate'], blocks: [[['الفترة', 'Period'], [sel('year', 'السنة', 'Year', tri(['2026', '2026', '2026'], ['2027', '2027', '2027'])), sel('month', 'الشهر', 'Month', MONTHS.map((m, i) => ({ value: String(i + 1), label: m })), { value: '12' }), sel('branch', 'الفرع', 'Branch', branchOptions())]]] });
export const calculator: PageFactory = () => formPage({ title: ['حاسبة الإهلاك', 'Depreciation calculator'], desc: ['تقدير فقط، لا يتم تسجيل أي قيد', 'Estimate only, nothing is recorded'], crumbs: trail({ label: ['الإهلاك', 'Depreciation'], link: '/assets/depreciation' }, here('الحاسبة', 'Calculator')), back: '/assets/depreciation', submit: ['تم', 'Done'], blocks: [[['المعطيات', 'Inputs'], [fld('cost', 'قيمة الأصل (جنيه)', 'Cost (EGP)', 'number'), fld('rate', 'نسبة الإهلاك السنوية (%)', 'Yearly rate (%)', 'number'), fld('date', 'تاريخ الشراء', 'Purchase date', 'date'), fld('salvage', 'القيمة التخريدية (جنيه)', 'Salvage (EGP)', 'number'), sel('method', 'طريقة الإهلاك', 'Method', tri(...METHODS))]]] });
export const scheduleView: PageFactory = (id) => {
  const a = pick(assets(), id);
  return { title: [`جدول إهلاك ${(a['name'] as L)[0]}`, `${(a['name'] as L)[1]} schedule`], crumbs: trail({ label: ['الإهلاك', 'Depreciation'], link: '/assets/depreciation' }, here(String(a['number']), String(a['number']))), actions: [PRINT, EXCEL, back(assetLink(a), ['العودة للأصل', 'Back to asset'])], sections: [{ rows: schedule(a), columns: [col('month', 'الشهر', 'Month'), ...scheduleColumns.slice(1)], rowActions: [post] }] };
};
export const manualSchedule: PageFactory = () => ({
  title: ['جدولة الإهلاك اليدوية', 'Manual schedule'], crumbs: trail(here('الجدولة اليدوية', 'Manual schedule')), filters: [searchField(), yearField('year', ['السنة', 'Year'])],
  sections: [{ rows: assets().filter((a) => a['manual']).flatMap((a) => schedule(a).slice(8).map((s) => ({ ...s, id: Number(a.id) * 100 + Number(s.id), number: a['number'], name: a['name'], year: '2026', rate: a['rate'] }))), columns: [col('number', 'رقم الأصل', 'Number', 'num'), col('name', 'اسم الأصل', 'Asset'), col('month', 'الفترة', 'Period'), sum$('amount', 'مبلغ الإهلاك', 'Depreciation'), col('acc', 'مجمع الإهلاك', 'Accumulated', 'money'), col('book', 'القيمة الدفترية', 'Book value', 'money'), col('rate', 'نسبة الإهلاك', 'Rate', 'num'), col('status', 'الحالة', 'Status', 'status')], rowActions: [post] }],
});

const manualLink = (r: Row) => `/assets/manual-depreciation/${r.id}`;
const manualAssets = () => assets().filter((a) => a['manual']);
export const manualList: PageFactory = () => ({
  title: ['الأصول الموجودة مسبقاً', 'Pre-existing assets'], crumbs: trail(here('الأصول السابقة', 'Pre-existing')), actions: [add('إضافة أصل', 'New asset', '/assets/simple')], filters: [searchField(), catFilter(), branchField()],
  sections: [{ rows: manualAssets(), columns: assetColumns, rowActions: [view(manualLink), { label: ['إعداد الإهلاك', 'Set up depreciation'], icon: 'settings', link: (r) => `/assets/manual-depreciation/create/${r.id}` }] }],
});
export const manualDashboard: PageFactory = () => ({
  title: ['لوحة الأصول الموجودة مسبقاً', 'Pre-existing assets dashboard'], crumbs: trail(here('لوحة الأصول السابقة', 'Pre-existing dashboard')), actions: [{ label: ['قائمة الأصول', 'Asset list'], icon: 'list', kind: 'primary', link: '/assets/manual-depreciation' }, { label: ['دليل الاستخدام', 'Guide'], icon: 'book', link: '/assets/manual-depreciation/guide' }],
  stats: [stat('الأصول', 'Assets', manualAssets().length, 'building'), stat('التكلفة', 'Cost', n(sum(manualAssets(), 'cost')), 'cash', 'info'), stat('مجمع الإهلاك', 'Accumulated', n(sum(manualAssets(), 'acc')), 'down', 'warn')],
  chart: { title: ['القيمة الدفترية', 'Book value'], series: manualAssets().map((a) => ({ label: a['name'] as L, a: Number(a['book']) })) },
  sections: [{ rows: manualAssets(), columns: assetColumns, rowActions: [view(manualLink)] }],
});
export const manualGuide: PageFactory = () => ({
  title: ['دليل الأصول الموجودة مسبقاً', 'Pre-existing assets guide'], crumbs: trail(here('الدليل', 'Guide')), actions: [back('/assets/manual-depreciation')],
  notices: [{ kind: 'ok', lines: [['سجّل الأصل بتكلفته الأصلية وتاريخ اقتنائه', 'Register the asset at original cost and date'], ['أدخل مجمع الإهلاك حتى تاريخ البدء في النظام', 'Enter accumulated depreciation up to go-live'], ['راجع جدول الإهلاك ثم رحّل الفترات', 'Review the schedule, then post the periods']] }],
  sections: [{ title: ['الفرق بين الأصول الجديدة والسابقة', 'New vs pre-existing'], rows: ([[['المصدر', 'Source'], ['فاتورة', 'Invoice'], ['إدخال يدوي', 'Manual entry']], [['قيد الاقتناء', 'Acquisition entry'], ['تلقائي', 'Automatic'], ['لا يُنشأ', 'Not created']], [['بداية الإهلاك', 'Depreciation start'], ['تاريخ الخدمة', 'Service date'], ['تاريخ البدء في النظام', 'Go-live date']]] as L[][]).map(([type, fresh, old], i) => ({ id: i + 1, type, fresh, old })), columns: [col('type', 'النوع', 'Item'), col('fresh', 'الأصول الجديدة', 'New assets'), col('old', 'الأصول الموجودة مسبقاً', 'Pre-existing')] }],
});
export const manualDetail: PageFactory = (id) => {
  const a = pick(assets(), id);
  return {
    title: a['name'] as L, crumbs: trail({ label: ['الأصول السابقة', 'Pre-existing'], link: '/assets/manual-depreciation' }, here(String(a['number']), String(a['number']))), actions: [{ label: ['إعداد الإهلاك', 'Set up'], icon: 'settings', kind: 'primary', link: `/assets/manual-depreciation/create/${a.id}` }, PRINT, back('/assets/manual-depreciation')],
    stats: [stat('التكلفة', 'Cost', n(Number(a['cost'])), 'cash'), stat('مجمع الإهلاك', 'Accumulated', n(Number(a['acc'])), 'down', 'warn'), stat('القيمة الدفترية', 'Book value', n(Number(a['book'])), 'wallet', 'info'), stat('إجمالي السنة', 'Year total', n(sum(schedule(a), 'amount')), 'calendar', 'violet'), stat('معلق', 'Pending', schedule(a).filter((r) => r['status'] === 'pending').length, 'clock', 'warn')],
    sections: [{ title: ['فترات الإهلاك', 'Periods'], rows: schedule(a), columns: scheduleColumns, rowActions: [post] }],
  };
};
export const manualCreate: PageFactory = (id) => {
  const a = pick(assets(), id);
  return formPage({ title: ['إعداد الإهلاك اليدوي', 'Manual depreciation setup'], desc: a['name'] as L, crumbs: trail({ label: ['الأصول السابقة', 'Pre-existing'], link: '/assets/manual-depreciation' }, here('إعداد', 'Setup')), back: '/assets/manual-depreciation', blocks: [[['المعطيات', 'Inputs'], [fld('cost', 'التكلفة', 'Cost', 'number', { value: String(a['cost']), readonly: true }), req('acc', 'مجمع الإهلاك السابق', 'Accumulated to date', 'number', { value: String(a['acc']) }), req('start', 'تاريخ البدء', 'Start date', 'date', { value: '2027-01-01' }), fld('rate', 'نسبة الإهلاك (%)', 'Rate (%)', 'number', { value: String(a['rate']).replace('%', '') }), fld('salvage', 'القيمة التخريدية', 'Salvage', 'number'), sel('method', 'طريقة الإهلاك', 'Method', tri(...METHODS)), fld('end', 'تاريخ النهاية', 'End date', 'date'), check('replace', 'استبدال الجدولة الموجودة', 'Replace the existing schedule', false)]]] });
};

const trLink = (r: Row) => `/assets/transfers/${r.id}`;
const approval = [setStatus('اعتماد', 'Approve', 'check', 'pending', 'approved'), setStatus('رفض', 'Reject', 'ban', 'pending', 'rejected')];
const approvalFilter = () => statusField(['الحالة', 'Status'], [['pending', 'قيد الانتظار', 'Pending'], ['approved', 'معتمد', 'Approved'], ['rejected', 'مرفوض', 'Rejected']]);
export const transferList: PageFactory = () => ({
  title: ['تحويلات الأصول', 'Asset transfers'], crumbs: trail(here('التحويلات', 'Transfers')), actions: [add('إضافة تحويل جديد', 'New transfer', '/assets/transfers/add')], filters: [searchField(), approvalFilter(), branchField(), fromField(), toField()],
  sections: [{ rows: transfers(), columns: [col('number', 'رقم التحويل', 'Number', 'num', trLink), col('asset', 'الأصل', 'Asset'), col('from', 'من فرع', 'From'), col('to', 'إلى فرع', 'To'), col('date', 'تاريخ التحويل', 'Date', 'date'), col('status', 'الحالة', 'Status', 'status')], rowActions: [view(trLink), edit((r) => `${trLink(r)}/edit`), ...approval] }],
});
const assetOptions = () => [all('-- اختر الأصل --', '-- Asset --'), ...assets().map((a) => ({ value: (a['name'] as L)[1], label: a['name'] as L }))];
const transferForm = (e?: Row) => {
  const m = mode(e, 'إضافة تحويل جديد', 'New transfer', 'تعديل التحويل', 'Edit transfer');
  return formPage({ title: m.title, crumbs: trail({ label: ['التحويلات', 'Transfers'], link: '/assets/transfers' }, m.crumb), back: '/assets/transfers', blocks: [[['بيانات التحويل', 'Transfer'], fill([sel('asset', 'الأصل', 'Asset', assetOptions(), { required: true }), sel('from', 'من فرع', 'From', choose(BRANCHES), { required: true }), sel('to', 'إلى فرع', 'To', choose(BRANCHES), { required: true }), req('date', 'تاريخ التحويل', 'Date', 'date', { value: '2026-12-25' }), fld('reason', 'السبب', 'Reason', 'textarea')], e)]] });
};
export const transferNew: PageFactory = () => transferForm();
export const transferEdit: PageFactory = (id) => transferForm(pick(transfers(), id));
const approveActions = (e: Row) => e['status'] === 'pending' ? [{ label: ['اعتماد', 'Approve'] as L, icon: 'check' as const, kind: 'primary' as const, confirm: ['اعتماد الطلب؟', 'Approve?'] as L }] : [];
export const transferDetail: PageFactory = (id) => {
  const e = pick(transfers(), id);
  return { title: [`تحويل ${e['number']}`, `Transfer ${e['number']}`], crumbs: trail({ label: ['التحويلات', 'Transfers'], link: '/assets/transfers' }, here(String(e['number']), String(e['number']))), actions: [{ label: ['شاشة الاعتماد', 'Approval screen'], icon: 'listCheck', link: `/assets/transfers/${e.id}/approve` }, ...approveActions(e), PRINT, back('/assets/transfers')],
    info: [{ title: ['بيانات التحويل', 'Details'], items: [{ label: ['الأصل', 'Asset'], value: e['asset'] as L }, { label: ['من فرع', 'From'], value: e['from'] as L }, { label: ['إلى فرع', 'To'], value: e['to'] as L }, { label: ['التاريخ', 'Date'], value: String(e['date']), type: 'num' }, { label: ['السبب', 'Reason'], value: e['reason'] as L }, { label: ['الحالة', 'Status'], value: String(e['status']), type: 'status' }] }] };
};
const rtLink = (r: Row) => `/assets/retirements/${r.id}`;
export const retirementList: PageFactory = () => ({
  title: ['استبعاد الأصول', 'Asset retirements'], crumbs: trail(here('الاستبعاد', 'Retirements')), actions: [add('إضافة استبعاد جديد', 'New retirement', '/assets/retirements/add')], filters: [searchField(), approvalFilter(), statusField(['النوع', 'Type'], [['sale', 'بيع', 'Sale'], ['scrap', 'تخريد', 'Scrapping']], ['كل الأنواع', 'All'], 'typeKey'), fromField(), toField()],
  sections: [{ rows: retirements(), columns: [col('number', 'رقم الاستبعاد', 'Number', 'num', rtLink), col('asset', 'الأصل', 'Asset'), col('type', 'النوع', 'Type'), col('date', 'تاريخ الاستبعاد', 'Date', 'date'), sum$('price', 'مبلغ البيع', 'Sale amount'), col('gain', 'الربح/الخسارة', 'Gain/loss', 'money'), col('status', 'الحالة', 'Status', 'status')], rowActions: [view(rtLink), edit((r) => `${rtLink(r)}/edit`), ...approval] }],
});
const retirementForm = (e?: Row) => {
  const m = mode(e, 'إضافة استبعاد جديد', 'New retirement', 'تعديل الاستبعاد', 'Edit retirement');
  return formPage({ title: m.title, crumbs: trail({ label: ['الاستبعاد', 'Retirements'], link: '/assets/retirements' }, m.crumb), back: '/assets/retirements', blocks: [[['بيانات الاستبعاد', 'Retirement'], fill([sel('asset', 'الأصل', 'Asset', assetOptions(), { required: true }), sel('typeKey', 'نوع الاستبعاد', 'Type', tri(['sale', 'بيع', 'Sale'], ['scrap', 'تخريد', 'Scrapping'], ['donation', 'تبرع', 'Donation'])), req('date', 'تاريخ الاستبعاد', 'Date', 'date', { value: '2026-12-25' }), fld('price', 'مبلغ البيع', 'Sale amount', 'number'), sel('account', 'حساب التحصيل', 'Receiving account', accounts), fld('reason', 'السبب', 'Reason', 'textarea')], e)]] });
};
export const retirementNew: PageFactory = () => retirementForm();
export const retirementEdit: PageFactory = (id) => retirementForm(pick(retirements(), id));
export const retirementDetail: PageFactory = (id) => {
  const e = pick(retirements(), id);
  return { title: [`استبعاد ${e['number']}`, `Retirement ${e['number']}`], crumbs: trail({ label: ['الاستبعاد', 'Retirements'], link: '/assets/retirements' }, here(String(e['number']), String(e['number']))), actions: [{ label: ['شاشة الاعتماد', 'Approval screen'], icon: 'listCheck', link: `/assets/retirements/${e.id}/approve` }, ...approveActions(e), PRINT, back('/assets/retirements')],
    info: [{ title: ['بيانات الاستبعاد', 'Details'], items: [{ label: ['الأصل', 'Asset'], value: e['asset'] as L }, { label: ['النوع', 'Type'], value: e['type'] as L }, { label: ['التاريخ', 'Date'], value: String(e['date']), type: 'num' }, { label: ['مبلغ البيع', 'Sale amount'], value: n(Number(e['price'])), type: 'num' }, { label: ['الربح/الخسارة', 'Gain/loss'], value: n(Number(e['gain'])), type: 'num' }, { label: ['الحالة', 'Status'], value: String(e['status']), type: 'status' }] }] };
};

const card = (ar: string, en: string, icon: 'file' | 'down', link: string) => ({ title: [ar, en] as L, desc: ['تقرير الأصول', 'Asset report'] as L, icon, links: [{ label: ['عرض التقرير', 'Open report'] as L, link }] });
export const reports = (): HubConfig => ({ title: ['تقارير الأصول', 'Asset reports'], desc: ['الأصول والإهلاك', 'Assets and depreciation'], crumbs: trail(here('التقارير', 'Reports')), actions: [], cards: [card('تقرير الأصول', 'Asset report', 'file', '/assets/reports/assets'), card('تقرير الإهلاك', 'Depreciation report', 'down', '/assets/reports/depreciation')] });
const reportActions = [PRINT, EXCEL, PDF, back('/assets/reports', ['العودة للتقارير', 'Back to reports'])];
export const assetsReport: PageFactory = () => ({ title: ['تقرير الأصول', 'Asset report'], crumbs: trail(here('تقرير الأصول', 'Asset report')), actions: reportActions, filters: [...assetFilters().slice(1), fromField(), toField()], sections: [{ rows: assets(), columns: [...assetColumns.slice(0, 4), col('date', 'تاريخ الاقتناء', 'Acquired', 'date'), ...assetColumns.slice(4).map((c) => (c.key === 'acc' ? sum$('acc', 'مجمع الإهلاك', 'Accumulated') : c))] }] });
export const depreciationReport: PageFactory = () => ({ title: ['تقرير الإهلاك', 'Depreciation report'], crumbs: trail(here('تقرير الإهلاك', 'Depreciation report')), actions: reportActions, filters: [yearField('year', ['السنة', 'Year']), sel('month', 'الشهر', 'Month', [all('كل الشهور', 'All months'), ...MONTHS.map((m, i) => ({ value: String(i + 1), label: m }))]), catFilter(), branchField()],
  sections: [{ rows: assets().map((a) => ({ ...a, period: '2026-12', amount: schedule(a)[11]['amount'], year: '2026' })), columns: [col('number', 'رقم الأصل', 'Number', 'num'), col('name', 'اسم الأصل', 'Asset'), col('category', 'الفئة', 'Category'), col('branch', 'الفرع', 'Branch'), col('period', 'الفترة', 'Period', 'num'), sum$('amount', 'مبلغ الإهلاك', 'Depreciation'), sum$('acc', 'مجمع الإهلاك', 'Accumulated'), sum$('book', 'القيمة الدفترية', 'Book value'), col('rate', 'نسبة الإهلاك', 'Rate', 'num'), col('status', 'الحالة', 'Status', 'status')] }] });
