/** Local sample data only. Nothing here comes from the real database. */
import { L } from '../../core/i18n';
import { Option, Row } from '../../features/accounting/models/page.models';

export const BRANCHES: L[] = [['المقر الرئيسي', 'Head office'], ['فرع العامرية', 'Amreya branch'], ['فرع المنشية', 'Mansheya branch'], ['فرع العجمي', 'Agami branch']];

export const all = (ar: string, en: string): Option => ({ value: '', label: [ar, en] });
export const opts = (...items: [string, string, string][]): Option[] => items.map(([value, ar, en]) => ({ value, label: [ar, en] }));
export const branchOptions = (first: Option = all('جميع الفروع', 'All branches')): Option[] => [first, ...BRANCHES.map((b) => ({ value: b[1], label: b }))];
export const branchOf = (i: number) => BRANCHES[i % BRANCHES.length];

export const ACCOUNT_TYPES = opts(['asset', 'أصول', 'Assets'], ['liability', 'خصوم', 'Liabilities'], ['equity', 'حقوق ملكية', 'Equity'], ['expense', 'مصروفات', 'Expenses'], ['revenue', 'إيرادات', 'Revenue']);
export const typeLabel = (t: string): L => ACCOUNT_TYPES.find((o) => o.value === t)!.label as L;

export interface Account { code: string; name: L; type: string; level: number; parent: string; balance: number; active: boolean; }
const acc = (code: string, ar: string, en: string, type: string, balance = 0, active = true): Account =>
  ({ code, name: [ar, en], type, level: code.length === 1 ? 1 : code.length === 2 ? 2 : 3, parent: code.length === 1 ? '' : code.slice(0, code.length === 2 ? 1 : 2), balance, active });

export const ACCOUNTS: Account[] = [
  acc('1', 'الأصول', 'Assets', 'asset', 18450000),
  acc('11', 'الأصول المتداولة', 'Current assets', 'asset', 6250000),
  acc('1101', 'الخزينة الرئيسية', 'Main cash', 'asset', 185000),
  acc('1102', 'البنك الأهلي - جاري', 'National Bank - current', 'asset', 4120000),
  acc('1103', 'إيرادات مستحقة', 'Accrued revenue', 'asset', 1945000),
  acc('12', 'الأصول الثابتة', 'Fixed assets', 'asset', 12200000),
  acc('1201', 'المباني', 'Buildings', 'asset', 10800000),
  acc('1202', 'الأثاث والتجهيزات', 'Furniture and fittings', 'asset', 1400000),
  acc('2', 'الخصوم', 'Liabilities', 'liability', 2150000),
  acc('21', 'الخصوم المتداولة', 'Current liabilities', 'liability', 1350000),
  acc('2101', 'الموردون', 'Suppliers', 'liability', 960000),
  acc('2102', 'ضرائب مستحقة', 'Taxes payable', 'liability', 390000),
  acc('22', 'الخصوم طويلة الأجل', 'Long-term liabilities', 'liability', 800000),
  acc('2201', 'مخصص مكافأة نهاية الخدمة', 'End-of-service provision', 'liability', 800000),
  acc('3', 'حقوق الملكية', 'Equity', 'equity', 14900000),
  acc('31', 'رأس المال والاحتياطيات', 'Capital and reserves', 'equity', 14900000),
  acc('3101', 'رأس المال', 'Capital', 'equity', 12500000),
  acc('3102', 'الأرباح المحتجزة', 'Retained earnings', 'equity', 2400000),
  acc('4', 'المصروفات', 'Expenses', 'expense', 3180000),
  acc('41', 'مصروفات التشغيل', 'Operating expenses', 'expense', 3180000),
  acc('4101', 'الأجور والمرتبات', 'Salaries and wages', 'expense', 2250000),
  acc('4102', 'الكهرباء والمياه', 'Utilities', 'expense', 410000),
  acc('4103', 'الصيانة', 'Maintenance', 'expense', 520000),
  acc('4104', 'مصروفات نثرية', 'Petty expenses', 'expense', 0, false),
  acc('5', 'الإيرادات', 'Revenue', 'revenue', 4580000),
  acc('51', 'إيرادات النشاط', 'Operating revenue', 'revenue', 4580000),
  acc('5101', 'اشتراكات الأعضاء', 'Membership fees', 'revenue', 3100000),
  acc('5102', 'رسوم الشهادات', 'Certificate fees', 'revenue', 1130000),
  acc('5103', 'إيرادات الإيجارات', 'Rental income', 'revenue', 350000),
];
export const accountById = (code: string) => ACCOUNTS.find((a) => a.code === code) ?? ACCOUNTS[2];
export const accountOptions = (first: Option, level?: number): Option[] =>
  [first, ...ACCOUNTS.filter((a) => !level || a.level === level).map((a) => ({ value: a.code, label: [`${a.code} - ${a.name[0]}`, `${a.code} - ${a.name[1]}`] as L }))];

