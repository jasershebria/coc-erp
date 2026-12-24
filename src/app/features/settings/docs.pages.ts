/** Developer documentation screens of the old admin area, filled with local sample data. */
import { L } from '../../core/i18n';
import { PageFactory } from '../accounting/models/config';
import { Row } from '../accounting/models/page.models';
import { HubConfig } from '../accounting/components/hub-page';
import { col, moduleTrail, stat, view } from '../../shared/kit';
import { EXCEL, PRINT, back, here, searchField, statusField } from '../accounting/pages/common';

const trail = moduleTrail('الإعدادات', 'Settings', '/settings/admin');
const C_DOCS = { label: ['التوثيق', 'Documentation'] as L, link: '/settings/admin-docs' };
const crumbs = (ar: string, en: string) => trail(C_DOCS, here(ar, en));
const APPS: [string, string, string][] = [['accounts', 'المحاسبة', 'Accounting'], ['payables', 'المدفوعات', 'Payables'], ['assets', 'الأصول', 'Assets'], ['inventory', 'المخزون', 'Inventory']];
const appFilter = () => statusField(['فلترة حسب التطبيق', 'Filter by app'], APPS, ['كل التطبيقات', 'All apps'], 'app');
const TABLES: [string, string, string, string, number, number][] = [['Account', 'الحسابات', 'accounts_account', 'accounts', 12, 214], ['JournalEntry', 'قيود اليومية', 'accounts_journalentry', 'accounts', 18, 4820], ['Supplier', 'الموردين', 'payables_supplier', 'payables', 22, 136], ['Invoice', 'الفواتير', 'payables_invoice', 'payables', 31, 1985], ['FixedAsset', 'الأصول الثابتة', 'assets_fixedasset', 'assets', 26, 312], ['Product', 'المنتجات', 'inventory_product', 'inventory', 19, 540]];
const tableRows = (): Row[] => TABLES.map(([name, arabic, table, app, fields, records], i) => ({ id: i + 1, name, arabic, table, app, fields, records, updated: `2026-12-2${i % 5}`, status: 'active' }));
const tableLink = (r: Row) => `/settings/admin-docs/database/${r.id}`;
const tableColumns = [col('name', 'اسم الجدول', 'Table', undefined, tableLink), col('arabic', 'الاسم العربي', 'Arabic name'), col('table', 'اسم الجدول في قاعدة البيانات', 'Database table'), col('app', 'التطبيق', 'App'), col('fields', 'عدد الحقول', 'Fields', 'num'), col('records', 'عدد السجلات', 'Records', 'num')];
const link = (ar: string, en: string, to: string) => ({ label: [ar, en] as L, link: to });

