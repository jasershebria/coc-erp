import { L } from '../../core/i18n';
import { PageFactory } from '../accounting/models/config';
import { Field, Row } from '../accounting/models/page.models';
import { DashboardConfig } from '../../shared/components/dashboard-page';
import { DocFactory } from '../../shared/components/doc-form';
import { HubConfig } from '../accounting/components/hub-page';
import { BRANCHES, MONTHS, accountOptions, all, branchOf, day } from '../../shared/mock-data/accounting';
import { n, pick, sum } from '../../shared/mock-data/payables';
import { add, check, choose, col, del, edit, fill, fld, formPage, mode, moduleTrail, req, sel, setStatus, stat, sum$, toggle, tri, view } from '../../shared/kit';
import { EXCEL, PRINT, back, fromField, here, searchField, statusField, toField } from '../accounting/pages/common';

const trail = moduleTrail('المخازن', 'Inventory', '/inventory');
const accounts = accountOptions(all('-- اختر الحساب --', '-- Account --'), 3);
const CATS: L[] = [['أدوات مكتبية', 'Stationery'], ['أجهزة كمبيوتر', 'Computers'], ['مستلزمات نظافة', 'Cleaning supplies'], ['أثاث', 'Furniture']];
const PRODUCTS: L[] = [['ورق A4', 'A4 paper'], ['طابعة ليزر', 'Laser printer'], ['منظف أرضيات', 'Floor cleaner'], ['كرسي مكتب', 'Office chair'], ['حبر طابعة', 'Printer toner'], ['جهاز كمبيوتر', 'Desktop computer'], ['دباسة', 'Stapler'], ['مكتب خشبي', 'Wooden desk']];
const UNITS: L[] = [['رزمة', 'Ream'], ['قطعة', 'Piece'], ['لتر', 'Litre'], ['قطعة', 'Piece']];
const WH: L[] = [['مخزن المقر', 'Head office store'], ['مخزن العامرية', 'Amreya store'], ['مخزن المنشية', 'Mansheya store']];

export const categories = (): Row[] => CATS.map((name, i) => ({ id: i + 1, code: `CAT-0${i + 1}`, name, english: name[1], parent: '—', icon: '—', level: 1, products: 2, description: '', status: 'active' }));
export const products = (): Row[] => PRODUCTS.map((name, i) => {
  const c = CATS[i % 4], qty = [240, 6, 0, 18, 9, 4, 75, 2][i], min = [50, 3, 20, 10, 12, 5, 10, 4][i], cost = [180, 6500, 45, 2200, 950, 18500, 60, 3900][i];
  return { id: i + 1, code: `PRD-${String(i + 1).padStart(4, '0')}`, barcode: `62210000${1000 + i}`, name, image: '—', english: name[1], category: c, categoryKey: c[1], type: ['مخزني', 'Stocked'] as L, unit: UNITS[i % 4], cost, price: Math.round(cost * 1.15), min, max: min * 6, reorder: min + 5, qty, value: qty * cost, progress: Math.min(100, Math.round((qty / min) * 100)), warehouse: WH[i % 3], warehouseKey: WH[i % 3][1], status: 'active', level: qty === 0 ? 'out' : qty < min ? 'low' : 'ok' };
});
const warehouses = (): Row[] => WH.map((name, i) => ({ id: i + 1, icon: '—', code: `WH-0${i + 1}`, name, type: ['مخزن رئيسي', 'Main store'] as L, branch: BRANCHES[i], manager: ['محمود عادل', 'هالة سامي', 'كريم نبيل'][i], phone: `03 48${i} 100${i}`, email: `store${i + 1}@example.com`, address: ['الإسكندرية', 'Alexandria'] as L, description: '', status: 'active' }));
const MOVE_TYPES: [string, string, string][] = [['in', 'إضافة', 'Receipt'], ['out', 'صرف', 'Issue'], ['transfer', 'تحويل', 'Transfer'], ['adjust', 'تسوية', 'Adjustment']];
const moves = (): Row[] => Array.from({ length: 16 }, (_, i) => {
  const t = MOVE_TYPES[i % 4], p = products()[i % 8];
  return { id: i + 1, serial: i + 1, number: `SM-2026-${400 - i}`, type: [t[1], t[2]] as L, typeKey: t[0], date: day(i), source: t[0] === 'in' ? '—' : WH[i % 3], target: t[0] === 'out' ? '—' : WH[(i + 1) % 3], product: p['name'], productId: p.id, qty: 2 + ((i * 7) % 23), unit: p['unit'], reference: `REF-${700 + i}`, status: ['done', 'done', 'confirmed', 'draft_doc', 'processing', 'done', 'cancelled'][i % 7] };
});

