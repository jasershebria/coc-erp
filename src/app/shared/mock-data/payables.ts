/** Local sample data only for payments and revenues. */
import { L } from '../../core/i18n';
import { Option, Row } from '../../features/accounting/models/page.models';
import { BRANCHES, SUPPLIERS, branchOf, day } from './accounting';

export const n = (v: number) => v.toLocaleString('en-US');
export const sum = (rows: Row[], key: string) => rows.reduce((t, r) => t + Number(r[key] ?? 0), 0);
export const count = (rows: Row[], key: string, value: string) => rows.filter((r) => r[key] === value).length;
export const pick = (rows: Row[], id?: string) => rows.find((r) => String(r.id) === id) ?? rows[0];
export const supplierOptions: Option[] = SUPPLIERS.map((s) => ({ value: s[1], label: s }));

export const DEPARTMENTS: L[] = [['الغرفة', 'Chamber'], ['سوق الحضرة', 'Hadra market'], ['سوق العامرية', 'Ameria market']];
export const METHODS: L[] = [['شيك', 'Check'], ['تحويل بنكي', 'Bank transfer']];
export const USERS = ['admin', 'm.hassan', 's.ali'];
export const CATEGORIES: L[] = [['خدمات وصيانة', 'Services and maintenance'], ['توريدات مكتبية', 'Office supplies'], ['مرافق', 'Utilities'], ['أصول ثابتة', 'Fixed assets']];

const INVOICE_STATUS = ['approved', 'paid', 'pending_review', 'partially_paid', 'payment_ready', 'draft_doc', 'approved', 'hold'];
export const invoices = (count = 24): Row[] => Array.from({ length: count }, (_, i) => {
  const total = 3800 + ((i * 6131) % 80) * 900;
  const status = INVOICE_STATUS[i % INVOICE_STATUS.length];
  const paid = status === 'paid' ? total : status === 'partially_paid' ? Math.round(total * 0.4) : 0;
  const s = SUPPLIERS[i % SUPPLIERS.length];
  return {
    id: 560 - i, number: `INV-2026-${560 - i}`, supplier: s, supplierKey: s[1], date: day(i), due: day(Math.max(0, i - 6)),
    department: DEPARTMENTS[i % 3], departmentKey: DEPARTMENTS[i % 3][1], status, payState: paid >= total ? 'paid' : paid ? 'partially_paid' : 'unpaid',
    total, paid, remaining: total - paid, user: USERS[i % 3], source: i % 5 === 4 ? (['بورتال ETA', 'ETA portal'] as L) : (['يدوي', 'Manual'] as L), sourceKey: i % 5 === 4 ? 'eta' : 'manual',
  };
});

const PAY_STATUS = ['processed', 'processed', 'scheduled', 'processed', 'bounced', 'processed', 'cancelled'];
export const payments = (size = 22): Row[] => Array.from({ length: size }, (_, i) => {
  const inv = invoices()[i % 24];
  const check = i % 3 !== 2;
  return {
    id: 310 - i, serial: i + 1, number: `PAY-2026-${310 - i}`, invoice: String(inv['number']), invoiceId: inv.id, supplier: inv['supplier'], supplierKey: inv['supplierKey'],
    date: day(i), amount: Number(inv['total']), method: METHODS[check ? 0 : 1], methodKey: check ? 'check' : 'transfer', ref: check ? String(10450 - i) : `TRF-${8800 - i}`,
    check: check ? String(10450 - i) : '—', transfer: check ? '—' : `TRF-${8800 - i}`, bank: i % 2 ? (['البنك الأهلي المصري', 'National Bank of Egypt'] as L) : (['بنك مصر', 'Banque Misr'] as L),
    bankKey: i % 2 ? 'nbe' : 'misr', status: PAY_STATUS[i % PAY_STATUS.length], clearing: i % 3 === 0 ? 'uncleared' : 'cleared', user: USERS[i % 3], branch: branchOf(i), branchKey: branchOf(i)[1],
  };
});

export const suppliers = (): Row[] => SUPPLIERS.map((name, i) => ({
  id: i + 1, serial: i + 1, code: `SUP-${String(i + 1).padStart(4, '0')}`, name, type: (i % 3 === 1 ? ['مورد خارجي - فرد', 'Individual'] : i % 3 === 2 ? ['جهة حكومية', 'Government'] : ['شركة خاصة', 'Private company']) as L,
  typeKey: ['company', 'individual', 'government'][i % 3], phone: `03 48${i}7 21${i}0`, email: `accounts@supplier${i + 1}.example`, status: i === 4 ? 'inactive' : 'active', created: day(i * 3), balance: 24000 * (i + 1),
}));

export const banks = (): Row[] => ([
  ['NBE', 'البنك الأهلي المصري', 'National Bank of Egypt', 'NBEGEGCX', '1102'], ['BM', 'بنك مصر', 'Banque Misr', 'BMISEGCX', '1102'],
  ['CIB', 'البنك التجاري الدولي', 'CIB', 'CIBEEGCX', '1102'], ['AAIB', 'البنك العربي الأفريقي', 'AAIB', 'ARAIEGCX', '1101'],
] as const).map(([code, ar, en, swift, account], i) => ({ id: i + 1, serial: i + 1, code, name: [ar, en] as L, english: en, address: (i % 2 ? ['الإسكندرية - المنشية', 'Mansheya, Alexandria'] : ['الإسكندرية - محطة الرمل', 'Raml station, Alexandria']) as L, phone: `19${600 + i}`, swift, account, status: i === 3 ? 'inactive' : 'active' }));

