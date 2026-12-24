/** Setup, guide, schedule list and approval screens for fixed assets. */
import { L } from '../../core/i18n';
import { PageFactory } from '../accounting/models/config';
import { Row } from '../accounting/models/page.models';
import { MONTHS, all } from '../../shared/mock-data/accounting';
import { pick } from '../../shared/mock-data/payables';
import { add, col, doIt, formPage, moduleTrail, req, sel, sum$, fld } from '../../shared/kit';
import { EXCEL, PRINT, back, here, searchField, yearField } from '../accounting/pages/common';
import { assets, retirements, schedule, transfers } from './assets.pages';

const trail = moduleTrail('الأصول الثابتة', 'Fixed assets', '/assets');
const CLASSES: [string, string, string, number][] = [['المباني', 'Buildings', '2.5%', 40], ['الأثاث والتجهيزات', 'Furniture', '10%', 10], ['أجهزة الكمبيوتر', 'Computers', '25%', 4], ['وسائل النقل', 'Vehicles', '20%', 5]];
const classRows = (): Row[] => CLASSES.map(([ar, en, rate, life], i) => ({ id: i + 1, category: [ar, en] as L, rate, life }));
const classColumns = [col('category', 'فئة الأصل', 'Category'), col('rate', 'النسبة السنوية', 'Annual rate', 'num'), col('life', 'العمر الإنتاجي', 'Useful life', 'num')];

export const setup: PageFactory = () => ({
  title: ['إعداد البيانات الأساسية للأصول', 'Set up asset master data'], crumbs: trail(here('الإعداد', 'Setup')), actions: [doIt('إنشاء البيانات الأساسية', 'Create master data', 'database'), back('/assets')],
  info: [{ title: ['البيانات الحالية', 'Current data'], items: [{ label: ['الفئات', 'Categories'], value: '4', type: 'num' }, { label: ['الأصول', 'Assets'], value: '9', type: 'num' }] }],
  sections: [{ title: ['البيانات التي سيتم إنشاؤها', 'Data to be created'], rows: classRows(), columns: classColumns }],
});
export const depreciationGuide: PageFactory = () => ({
  title: ['دليل نظام الإهلاك', 'Depreciation guide'], crumbs: trail(here('دليل الإهلاك', 'Guide')), actions: [PRINT, back('/assets/depreciation')],
  notices: [
    { kind: 'info', title: ['المبادئ الأساسية لنظام الإهلاك', 'Principles'], lines: [['بداية الإهلاك من تاريخ دخول الأصل الخدمة', 'Depreciation starts when the asset enters service'], ['نسبة الإهلاك تحددها فئة الأصل', 'The category sets the rate'], ['الحساب الشهري = القسط السنوي ÷ 12', 'Monthly = yearly amount ÷ 12'], ['الحد الأقصى: لا يتجاوز المجمع التكلفة', 'Accumulated never exceeds cost']] },
    { kind: 'ok', title: ['معادلة حساب الإهلاك', 'Formula'], lines: [['القسط السنوي = (التكلفة − القيمة التخريدية) × النسبة', 'Yearly = (cost − salvage) × rate'], ['السنة الأولى تحسب من تاريخ الشراء بعدد الأيام', 'The first year is pro-rated from the purchase date'], ['من السنة الثانية يحسب القسط كاملاً', 'Later years use the full amount']] },
    { kind: 'warn', title: ['مثال عملي', 'Worked example'], lines: [['أصل بتكلفة 100,000 ونسبة 20%: القسط السنوي 20,000 والشهري 1,667', 'Cost 100,000 at 20%: 20,000 a year, 1,667 a month']] },
  ],
  sections: [{ rows: classRows(), columns: classColumns }],
});
export const scheduleList: PageFactory = () => {
  const rows: Row[] = assets().slice(0, 4).flatMap((a) => schedule(a).map((s, m) => ({ ...s, id: Number(a.id) * 100 + m, number: a['number'], name: a['name'], year: '2026', monthKey: String(m + 1), assetKey: String(a.id), rate: a['rate'] })));
  return {
    title: ['جدولة الإهلاك', 'Depreciation schedule'], crumbs: trail(here('جدولة الإهلاك', 'Schedule')), actions: [add('حساب الإهلاك', 'Calculate', '/assets/depreciation/calculate'), EXCEL, PRINT],
    filterTitle: ['فلاتر البحث', 'Filters'],
    filters: [yearField('year', ['السنة', 'Year']), sel('month', 'الشهر', 'Month', [all('كل الشهور', 'All months'), ...MONTHS.map((m, i) => ({ value: String(i + 1), label: m }))], { match: { key: 'monthKey', op: 'eq' } }), sel('asset', 'الأصل', 'Asset', [all('كل الأصول', 'All assets'), ...assets().slice(0, 4).map((a) => ({ value: String(a.id), label: a['name'] as L }))], { match: { key: 'assetKey', op: 'eq' } })],
    sections: [{ rows, empty: ['لا توجد جدولة إهلاك', 'No schedule'], columns: [col('number', 'رقم الأصل', 'Number', 'num'), col('name', 'اسم الأصل', 'Asset'), col('month', 'الفترة', 'Period'), sum$('amount', 'مبلغ الإهلاك', 'Depreciation'), col('acc', 'مجمع الإهلاك', 'Accumulated', 'money'), col('book', 'القيمة الدفترية', 'Book value', 'money'), col('rate', 'نسبة الإهلاك', 'Rate', 'num'), col('status', 'الحالة', 'Status', 'status')] }],
  };
};