const moveLink = (r: Row) => `/inventory/stock-moves/${r.id}`;
const prodLink = (r: Row) => `/inventory/products/${r.id}`;
const catFilter = () => statusField(['التصنيف', 'Category'], CATS.map((c) => [c[1], c[0], c[1]] as [string, string, string]), ['كل التصنيفات', 'All categories'], 'categoryKey');
const whFilter = () => statusField(['المخزن', 'Warehouse'], WH.map((c) => [c[1], c[0], c[1]] as [string, string, string]), ['كل المخازن', 'All warehouses'], 'warehouseKey');
const typeFilter = () => statusField(['نوع الحركة', 'Move type'], MOVE_TYPES, ['كل الأنواع', 'All types'], 'typeKey');
const moveStatus = () => statusField(['الحالة', 'Status'], [['draft_doc', 'مسودة', 'Draft'], ['confirmed', 'مؤكد', 'Confirmed'], ['processing', 'قيد التنفيذ', 'Processing'], ['done', 'تم', 'Done'], ['cancelled', 'ملغية', 'Cancelled']]);
const moveColumns = [col('number', 'رقم الحركة', 'Move no.', 'num', moveLink), col('type', 'نوع الحركة', 'Type'), col('date', 'التاريخ', 'Date', 'date'), col('source', 'المخزن المصدر', 'Source'), col('target', 'المخزن الوجهة', 'Destination'), col('status', 'الحالة', 'Status', 'status')];

export const dashboard = (): DashboardConfig => ({
  title: ['لوحة تحكم المخازن', 'Inventory dashboard'], desc: ['المنتجات والأرصدة والحركات', 'Products, stock and movements'], crumbs: trail(here('لوحة التحكم', 'Dashboard')),
  actions: [add('حركة جديدة', 'New move', '/inventory/stock-moves/add'), { label: ['إضافة منتج', 'New product'], icon: 'plusSquare', link: '/inventory/products/add' }],
  stats: [stat('المنتجات', 'Products', products().length, 'box'), stat('المخازن', 'Warehouses', warehouses().length, 'building', 'violet'), stat('قيمة المخزون', 'Stock value', n(sum(products(), 'value')), 'cash', 'info'), stat('منتجات تحت الحد', 'Low stock', products().filter((p) => p['level'] !== 'ok').length, 'alert', 'warn')],
  trend: { title: ['حركة المخزون خلال آخر 6 شهور', 'Stock movement, last 6 months'], labels: [6, 7, 8, 9, 10, 11].map((m) => MONTHS[m]), series: [{ name: ['وارد', 'In'], values: [180, 220, 160, 240, 210, 260] }, { name: ['منصرف', 'Out'], values: [150, 170, 190, 200, 185, 230] }] },
  donut: { title: ['قيمة المخزون حسب التصنيف', 'Value by category'], total: ['القيمة', 'Value'], items: CATS.map((c) => ({ label: c, value: sum(products().filter((p) => p['categoryKey'] === c[1]), 'value') })) },
  quick: [{ label: ['المنتجات', 'Products'], icon: 'box', link: '/inventory/products' }, { label: ['المخازن', 'Warehouses'], icon: 'building', link: '/inventory/warehouses' }, { label: ['الأرصدة', 'Stock levels'], icon: 'bars', link: '/inventory/stock-levels' }, { label: ['التقارير', 'Reports'], icon: 'chart', link: '/inventory/reports' }],
  table: { title: ['آخر الحركات', 'Latest moves'], link: '/inventory/stock-moves', columns: [col('number', 'رقم الحركة', 'Move', 'num', moveLink), col('product', 'المنتج', 'Product'), col('type', 'النوع', 'Type'), col('qty', 'الكمية', 'Qty', 'num'), col('source', 'من', 'From'), col('target', 'إلى', 'To'), col('date', 'التاريخ', 'Date', 'date')], rows: moves().slice(0, 6) },
});

