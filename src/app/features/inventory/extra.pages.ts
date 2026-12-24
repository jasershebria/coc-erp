import { L } from '../../core/i18n';
import { PageFactory } from '../accounting/models/config';
import { pick } from '../../shared/mock-data/payables';
import { col, moduleTrail, stat, sum$, view } from '../../shared/kit';
import { PRINT, back, here } from '../accounting/pages/common';
import { categories, products } from './inventory.pages';

const trail = moduleTrail('المخزون', 'Inventory', '/inventory');
export const categoryDetail: PageFactory = (id) => {
  const c = pick(categories(), id), items = products().filter((p) => p['categoryKey'] === c['english']);
  return {
    title: c['name'] as L, crumbs: trail({ label: ['التصنيفات', 'Categories'], link: '/inventory/categories' }, { label: c['name'] as L }),
    actions: [{ label: ['تعديل', 'Edit'], icon: 'edit', kind: 'primary', link: `/inventory/categories/${c.id}/edit` }, back('/inventory/categories')],
    info: [{ title: ['بيانات التصنيف', 'Details'], items: [{ label: ['الكود', 'Code'], value: String(c['code']), type: 'num' }, { label: ['المستوى', 'Level'], value: String(c['level']), type: 'num' }, { label: ['الحالة', 'Status'], value: String(c['status']), type: 'status' }] }],
    sections: [{ title: ['المنتجات', 'Products'], rows: items, empty: ['لا توجد منتجات', 'No products'], columns: [col('code', 'الكود', 'Code', 'num'), col('name', 'المنتج', 'Product'), col('unit', 'الوحدة', 'Unit'), col('qty', 'الكمية', 'Qty', 'num')], rowActions: [view((r) => `/inventory/products/${r.id}`)] }],
  };
};
export const productLevels: PageFactory = (id) => {
  const p = pick(products(), id), qty = Number(p['qty']);
  const rows = [['مخزن المقر', 'Head office store', 0.6], ['مخزن العامرية', 'Amreya store', 0.3], ['مخزن المنشية', 'Mansheya store', 0.1]].map(([ar, en, share], i) => ({ id: i + 1, warehouse: [ar, en] as L, qty: Math.round(qty * (share as number)), unit: p['unit'], value: Math.round(Number(p['value']) * (share as number)), status: 'active' }));
  return {
    title: ['أرصدة المخازن', 'Stock by warehouse'], desc: p['name'] as L, crumbs: trail({ label: p['name'] as L, link: `/inventory/products/${p.id}` }, here('الأرصدة', 'Stock')), actions: [PRINT, back(`/inventory/products/${p.id}`, ['العودة للمنتج', 'Back to product'])],
    stats: [stat('الإجمالي', 'Total quantity', qty, 'box')],
    sections: [{ rows, empty: ['لا توجد أرصدة مخزون', 'No stock'], columns: [col('warehouse', 'المخزن', 'Warehouse'), col('qty', 'الكمية', 'Qty', 'num'), col('unit', 'الوحدة', 'Unit'), sum$('value', 'القيمة', 'Value'), col('status', 'الحالة', 'Status', 'status')] }],
  };
};