export const checkbooks = (): Row[] => Array.from({ length: 6 }, (_, i) => {
  const first = 10001 + i * 100, used = [72, 48, 15, 100, 33, 5][i];
  const bank = banks()[i % 3];
  return {
    id: i + 1, number: `CB-${200 + i}`, bank: bank['name'], bankId: bank.id, branch: branchOf(i), branchKey: branchOf(i)[1], first: String(first), last: String(first + 99),
    current: String(first + Math.min(used, 99)), left: 100 - used, progress: used, status: used === 100 ? 'closed' : 'active',
  };
});

export const taxes = (): Row[] => ([
  ['VAT14', 'ضريبة القيمة المضافة', 'Value added tax', 14, '2102'], ['WHT1', 'خصم أرباح تجارية 1%', 'Withholding 1%', 1, '2102'],
  ['WHT3', 'خصم خدمات 3%', 'Services withholding 3%', 3, '2102'], ['STAMP', 'ضريبة الدمغة', 'Stamp duty', 0.6, '2102'],
] as const).map(([code, ar, en, rate, account], i) => ({ id: i + 1, serial: i + 1, code, name: [ar, en] as L, rate: `${rate}%`, value: rate, account, branch: BRANCHES[0], created: '2026-01-05', status: i === 3 ? 'inactive' : 'active' }));

export const categories = (): Row[] => CATEGORIES.map((name, i) => ({
  id: i + 1, name, description: [`فواتير ${name[0]}`, `${name[1]} invoices`] as L, invoices: [42, 27, 18, 6][i], status: i === 3 ? 'inactive' : 'active',
}));

export const advances = (): Row[] => Array.from({ length: 9 }, (_, i) => {
  const total = 20000 + i * 7500, used = Math.round(total * [0.25, 0.6, 1, 0, 0.85, 0.4, 1, 0.1, 0.55][i]);
  const s = SUPPLIERS[i % SUPPLIERS.length];
  return {
    id: 90 - i, number: `ADV-2026-${90 - i}`, supplier: s, supplierKey: s[1], date: day(i * 2), total, paid: total, used, remaining: total - used,
    progress: Math.round((used / total) * 100), status: used === total ? 'closed' : used ? 'open' : 'pending', branch: branchOf(i), branchKey: branchOf(i)[1],
  };
});

export const EXPENSE_TYPES: L[] = [['انتقالات', 'Transport'], ['ضيافة', 'Hospitality'], ['أدوات مكتبية', 'Stationery'], ['صيانة طارئة', 'Urgent repairs']];
export const advanceExpenses = (): Row[] => Array.from({ length: 14 }, (_, i) => {
  const a = advances()[i % 6];
  return {
    id: 700 - i, advance: String(a['number']), advanceId: a.id, type: EXPENSE_TYPES[i % 4], typeKey: EXPENSE_TYPES[i % 4][1], amount: 350 + ((i * 911) % 40) * 75, date: day(i),
    receipt: `RC-${4100 + i}`, description: [`مصروف ${EXPENSE_TYPES[i % 4][0]}`, `${EXPENSE_TYPES[i % 4][1]} expense`] as L, status: ['confirmed', 'journal_created', 'posted'][i % 3], user: USERS[i % 3],
  };
});

export const offsets = (): Row[] => Array.from({ length: 8 }, (_, i) => {
  const a = advances()[i];
  const amount = 4000 + i * 1350;
  return {
    id: 40 - i, number: `OFF-2026-${40 - i}`, supplier: a['supplier'], supplierKey: a['supplierKey'], advance: String(a['number']), advanceId: a.id, date: day(i * 2),
    total: amount, used: amount, returned: i % 3 === 0 ? 500 : 0, fund: branchOf(i), fundKey: branchOf(i)[1], status: i % 3 === 1 ? 'draft_doc' : 'approved', journal: i % 3 === 1 ? 'missing' : i % 3 === 2 ? 'created' : 'posted', user: USERS[i % 3],
  };
});

const REVENUE_DESCRIPTIONS: L[] = [['حافظة اشتراكات الأعضاء', 'Membership portfolio'], ['رسوم شهادات المنشأ', 'Certificate of origin fees'], ['إيرادات إيجار قاعة', 'Hall rental revenue'], ['رسوم تصديقات', 'Attestation fees']];
export const revenueEntries = (size = 20): Row[] => Array.from({ length: size }, (_, i) => {
  const amount = 12000 + ((i * 4391) % 70) * 1100;
  return {
    id: 480 - i, number: `REV-2026-${480 - i}`, date: day(i), description: REVENUE_DESCRIPTIONS[i % 4], ref: `HF-${9100 - i}`, branch: branchOf(i), branchKey: branchOf(i)[1],
    debit: amount, credit: amount, status: ['transferred', 'approved', 'draft_doc', 'transferred', 'transferred'][i % 5], user: USERS[i % 3],
  };
});