export const categoryList: PageFactory = () => ({
  title: ['تصنيفات المنتجات', 'Product categories'], crumbs: trail(here('التصنيفات', 'Categories')), actions: [add('إضافة تصنيف', 'New category', '/inventory/categories/add')], filters: [searchField()],
  sections: [{ rows: categories(), columns: [col('icon', 'الأيقونة', 'Icon'), col('code', 'الكود', 'Code', 'num'), col('name', 'اسم التصنيف', 'Category'), col('parent', 'التصنيف الأب', 'Parent'), col('level', 'المستوى', 'Level', 'num'), col('products', 'عدد المنتجات', 'Products', 'num'), col('status', 'الحالة', 'Status', 'status')], rowActions: [view((r) => `/inventory/categories/${r.id}`), edit((r) => `/inventory/categories/${r.id}/edit`), toggle, del()] }],
});
const categoryForm = (e?: Row) => {
  const m = mode(e, 'إضافة تصنيف', 'New category', 'تعديل التصنيف', 'Edit category');
  return formPage({ title: m.title, crumbs: trail({ label: ['التصنيفات', 'Categories'], link: '/inventory/categories' }, m.crumb), back: '/inventory/categories', blocks: [
    [['بيانات التصنيف', 'Category'], fill([req('code', 'كود التصنيف', 'Code'), sel('parent', 'التصنيف الأب', 'Parent', choose(CATS)), req('name', 'اسم التصنيف', 'Name'), fld('english', 'الاسم بالإنجليزية', 'English name'), fld('description', 'وصف التصنيف', 'Description', 'textarea'), fld('image', 'صورة التصنيف', 'Image', 'file'), sel('icon', 'الأيقونة', 'Icon', tri(['box', 'صندوق', 'Box'], ['layers', 'طبقات', 'Layers'])), sel('color', 'اللون', 'Colour', tri(['blue', 'أزرق', 'Blue'], ['teal', 'تركواز', 'Teal']))], e)],
    [['الإعدادات المحاسبية', 'Accounting'], [sel('stockAccount', 'حساب المخزون', 'Stock account', accounts), sel('cogs', 'حساب تكلفة البضاعة المباعة', 'COGS account', accounts), check('active', 'تصنيف نشط', 'Active'), check('negative', 'السماح بالمخزون السالب', 'Allow negative stock', false)]],
  ] });
};
export const categoryNew: PageFactory = () => categoryForm();
export const categoryEdit: PageFactory = (id) => categoryForm(pick(categories(), id));