const DESCRIPTIONS: L[] = [
  ['تحصيل اشتراكات أعضاء', 'Membership fees collected'], ['سداد فاتورة كهرباء', 'Electricity bill paid'], ['صرف مرتبات الشهر', 'Monthly payroll'],
  ['رسوم شهادات منشأ', 'Certificate of origin fees'], ['صيانة المصاعد', 'Lift maintenance'], ['إيجار قاعة المؤتمرات', 'Conference hall rental'],
  ['شراء أثاث مكتبي', 'Office furniture purchase'], ['سداد مستحقات مورد', 'Supplier settlement'],
];
export const SOURCES = opts(['manual', 'مانيوال', 'Manual'], ['payments', 'المدفوعات', 'Payments'], ['revenues', 'الإيرادات', 'Revenues'], ['invoices', 'الفواتير', 'Invoices'],
  ['auto', 'قيد تلقائي', 'Automatic'], ['matching', 'مطابقة', 'Reconciliation'], ['depreciation', 'اهلاكات', 'Depreciation'], ['closing', 'قيد إقفال', 'Closing'], ['deposits', 'موديول الودائع', 'Deposits']);

export const day = (i: number) => `2026-${String(12 - Math.floor(i / 8)).padStart(2, '0')}-${String(24 - (i % 8) * 2).padStart(2, '0')}`;

export function journalEntries(n = 27): Row[] {
  return Array.from({ length: n }, (_, i) => {
    const amount = 4500 + ((i * 7919) % 90) * 650;
    const source = SOURCES[i % 6];
    return {
      id: 1040 - i, serial: i + 1, number: `JV-2026-${1040 - i}`, date: day(i), description: DESCRIPTIONS[i % DESCRIPTIONS.length],
      source: source.label as L, sourceKey: source.value, kind: i % 11 === 10 ? (['افتتاحي', 'Opening'] as L) : (['عادي', 'Regular'] as L), kindKey: i % 11 === 10 ? 'opening' : 'regular',
      debit: amount, credit: amount, status: i % 4 === 1 ? 'draft' : i % 13 === 7 ? 'reversed' : 'posted', balance: 'balanced',
      branch: branchOf(i), branchKey: branchOf(i)[1], lines: 2 + (i % 3), fiscal: '2026',
    };
  });
}
export const entryLines = (amount: number): Row[] => [
  { id: 1, account: ['1102 - البنك الأهلي - جاري', '1102 - National Bank - current'], note: ['تحويل وارد', 'Incoming transfer'], debit: amount, credit: 0, branch: BRANCHES[0] },
  { id: 2, account: ['5101 - اشتراكات الأعضاء', '5101 - Membership fees'], note: ['اشتراكات 2026', '2026 fees'], debit: 0, credit: amount, branch: BRANCHES[0] },
];

export const budgets = (): Row[] => [
  { id: 3, name: ['موازنة التشغيل 2026', 'Operating budget 2026'], year: '2026', period: '2026-01-01 → 2026-12-31', accounts: 4, total: 4200000, status: 'active' },
  { id: 2, name: ['موازنة الصيانة 2026', 'Maintenance budget 2026'], year: '2026', period: '2026-01-01 → 2026-12-31', accounts: 2, total: 750000, status: 'active' },
  { id: 1, name: ['موازنة التشغيل 2025', 'Operating budget 2025'], year: '2025', period: '2025-01-01 → 2025-12-31', accounts: 4, total: 3800000, status: 'inactive' },
];
export const budgetLines = (): Row[] => [
  ['4101', 2500000, 2250000], ['4102', 500000, 410000], ['4103', 480000, 520000], ['4104', 120000, 0],
].map(([code, budget, actual], i) => {
  const a = accountById(String(code));
  return { id: i + 1, code: a.code, name: a.name, type: typeLabel(a.type), branch: branchOf(i), branchKey: branchOf(i)[1], budget: +budget, actual: +actual, remaining: +budget - +actual, percent: Math.round((+actual / +budget) * 100), notes: ['—', '—'] };
});

const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const MONTHS: L[] = MONTHS_AR.map((m, i) => [m, MONTHS_EN[i]]);

export const periods = (): Row[] => MONTHS.map((m, i) => ({
  id: i + 1, name: [`${m[0]} 2026`, `${m[1]} 2026`] as L, year: '2026', start: `2026-${String(i + 1).padStart(2, '0')}-01`,
  end: `2026-${String(i + 1).padStart(2, '0')}-${new Date(2026, i + 1, 0).getDate()}`,
  status: i < 6 ? 'locked' : i < 10 ? 'closed' : 'open', current: i === 11 ? 'current' : 'none', created: '2026-01-01',
}));

export const fiscalYears = (): Row[] => [
  { id: 3, name: ['السنة المالية 2026', 'Fiscal year 2026'], year: '2026', company: ['الغرفة التجارية المصرية بالاسكندرية', 'Alexandria Chamber of Commerce'], span: '2026-01-01 → 2026-12-31', status: 'open', current: 'current', periods: 12 },
  { id: 2, name: ['السنة المالية 2025', 'Fiscal year 2025'], year: '2025', company: ['الغرفة التجارية المصرية بالاسكندرية', 'Alexandria Chamber of Commerce'], span: '2025-01-01 → 2025-12-31', status: 'closed', current: 'none', periods: 12 },
  { id: 1, name: ['السنة المالية 2024', 'Fiscal year 2024'], year: '2024', company: ['الغرفة التجارية المصرية بالاسكندرية', 'Alexandria Chamber of Commerce'], span: '2024-01-01 → 2024-12-31', status: 'locked', current: 'none', periods: 12 },
];

export const SUPPLIERS: L[] = [['شركة النيل للتوريدات', 'Nile Supplies Co.'], ['مؤسسة الإسكندرية للصيانة', 'Alexandria Maintenance'], ['دار الفنار للطباعة', 'Fanar Printing']];