export const docsHub = (): HubConfig => ({
  title: ['مركز التوثيق الإداري', 'Admin documentation'], desc: ['توثيق قاعدة البيانات والروابط والاختبارات', 'Database, URLs and tests'], crumbs: trail(here('التوثيق', 'Documentation')), actions: [],
  cards: [
    { title: ['قاعدة البيانات', 'Database'], desc: ['الجداول والحقول والإحصائيات', 'Tables, fields and figures'], icon: 'database', links: [link('الجداول', 'Tables', '/settings/admin-docs/database'), link('الإحصائيات', 'Statistics', '/settings/admin-docs/stats')] },
    { title: ['التوثيق التقني', 'Technical'], desc: ['النماذج والروابط', 'Models and URLs'], icon: 'file', links: [link('النماذج', 'Models', '/settings/admin-docs/models'), link('الروابط', 'URLs', '/settings/admin-docs/urls')] },
    { title: ['الأدلة', 'Guides'], desc: ['دليل الاستخدام', 'User guide'], icon: 'book', links: [link('الدليل الشامل', 'Full guide', '/settings/admin-docs/guide'), link('دليل الاستخدام', 'User guide', '/settings/user-guide')] },
    { title: ['الاختبارات والسكربتات', 'Tests and scripts'], desc: ['ملفات الجودة', 'Quality files'], icon: 'listCheck', links: [link('الاختبارات', 'Tests', '/settings/admin-docs/testing'), link('مركز السكريبتات', 'Scripts', '/settings/admin-docs/scripts')] },
  ],
});
export const database: PageFactory = () => ({
  title: ['جداول قاعدة البيانات', 'Database tables'], crumbs: crumbs('قاعدة البيانات', 'Database'), actions: [EXCEL, back('/settings/admin-docs')],
  filters: [searchField(['البحث في الجداول', 'Search tables']), appFilter()], sections: [{ rows: tableRows(), columns: tableColumns, rowActions: [view(tableLink)] }],
});
export const tableDetail: PageFactory = (id) => {
  const t = tableRows().find((r) => String(r.id) === id) ?? tableRows()[0];
  const fields: Row[] = [['id', 'BigAutoField', 'المعرف', 'NO', '—'], ['name', 'CharField', 'الاسم', 'NO', '200'], ['company', 'ForeignKey', 'الشركة', 'NO', '—'], ['created_at', 'DateTimeField', 'تاريخ الإنشاء', 'NO', '—'], ['notes', 'TextField', 'ملاحظات', 'YES', '—']].map(([name, type, shown, nullable, max], i) => ({ id: i + 1, name, type, shown, nullable, blank: nullable, max, props: i ? '—' : 'PRIMARY KEY', rules: nullable === 'NO' ? 'NOT NULL' : '—', notes: '—' }));
  return {
    title: t['arabic'] as string, desc: String(t['table']), crumbs: trail(C_DOCS, { label: ['قاعدة البيانات', 'Database'], link: '/settings/admin-docs/database' }, { label: [String(t['name']), String(t['name'])] }), actions: [EXCEL, PRINT, back('/settings/admin-docs/database')],
    info: [{ title: ['معلومات الجدول', 'Table'], items: [{ label: ['اسم النموذج', 'Model'], value: String(t['name']) }, { label: ['التطبيق', 'App'], value: String(t['app']) }, { label: ['عدد الحقول', 'Fields'], value: String(t['fields']), type: 'num' }, { label: ['عدد السجلات', 'Records'], value: String(t['records']), type: 'num' }] }],
    sections: [
      { title: ['حقول الجدول', 'Fields'], rows: fields, columns: [col('name', 'اسم الحقل', 'Field'), col('type', 'نوع البيانات', 'Type'), col('shown', 'الاسم المعروض', 'Label'), col('nullable', 'يقبل NULL', 'Null'), col('blank', 'يقبل فراغ', 'Blank'), col('max', 'الطول الأقصى', 'Max length'), col('props', 'خصائص', 'Properties'), col('rules', 'قيود', 'Constraints'), col('notes', 'ملاحظات', 'Notes')] },
      { title: ['العلاقات المباشرة', 'Relations'], rows: [{ id: 1, field: 'company', model: 'Company', table: 'accounts_company', kind: 'ForeignKey', onDelete: 'CASCADE' }], columns: [col('field', 'حقل العلاقة', 'Field'), col('model', 'النموذج المرتبط', 'Model'), col('table', 'الجدول المرتبط', 'Table'), col('kind', 'نوع العلاقة', 'Kind'), col('onDelete', 'عند الحذف', 'On delete')] },
      { title: ['العلاقات العكسية', 'Reverse relations'], rows: [{ id: 1, access: 'entries', model: 'JournalEntryLine', kind: 'ForeignKey' }], columns: [col('access', 'اسم الوصول', 'Accessor'), col('model', 'النموذج المرتبط', 'Model'), col('kind', 'نوع العلاقة', 'Kind')] },
    ],
  };
};
export const stats: PageFactory = () => ({
  title: ['إحصائيات قاعدة البيانات', 'Database statistics'], crumbs: crumbs('الإحصائيات', 'Statistics'), actions: [{ label: ['تحديث', 'Refresh'], icon: 'refresh', toast: ['بيانات محلية للعرض', 'Local sample data'] }, back('/settings/admin-docs')],
  stats: [stat('استخدام قاعدة البيانات', 'Database size', '412 MB', 'database'), stat('نشاط المستخدمين', 'Active users', 5, 'users', 'info'), stat('صحة النظام', 'System health', '98%', 'shield', 'violet')],
  chart: { title: ['توزيع البيانات حسب الجداول', 'Records per table'], series: TABLES.map((t) => ({ label: [t[1], t[0]] as L, a: t[5] })) },
  sections: [{ rows: tableRows(), columns: [col('name', 'النموذج', 'Model', undefined, tableLink), col('arabic', 'الاسم العربي', 'Arabic name'), col('table', 'اسم الجدول', 'Table'), col('records', 'عدد السجلات', 'Records', 'num'), col('updated', 'آخر تحديث', 'Updated', 'date'), col('status', 'الحالة', 'Status', 'status')] }],
});
export const urls: PageFactory = () => ({
  title: ['توثيق الروابط', 'URL documentation'], crumbs: crumbs('الروابط', 'URLs'), actions: [EXCEL, back('/settings/admin-docs')],
  notices: [{ kind: 'info', title: ['شرح الأولويات ومعلومات الأمان', 'Priorities and security'], lines: [['عالية: صفحات تعدل البيانات وتحتاج صلاحية', 'High: pages that change data and need permission'], ['عادية: صفحات عرض وتقارير', 'Normal: views and reports'], ['مثال: curl -I http://localhost:8000/accounts/login/', 'Example: curl -I http://localhost:8000/accounts/login/']] }],
  filters: [searchField(['البحث في URLs', 'Search URLs']), statusField(['فلترة حسب الأولوية', 'Filter by priority'], [['high', 'عالية', 'High'], ['normal', 'عادية', 'Normal']], ['الكل', 'All'], 'priority')],
  sections: [{ rows: [['/accounts/login/', 'accounts:login', 'تسجيل الدخول', 'صفحة', 'high'], ['/accounts/journal-entries/', 'accounts:journal_entries', 'قائمة القيود', 'قائمة', 'normal'], ['/payables/invoices/', 'payables:invoice_list', 'الفواتير', 'قائمة', 'normal'], ['/payables/payments/add/', 'payables:payment_add', 'إضافة دفعة', 'نموذج', 'high'], ['/assets/', 'assets:dashboard', 'لوحة الأصول', 'لوحة', 'normal']].map(([url, name, description, kind, priority], i) => ({ id: i + 1, url, name, description, kind, priority })), columns: [col('url', 'الرابط', 'URL'), col('name', 'اسم URL', 'Name'), col('description', 'الوصف', 'Description'), col('kind', 'نوع الصفحة', 'Page type')] }],
});
export const models: PageFactory = () => ({
  title: ['توثيق النماذج التقنية', 'Model documentation'], crumbs: crumbs('النماذج', 'Models'), actions: [PRINT, back('/settings/admin-docs')], filters: [searchField(['البحث في التوثيق', 'Search']), appFilter()],
  notices: [{ kind: 'info', title: ['نصائح للاستخدام', 'Tips'], lines: [['اضغط على اسم الجدول لعرض حقوله وعلاقاته', 'Open a table to see fields and relations']] }],
  sections: [{ title: ['فهرس المحتويات', 'Contents'], rows: tableRows(), columns: tableColumns.slice(0, 5) }],
});
export const guide: PageFactory = () => ({
  title: ['الدليل الشامل لنظام ERP المحاسبي', 'Complete ERP guide'], crumbs: crumbs('الدليل الشامل', 'Full guide'), actions: [PRINT, back('/settings/admin-docs')], filters: [searchField(['البحث في الدليل', 'Search the guide'])],
  sections: [{ title: ['فهرس الدليل', 'Contents'], rows: [['المحاسبة', 'Accounting', 'القيود والحسابات والتقارير', 'Entries, accounts and reports'], ['المدفوعات', 'Payments', 'الفواتير والدفعات والسلف', 'Invoices, payments and advances'], ['الإيرادات', 'Revenues', 'قيود الإيرادات والربط', 'Revenue entries and mapping'], ['الأصول', 'Assets', 'التسجيل والإهلاك', 'Registration and depreciation'], ['المخزون', 'Inventory', 'المنتجات والحركات', 'Products and movements']].map(([ar, en, tar, ten], i) => ({ id: i + 1, chapter: [ar, en] as L, topics: [tar, ten] as L })), columns: [col('chapter', 'القسم', 'Section'), col('topics', 'المحتوى', 'Topics')] }],
  form: { blocks: [{ title: ['تقييم الدليل', 'Rate the guide'], fields: [{ key: 'note', label: ['ملاحظاتك', 'Your notes'], type: 'textarea' }] }], submit: { label: ['إرسال', 'Send'], link: '/settings/admin-docs' } },
});
export const testing: PageFactory = () => ({
  title: ['توثيق الاختبارات', 'Testing documentation'], crumbs: crumbs('الاختبارات', 'Tests'), actions: [back('/settings/admin-docs')],
  notices: [{ kind: 'info', title: ['إرشادات سريعة لفريق الجودة', 'QA notes'], lines: [['تشغيل كل الاختبارات: python manage.py test', 'Run all: python manage.py test'], ['تشغيل تطبيق واحد: python manage.py test payables', 'One app: python manage.py test payables']] }],
  sections: [{ title: ['ملفات الاختبار المتوفرة', 'Test files'], rows: APPS.map(([app], i) => ({ id: i + 1, file: 'tests.py', count: [24, 18, 9, 7][i], path: `${app}/tests.py` })), columns: [col('file', 'الملف', 'File'), col('count', 'عدد الاختبارات', 'Tests', 'num'), col('path', 'المسار', 'Path')] }],
});
export const scripts: PageFactory = () => ({
  title: ['مركز السكريبتات الإدارية', 'Admin scripts'], desc: ['للعرض فقط، لا يتم تنفيذ أي سكربت من الواجهة', 'Listing only, nothing runs from the interface'], crumbs: crumbs('السكريبتات', 'Scripts'), actions: [back('/settings/admin-docs')],
  sections: [{ rows: [['فحص توازن القيود', 'Check entry balance'], ['إعادة ربط الحسابات', 'Relink accounts'], ['نسخ احتياطي', 'Backup']].map(([ar, en], i) => ({ id: i + 1, name: [ar, en] as L, kind: (i === 2 ? ['صيانة', 'Maintenance'] : ['فحص', 'Check']) as L })), columns: [col('name', 'السكربت', 'Script'), col('kind', 'النوع', 'Kind')] }],
});