export const productList: PageFactory = () => ({
  title: ['قائمة المنتجات', 'Products'], crumbs: trail(here('المنتجات', 'Products')), actions: [add('إضافة منتج', 'New product', '/inventory/products/add'), EXCEL], filters: [searchField(['بحث', 'Search'], ['الاسم أو الكود...', 'Name or code...']), catFilter()],
  sections: [{ rows: products(), columns: [col('image', 'الصورة', 'Image'), col('code', 'الكود', 'Code', 'num'), col('name', 'اسم المنتج', 'Product', undefined, prodLink), col('category', 'التصنيف', 'Category'), col('type', 'النوع', 'Type'), col('price', 'سعر البيع', 'Price', 'money'), col('status', 'الحالة', 'Status', 'status')], rowActions: [view(prodLink), edit((r) => `${prodLink(r)}/edit`), { label: ['حركة المنتج', 'Stock card'], icon: 'swap', link: (r) => `${prodLink(r)}/stock` }, del()] }],
});
const productForm = (e?: Row) => {
  const m = mode(e, 'إضافة منتج', 'New product', 'تعديل المنتج', 'Edit product');
  const num = (k: string, ar: string, en: string): Field => fld(k, ar, en, 'number');
  return formPage({ title: m.title, crumbs: trail({ label: ['المنتجات', 'Products'], link: '/inventory/products' }, m.crumb), back: '/inventory/products', blocks: [
    [['البيانات الأساسية', 'Basics'], fill([req('code', 'كود المنتج', 'Code'), fld('barcode', 'الباركود', 'Barcode'), req('name', 'اسم المنتج', 'Name'), fld('english', 'الاسم بالإنجليزية', 'English name'), sel('category', 'التصنيف', 'Category', choose(CATS), { required: true }), sel('kind', 'نوع المنتج', 'Type', tri(['stock', 'مخزني', 'Stocked'], ['consumable', 'استهلاكي', 'Consumable'], ['service', 'خدمي', 'Service'])), fld('description', 'وصف المنتج', 'Description', 'textarea'), fld('notes', 'ملاحظات داخلية', 'Internal notes', 'textarea'), fld('image', 'صورة المنتج', 'Image', 'file')], e)],
    [['الوحدات والأسعار', 'Units and prices'], fill([sel('unit', 'وحدة القياس', 'Unit', choose([['رزمة', 'Ream'], ['قطعة', 'Piece'], ['لتر', 'Litre']])), sel('buyUnit', 'وحدة الشراء', 'Purchase unit', choose([['كرتونة', 'Carton'], ['قطعة', 'Piece']])), num('factor', 'معامل التحويل', 'Factor'), num('cost', 'سعر التكلفة المعياري', 'Standard cost'), num('price', 'سعر البيع', 'Sale price'), sel('tracking', 'طريقة التتبع', 'Tracking', tri(['none', 'بدون', 'None'], ['lot', 'دفعات', 'Lots'], ['serial', 'أرقام مسلسلة', 'Serials'])), sel('valuation', 'طريقة التقييم', 'Valuation', tri(['avg', 'المتوسط المرجح', 'Weighted average'], ['fifo', 'الوارد أولاً', 'FIFO']))], e)],
    [['المخزون والمواصفات', 'Stock and specs'], fill([num('min', 'الحد الأدنى للمخزون', 'Minimum'), num('max', 'الحد الأقصى للمخزون', 'Maximum'), num('reorder', 'نقطة إعادة الطلب', 'Reorder point'), num('weight', 'الوزن (كيلو)', 'Weight (kg)'), num('volume', 'الحجم (متر مكعب)', 'Volume (m³)'), num('warranty', 'فترة الضمان (أيام)', 'Warranty (days)'), num('shelf', 'فترة انتهاء الصلاحية (أيام)', 'Shelf life (days)'), check('active', 'منتج نشط', 'Active'), check('sellable', 'قابل للبيع', 'Can be sold'), check('buyable', 'قابل للشراء', 'Can be bought')], e)],
  ] });
};
export const productNew: PageFactory = () => productForm();
export const productEdit: PageFactory = (id) => productForm(pick(products(), id));
export const productDetail: PageFactory = (id) => {
  const p = pick(products(), id);
  return {
    title: p['name'] as L, crumbs: trail({ label: ['المنتجات', 'Products'], link: '/inventory/products' }, { label: p['name'] as L }),
    actions: [{ label: ['أرصدة المخازن', 'Stock by warehouse'], icon: 'boxes', link: `/inventory/stock-levels/${id ?? 1}` }, { label: ['تعديل', 'Edit'], icon: 'edit', kind: 'primary', link: `${prodLink(p)}/edit` }, { label: ['حركة المنتج', 'Stock card'], icon: 'swap', link: `${prodLink(p)}/stock` }, back('/inventory/products')],
    stats: [stat('الرصيد الحالي', 'On hand', Number(p['qty']), 'box'), stat('قيمة الرصيد', 'Value', n(Number(p['value'])), 'cash', 'info'), stat('الحد الأدنى', 'Minimum', Number(p['min']), 'alert', 'warn')],
    info: [{ title: ['بيانات المنتج', 'Details'], items: [{ label: ['الكود', 'Code'], value: String(p['code']), type: 'num' }, { label: ['الباركود', 'Barcode'], value: String(p['barcode']), type: 'num' }, { label: ['التصنيف', 'Category'], value: p['category'] as L }, { label: ['الوحدة', 'Unit'], value: p['unit'] as L }, { label: ['سعر التكلفة', 'Cost'], value: n(Number(p['cost'])), type: 'num' }, { label: ['سعر البيع', 'Price'], value: n(Number(p['price'])), type: 'num' }, { label: ['حالة الرصيد', 'Stock'], value: String(p['level']), type: 'status' }] }],
    sections: [{ title: ['آخر الحركات', 'Recent moves'], rows: moves().filter((x) => x['productId'] === p.id), columns: [...moveColumns, col('qty', 'الكمية', 'Qty', 'num')] }],
  };
};
export const productStock: PageFactory = (id) => {
  const p = pick(products(), id);
  let balance = 0;
  const rows = moves().filter((x) => x['productId'] === p.id).reverse().map((x, i) => {
    const q = Number(x['qty']), isIn = x['typeKey'] !== 'out';
    balance += isIn ? q : -q;
    return { id: x.id, date: x['date'], type: x['type'], typeKey: x['typeKey'], warehouse: WH[i % 3], warehouseKey: WH[i % 3][1], in: isIn ? q : 0, out: isIn ? 0 : q, balance, number: x['number'] } as Row;
  });
  return {
    title: [`حركة المنتج: ${(p['name'] as L)[0]}`, `Stock card: ${(p['name'] as L)[1]}`], crumbs: trail({ label: p['name'] as L, link: prodLink(p) }, here('الحركة', 'Stock card')), actions: [PRINT, back(prodLink(p), ['العودة للمنتج', 'Back to product'])],
    filters: [typeFilter(), whFilter(), fromField(), toField()],
    sections: [{ rows, empty: ['لا توجد حركات', 'No moves'], columns: [col('date', 'التاريخ', 'Date', 'date'), col('type', 'نوع الحركة', 'Type'), col('warehouse', 'المخزن', 'Warehouse'), col('in', 'الكمية الداخلة', 'In', 'num'), col('out', 'الكمية الخارجة', 'Out', 'num'), col('balance', 'الرصيد', 'Balance', 'num'), col('number', 'رقم الحركة', 'Move no.', 'num', moveLink)] }],
  };
};