export const transferApprove: PageFactory = (id) => {
  const t = pick(transfers(), id);
  return {
    ...formPage({ title: ['اعتماد التحويل', 'Approve transfer'], desc: [String(t['number']), String(t['number'])], crumbs: trail({ label: ['التحويلات', 'Transfers'], link: '/assets/transfers' }, here('اعتماد', 'Approve')), back: `/assets/transfers/${t.id}`, submit: ['اعتماد التحويل', 'Approve'],
      blocks: [[['قائمة التحقق قبل الاعتماد', 'Checklist'], [req('checked', 'تمت مراجعة الأصل وحالته', 'Asset and condition checked', 'checkbox'), req('received', 'الفرع المستلم جاهز', 'Receiving branch is ready', 'checkbox'), fld('notes', 'ملاحظات الاعتماد (اختياري)', 'Approval notes (optional)', 'textarea')]]] }),
    notices: [{ kind: 'warn', title: ['تحذيرات مهمة', 'Warnings'], lines: [['بعد الاعتماد ينتقل الأصل إلى الفرع الجديد', 'Approval moves the asset to the new branch']] }],
    info: [{ title: ['ملخص التحويل', 'Summary'], items: [{ label: ['الأصل', 'Asset'], value: t['asset'] as L }, { label: ['من فرع', 'From'], value: t['from'] as L }, { label: ['إلى فرع', 'To'], value: t['to'] as L }, { label: ['سبب التحويل', 'Reason'], value: t['reason'] as L }, { label: ['تاريخ التحويل', 'Date'], value: String(t['date']), type: 'num' }] }],
  };
};
export const retirementApprove: PageFactory = (id) => {
  const r = pick(retirements(), id), a = pick(assets(), String(r['assetId']));
  return {
    ...formPage({ title: ['اعتماد استبعاد الأصل', 'Approve retirement'], desc: [String(r['number']), String(r['number'])], crumbs: trail({ label: ['الاستبعاد', 'Retirements'], link: '/assets/retirements' }, here('اعتماد', 'Approve')), back: `/assets/retirements/${r.id}`, submit: ['اعتماد الاستبعاد', 'Approve'],
      blocks: [[['الاعتماد', 'Approval'], [fld('notes', 'ملاحظات الاعتماد (اختياري)', 'Approval notes (optional)', 'textarea')]]] }),
    info: [
      { title: ['معلومات الأصل', 'Asset'], items: [{ label: ['اسم الأصل', 'Name'], value: a['name'] as L }, { label: ['رقم الأصل', 'Number'], value: String(a['number']), type: 'num' }, { label: ['القيمة الدفترية', 'Book value'], value: String(a['book']), type: 'num' }] },
      { title: ['تفاصيل الاستبعاد', 'Retirement'], items: [{ label: ['النوع', 'Type'], value: r['type'] as L }, { label: ['تاريخ الاستبعاد', 'Date'], value: String(r['date']), type: 'num' }] },
    ],
  };
};