const whLink = (r: Row) => `/inventory/warehouses/${r.id}`;
export const warehouseList: PageFactory = () => ({
  title: ['قائمة المخازن', 'Warehouses'], crumbs: trail(here('المخازن', 'Warehouses')), actions: [add('إضافة مخزن', 'New warehouse', '/inventory/warehouses/add')], filters: [searchField()],
  sections: [{ rows: warehouses(), columns: [col('icon', 'الأيقونة', 'Icon'), col('code', 'الكود', 'Code', 'num'), col('name', 'اسم المخزن', 'Warehouse', undefined, whLink), col('type', 'النوع', 'Type'), col('branch', 'الفرع', 'Branch'), col('manager', 'المسؤول', 'Manager'), col('status', 'الحالة', 'Status', 'status')], rowActions: [view(whLink), edit((r) => `${whLink(r)}/edit`), toggle, del()] }],
});
const warehouseForm = (e?: Row) => {
  const m = mode(e, 'إضافة مخزن', 'New warehouse', 'تعديل المخزن', 'Edit warehouse');
  return formPage({ title: m.title, crumbs: trail({ label: ['المخازن', 'Warehouses'], link: '/inventory/warehouses' }, m.crumb), back: '/inventory/warehouses', blocks: [[['بيانات المخزن', 'Warehouse'], fill([fld('code', 'كود المخزن', 'Code', 'text', { placeholder: ['تلقائي', 'Automatic'] }), req('name', 'اسم المخزن', 'Name'), sel('kind', 'نوع المخزن', 'Type', tri(['main', 'رئيسي', 'Main'], ['sub', 'فرعي', 'Sub'])), sel('branch', 'الفرع', 'Branch', choose(BRANCHES)), sel('parent', 'المخزن الأب', 'Parent', choose(WH)), fld('manager', e ? 'اسم جهة الاتصال' : 'الشخص المسؤول', e ? 'Contact name' : 'Person in charge'), fld('phone', 'الهاتف', 'Phone'), fld('email', 'البريد الإلكتروني', 'Email'), fld('address', 'العنوان', 'Address', 'textarea'), fld('description', 'الوصف', 'Description', 'textarea'), check('active', 'الحالة: مخزن نشط', 'Status: active'), check('negative', 'السماح بالمخزون السالب', 'Allow negative stock', false)], e)]] });
};
export const warehouseNew: PageFactory = () => warehouseForm();
export const warehouseEdit: PageFactory = (id) => warehouseForm(pick(warehouses(), id));
const stockColumns = [col('image', 'الصورة', 'Image'), col('name', 'المنتج', 'Product', undefined, prodLink), col('warehouse', 'المخزن', 'Warehouse'), col('qty', 'الكمية', 'Qty', 'num'), col('unit', 'وحدة القياس', 'Unit'), sum$('value', 'القيمة الإجمالية', 'Value'), col('level', 'الحالة', 'Status', 'status')];
export const warehouseDetail: PageFactory = (id) => {
  const w = pick(warehouses(), id), key = (w['name'] as L)[1];
  const stock = products().filter((p) => p['warehouseKey'] === key);
  return {
    title: w['name'] as L, crumbs: trail({ label: ['المخازن', 'Warehouses'], link: '/inventory/warehouses' }, { label: w['name'] as L }),
    actions: [{ label: ['تعديل', 'Edit'], icon: 'edit', kind: 'primary', link: `${whLink(w)}/edit` }, back('/inventory/warehouses')],
    stats: [stat('عدد المنتجات', 'Products', stock.length, 'box'), stat('قيمة المخزون', 'Stock value', n(sum(stock, 'value')), 'cash', 'info')],
    info: [{ title: ['بيانات المخزن', 'Details'], items: [{ label: ['الكود', 'Code'], value: String(w['code']), type: 'num' }, { label: ['الفرع', 'Branch'], value: w['branch'] as L }, { label: ['المسؤول', 'Manager'], value: String(w['manager']) }, { label: ['الهاتف', 'Phone'], value: String(w['phone']), type: 'num' }] }],
    sections: [{ title: ['أرصدة المخزن', 'Stock'], rows: stock, columns: stockColumns.filter((c) => c.key !== 'warehouse') }],
  };
};

export const moveList: PageFactory = () => ({
  title: ['حركات المخزون', 'Stock moves'], crumbs: trail(here('الحركات', 'Moves')), actions: [add('حركة جديدة', 'New move', '/inventory/stock-moves/add')], filters: [searchField(), typeFilter(), moveStatus(), fromField(), toField()],
  sections: [{ rows: moves(), columns: moveColumns, rowActions: [view(moveLink), setStatus('تأكيد', 'Confirm', 'check', 'draft_doc', 'confirmed'), setStatus('تنفيذ', 'Process', 'refresh', 'confirmed', 'done'), setStatus('إلغاء الحركة', 'Cancel move', 'ban', 'draft_doc', 'cancelled')] }],
});
export const moveDetail: PageFactory = (id) => {
  const m = pick(moves(), id);
  return {
    title: [`حركة ${m['number']}`, `Move ${m['number']}`], crumbs: trail({ label: ['الحركات', 'Moves'], link: '/inventory/stock-moves' }, here(String(m['number']), String(m['number']))),
    actions: [...(m['status'] === 'draft_doc' ? [{ label: ['تأكيد', 'Confirm'] as L, icon: 'check' as const, kind: 'primary' as const, confirm: ['تأكيد الحركة؟', 'Confirm?'] as L }] : []), ...(m['status'] === 'confirmed' ? [{ label: ['تنفيذ', 'Process'] as L, icon: 'refresh' as const, kind: 'primary' as const, confirm: ['تنفيذ الحركة؟', 'Process?'] as L }] : []), PRINT, back('/inventory/stock-moves')],
    info: [{ title: ['بيانات الحركة', 'Details'], items: [{ label: ['النوع', 'Type'], value: m['type'] as L }, { label: ['التاريخ', 'Date'], value: String(m['date']), type: 'num' }, { label: ['المصدر', 'Source'], value: m['source'] as L }, { label: ['الوجهة', 'Destination'], value: m['target'] as L }, { label: ['المرجع', 'Reference'], value: String(m['reference']), type: 'num' }, { label: ['الحالة', 'Status'], value: String(m['status']), type: 'status' }] }],
    sections: [{ title: ['الأصناف', 'Items'], rows: [m], columns: [col('product', 'المنتج', 'Product'), col('qty', 'الكمية', 'Qty', 'num'), col('unit', 'الوحدة', 'Unit')] }],
  };
};
const productOptions = choose(PRODUCTS, ['-- اختر المنتج --', '-- Product --']);
const unitOptions = choose([['رزمة', 'Ream'], ['قطعة', 'Piece'], ['لتر', 'Litre']]);
export const moveNew: DocFactory = () => ({
  title: ['حركة مخزون جديدة', 'New stock move'], crumbs: trail({ label: ['الحركات', 'Moves'], link: '/inventory/stock-moves' }, here('جديدة', 'New')), actions: [back('/inventory/stock-moves')],
  header: [sel('type', 'نوع الحركة', 'Move type', MOVE_TYPES.map(([value, ar, en]) => ({ value, label: [ar, en] as L })), { required: true }), req('date', 'تاريخ الحركة', 'Date', 'date', { value: '2026-12-25' }), sel('source', 'المخزن المصدر', 'Source', choose(WH)), sel('target', 'المخزن الوجهة', 'Destination', choose(WH)), fld('notes', 'ملاحظات إضافية', 'Notes', 'textarea')],
  linesTitle: ['الأصناف', 'Items'],
  columns: [{ key: 'product', label: ['المنتج', 'Product'], type: 'select', options: () => productOptions, wide: true }, { key: 'qty', label: ['الكمية', 'Qty'], type: 'number' }, { key: 'unit', label: ['الوحدة', 'Unit'], type: 'select', options: () => unitOptions }, { key: 'note', label: ['ملاحظة', 'Note'], type: 'text' }],
  lines: [],
  totals: (lines) => [stat('عدد الأصناف', 'Items', lines.length, 'box'), stat('إجمالي الكمية', 'Total quantity', lines.reduce((t, l) => t + (Number(l['qty']) || 0), 0), 'bars', 'info')],
  check: (lines, h) => lines.some((l) => !l['product'] || !(Number(l['qty']) > 0)) ? ['أكمل المنتج والكمية في كل سطر', 'Each line needs a product and quantity'] : h['type'] === 'transfer' && (!h['source'] || !h['target'] || h['source'] === h['target']) ? ['اختر مخزنين مختلفين للتحويل', 'Choose two different warehouses'] : null,
  submit: { label: ['حفظ الحركة', 'Save move'], link: '/inventory/stock-moves' },
});
export const stockLevels: PageFactory = () => ({
  title: ['أرصدة المخزون', 'Stock levels'], crumbs: trail(here('الأرصدة', 'Stock levels')), actions: [EXCEL, PRINT], filters: [searchField(), catFilter(), whFilter()],
  sections: [{ rows: products(), columns: stockColumns, rowActions: [view((r) => `${prodLink(r)}/stock`)] }],
});

const card = (ar: string, en: string, icon: 'cash' | 'trend' | 'alert' | 'calendar', link: string) => ({ title: [ar, en] as L, desc: ['تقرير المخازن', 'Inventory report'] as L, icon, links: [{ label: ['عرض التقرير', 'Open report'] as L, link }] });
export const reports = (): HubConfig => ({
  title: ['تقارير المخازن', 'Inventory reports'], desc: ['التقييم والحركة والنقص والصلاحية', 'Valuation, movement, shortage and expiry'], crumbs: trail(here('التقارير', 'Reports')), actions: [],
  cards: [card('تقييم المخزون', 'Stock valuation', 'cash', '/inventory/reports/stock-valuation'), card('حركة المخزون', 'Stock movement', 'trend', '/inventory/reports/stock-movement'), card('نقص المخزون', 'Low stock', 'alert', '/inventory/reports/low-stock'), card('انتهاء الصلاحية', 'Expiry', 'calendar', '/inventory/reports/expiry')],
});
const reportActions = [PRINT, EXCEL, back('/inventory/reports', ['العودة للتقارير', 'Back to reports'])];
export const valuation: PageFactory = () => ({
  title: ['تقييم المخزون', 'Stock valuation'], crumbs: trail(here('التقييم', 'Valuation')), actions: reportActions, filters: [catFilter(), whFilter(), fromField(), toField()],
  chart: { title: ['القيمة حسب التصنيف', 'Value by category'], series: CATS.map((c) => ({ label: c, a: sum(products().filter((p) => p['categoryKey'] === c[1]), 'value') })) },
  sections: [{ rows: products(), columns: [col('id', '#', '#', 'num'), col('code', 'كود المنتج', 'Code', 'num'), col('name', 'اسم المنتج', 'Product'), col('category', 'التصنيف', 'Category'), col('warehouse', 'المخزن', 'Warehouse'), col('qty', 'الكمية', 'Qty', 'num'), col('cost', 'سعر التكلفة', 'Cost', 'money'), sum$('value', 'القيمة الإجمالية', 'Value')] }],
});
export const movement: PageFactory = () => ({
  title: ['تقرير حركة المخزون', 'Stock movement'], crumbs: trail(here('الحركة', 'Movement')), actions: reportActions, filters: [searchField(['المنتج أو المرجع', 'Product or reference']), typeFilter(), moveStatus(), sel('branch', 'الفرع', 'Branch', choose(BRANCHES, ['كل الفروع', 'All branches'])), fromField(), toField()],
  sections: [{ rows: moves(), columns: [col('serial', '#', '#', 'num'), col('date', 'التاريخ', 'Date', 'date'), col('reference', 'المرجع', 'Reference', 'num'), col('product', 'المنتج', 'Product'), col('type', 'نوع الحركة', 'Type'), col('source', 'المخزن المصدر', 'Source'), col('target', 'المخزن الوجهة', 'Destination'), col('qty', 'الكمية', 'Qty', 'num'), col('status', 'الحالة', 'Status', 'status')] }],
});
export const lowStock: PageFactory = () => ({
  title: ['تقرير نقص المخزون', 'Low stock'], crumbs: trail(here('النقص', 'Low stock')), actions: reportActions, filters: [catFilter(), whFilter(), statusField(['مستوى الإنذار', 'Alert level'], [['low', 'منخفض', 'Low'], ['out', 'نفد', 'Out']], ['الكل', 'All'], 'level')],
  sections: [{ rows: products().filter((p) => p['level'] !== 'ok'), columns: [col('image', 'الصورة', 'Image'), col('code', 'كود المنتج', 'Code', 'num'), col('name', 'اسم المنتج', 'Product', undefined, prodLink), col('category', 'التصنيف', 'Category'), col('warehouse', 'المخزن', 'Warehouse'), col('qty', 'الكمية الحالية', 'On hand', 'num'), col('min', 'الحد الأدنى', 'Minimum', 'num'), col('progress', 'شريط التقدم', 'Coverage', 'progress'), col('level', 'الإنذار', 'Alert', 'status')], rowActions: [{ label: ['حركة إضافة', 'Receive'], icon: 'plus', link: () => '/inventory/stock-moves/add' }] }],
});
export const expiry: PageFactory = () => ({
  title: ['تقرير انتهاء الصلاحية', 'Expiry report'], crumbs: trail(here('الصلاحية', 'Expiry')), actions: reportActions, filters: [catFilter(), whFilter(), statusField(['الحالة', 'Status'], [['expired', 'منتهي', 'Expired'], ['near', 'قارب على الانتهاء', 'Soon'], ['ok', 'ساري', 'Valid']], ['الكل', 'All'], 'state'), sel('branch', 'الفرع', 'Branch', choose(BRANCHES, ['كل الفروع', 'All branches'])), fromField('expires'), toField('expires')],
  sections: [{ rows: [2, 4, 0].map((k, i) => ({ ...products()[k], made: `2025-0${i + 3}-10`, expires: ['2026-11-30', '2027-01-20', '2028-03-01'][i], days: [-25, 26, 432][i], state: ['expired', 'near', 'ok'][i] })), columns: [col('image', 'الصورة', 'Image'), col('code', 'كود المنتج', 'Code', 'num'), col('name', 'اسم المنتج', 'Product'), col('category', 'التصنيف', 'Category'), col('warehouse', 'المخزن', 'Warehouse'), col('made', 'تاريخ الإنتاج', 'Produced', 'date'), col('expires', 'تاريخ الانتهاء', 'Expires', 'date'), col('days', 'الأيام المتبقية', 'Days left', 'num'), col('qty', 'الكمية', 'Qty', 'num'), col('state', 'الحالة', 'Status', 'status')] }],
});
