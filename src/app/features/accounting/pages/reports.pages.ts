import { L } from '../../../core/i18n';
import { Column, Field, Row } from '../models/page.models';
import { PageFactory, TableSection } from '../models/config';
import { ACCOUNTS, ACCOUNT_TYPES, BRANCHES, MONTHS, SUPPLIERS, accountById, accountOptions, all, branchOf, day, opts, typeLabel } from '../../../shared/mock-data/accounting';
import { C_REPORTS, EXCEL, PDF, PRINT, REFRESH, back, branchField, crumbs, fromField, here, searchField, statusField, subBranchField, toField, yearField } from './common';

const n = (v: number) => v.toLocaleString('en-US');
const sum = (rows: Row[], k: string) => rows.reduce((t, r) => t + Number(r[k] ?? 0), 0);
const leaf = ACCOUNTS.filter((a) => a.level === 3);
const period = (): Field[] => [fromField('none'), toField('none')];
const typeFilter = statusField(['نوع الحساب', 'Account type'], ACCOUNT_TYPES.map((o) => [o.value, ...(o.label as L)] as [string, string, string]), ['جميع الأنواع', 'All types'], 'typeKey');
const accountFilter = (label: L = ['الحساب', 'Account']): Field => ({ key: 'account', label, type: 'select', options: accountOptions(all('جميع الحسابات', 'All accounts'), 3), match: { key: 'code', op: 'eq' } });
const statementLink = (r: Row) => `/accounting/accounts/${r['code']}/statement`;
const codeName: Column[] = [{ key: 'code', label: ['كود الحساب', 'Code'], type: 'num' }, { key: 'name', label: ['اسم الحساب', 'Account'], link: statementLink }];
const amountRow = (code: string, amount = accountById(code).balance): Row => ({ id: code, code, name: accountById(code).name, amount });
const amountSection = (title: L, codes: string[], empty?: L): TableSection => ({
  title, empty, columns: [...codeName, { key: 'amount', label: ['المبلغ (جنيه)', 'Amount (EGP)'], type: 'money', total: true }], rows: codes.map((c) => amountRow(c)),
});
const reportCrumbs = (ar: string, en: string) => crumbs(C_REPORTS, here(ar, en));
const REVENUE = ['5101', '5102', '5103'], EXPENSE = ['4101', '4102', '4103'];
const total = (codes: string[]) => codes.reduce((t, c) => t + accountById(c).balance, 0);

export const trialBalance: PageFactory = () => {
  const rows: Row[] = leaf.map((a, i) => {
    const debit = ['asset', 'expense'].includes(a.type);
    const movement = Math.round(a.balance * 0.18);
    return { id: a.code, code: a.code, name: a.name, type: typeLabel(a.type), typeKey: a.type, branch: branchOf(i), branchKey: branchOf(i)[1], opening: a.balance - movement, movement, closing: a.balance, side: debit ? 'd' : 'c' };
  });
  return {
    title: ['ميزان المراجعة المفصل', 'Detailed trial balance'], crumbs: reportCrumbs('ميزان المراجعة المفصل', 'Detailed trial balance'),
    actions: [EXCEL, PRINT, { label: ['تقرير مجمع', 'Summary report'], icon: 'bars', link: '/accounting/reports/summary-level1' }, back('/accounting/reports', ['العودة للتقارير', 'Back to reports'])],
    filters: [...period(), typeFilter, branchField(['الفرع الرئيسي', 'Main branch']), subBranchField],
    stats: [
      { label: ['ملخص الأرصدة الافتتاحية', 'Opening balances'], value: n(sum(rows, 'opening')), icon: 'wallet' },
      { label: ['ملخص الفترة المحددة', 'Period movement'], value: n(sum(rows, 'movement')), icon: 'swap', tone: 'info' },
    ],
    sections: [{ title: ['الحسابات', 'Accounts'], columns: [
      { key: 'code', label: ['كود الحساب', 'Code'], type: 'num', link: statementLink }, { key: 'name', label: ['اسم الحساب', 'Account'], link: statementLink },
      { key: 'type', label: ['نوع الحساب', 'Type'] }, { key: 'branch', label: ['الفرع', 'Branch'] }, { key: 'opening', label: ['الرصيد الافتتاحي', 'Opening'], type: 'money', total: true },
      { key: 'movement', label: ['القيود في الفترة', 'Movement'], type: 'money', total: true }, { key: 'closing', label: ['الرصيد النهائي', 'Closing'], type: 'money', total: true },
    ], rows, rowActions: [{ label: ['كشف الحساب', 'Statement'], icon: 'file', link: statementLink }] }],
  };
};

export const trialSimple: PageFactory = () => {
  const rows: Row[] = leaf.map((a, i) => {
    const d = ['asset', 'expense'].includes(a.type);
    return { id: a.code, code: a.code, name: a.name, type: typeLabel(a.type), branch: branchOf(i), branchKey: branchOf(i)[1], debit: d ? a.balance : 0, credit: d ? 0 : a.balance, balance: d ? a.balance : -a.balance };
  });
  const debit = sum(rows, 'debit'), credit = sum(rows, 'credit');
  return {
    title: ['ميزان المراجعة البسيط', 'Simple trial balance'], desc: ['تقرير مبسط يعرض الحسابات مع المدين والدائن والرصيد', 'Accounts with debit, credit and balance'],
    crumbs: reportCrumbs('ميزان المراجعة البسيط', 'Simple trial balance'), actions: [EXCEL, PRINT],
    stats: [
      { label: ['إجمالي المدين', 'Total debit'], value: n(debit), icon: 'trend' }, { label: ['إجمالي الدائن', 'Total credit'], value: n(credit), icon: 'down', tone: 'info' },
      { label: ['الفرق', 'Difference'], value: n(debit - credit), icon: 'swap', tone: 'warn' }, { label: ['عدد الحسابات', 'Accounts'], value: rows.length, icon: 'list', tone: 'violet' },
    ],
    applyLabel: ['تصفية', 'Filter'], filters: [accountFilter(), branchField(), ...period()],
    sections: [{ columns: [
      { key: 'code', label: ['رقم الحساب', 'Code'], type: 'num' }, { key: 'name', label: ['اسم الحساب', 'Account'], link: statementLink }, { key: 'type', label: ['نوع الحساب', 'Type'] }, { key: 'branch', label: ['الفرع', 'Branch'] },
      { key: 'debit', label: ['مدين', 'Debit'], type: 'money', total: true }, { key: 'credit', label: ['دائن', 'Credit'], type: 'money', total: true }, { key: 'balance', label: ['الرصيد', 'Balance'], type: 'money', total: true },
    ], rows, empty: ['لا توجد بيانات لعرضها', 'No data to show'] }],
  };
};

const creditRows = (): Row[] => ['4101', '4102', '4103', '4104'].map((code, i) => {
  const budget = [2500000, 500000, 480000, 120000][i], actual = accountById(code).balance;
  return { id: code, code, name: accountById(code).name, branch: branchOf(i), branchKey: branchOf(i)[1], budget, actual, remaining: budget - actual, percent: Math.round((actual / budget) * 100), entries: 3 + i * 2 };
});
const creditColumns: Column[] = [
  { key: 'budget', label: ['مبلغ الموازنة', 'Budget'], type: 'money', total: true }, { key: 'actual', label: ['المصروف الفعلي', 'Actual'], type: 'money', total: true },
  { key: 'remaining', label: ['المبلغ المتبقي', 'Remaining'], type: 'money', total: true }, { key: 'percent', label: ['نسبة الإنجاز', 'Progress'], type: 'progress' },
];

export const credits: PageFactory = () => {
  const rows = creditRows();
  return {
    title: ['تقرير الاعتمادات', 'Appropriations report'], desc: ['عرض وتحليل اعتمادات الحسابات والموازنات المخصصة', 'Account appropriations and allocated budgets'],
    crumbs: reportCrumbs('تقرير الاعتمادات', 'Appropriations'), actions: [EXCEL, PRINT],
    stats: [
      { label: ['عدد الاعتمادات', 'Appropriations'], value: rows.length, icon: 'list' }, { label: ['إجمالي الموازنة (ج.م)', 'Total budget (EGP)'], value: n(sum(rows, 'budget')), icon: 'wallet', tone: 'info' },
      { label: ['إجمالي المصروف (ج.م)', 'Total spent (EGP)'], value: n(sum(rows, 'actual')), icon: 'cash', tone: 'warn' }, { label: ['إجمالي المتبقي (ج.م)', 'Remaining (EGP)'], value: n(sum(rows, 'remaining')), icon: 'coins', tone: 'violet' },
    ],
    applyLabel: ['تصفية', 'Filter'], filters: [...period(), accountFilter(), branchField()],
    sections: [{ empty: ['لا توجد اعتمادات', 'No appropriations'], columns: [
      { key: 'name', label: ['اسم الحساب', 'Account'], link: (r) => `/accounting/reports/credits/${r.id}` }, { key: 'branch', label: ['الفرع', 'Branch'] }, ...creditColumns, { key: 'entries', label: ['عدد القيود', 'Entries'], type: 'num' },
    ], rows, rowActions: [{ label: ['التفاصيل', 'Details'], icon: 'eye', link: (r) => `/accounting/reports/credits/${r.id}` }] }],
  };
};

export const creditDetail: PageFactory = (id) => {
  const a = accountById(id ?? '4101');
  const rows = creditRows().filter((r) => r['code'] === a.code);
  const entries: Row[] = Array.from({ length: 6 }, (_, i) => ({ id: i + 1, date: day(i * 3), reference: `JV-2026-${1030 - i}`, description: ['صرف من الاعتماد', 'Spend against appropriation'] as L, debit: 9000 + i * 1200, credit: 0, amount: 9000 + i * 1200, entryId: 1030 - i }));
  return {
    title: [`تفاصيل اعتماد: ${a.name[0]}`, `Appropriation: ${a.name[1]}`], crumbs: crumbs(C_REPORTS, { label: ['تقرير الاعتمادات', 'Appropriations'], link: '/accounting/reports/credits' }, here('التفاصيل', 'Details')),
    actions: [PRINT, back('/accounting/reports/credits', ['العودة لتقرير الاعتمادات', 'Back to appropriations'])],
    sections: [
      { title: ['ملخص حسب الفرع', 'By branch'], columns: [{ key: 'branch', label: ['الفرع', 'Branch'] }, ...creditColumns, { key: 'entries', label: ['عدد القيود', 'Entries'], type: 'num' }], rows },
      { title: ['تفاصيل القيود المحاسبية', 'Journal entries'], columns: [
        { key: 'date', label: ['التاريخ', 'Date'], type: 'date' }, { key: 'reference', label: ['رقم المرجع', 'Reference'], type: 'num' }, { key: 'description', label: ['الوصف', 'Description'] },
        { key: 'debit', label: ['مدين', 'Debit'], type: 'money', total: true }, { key: 'credit', label: ['دائن', 'Credit'], type: 'money', total: true }, { key: 'amount', label: ['المبلغ', 'Amount'], type: 'money', total: true },
      ], rows: entries, rowActions: [{ label: ['عرض', 'View'], icon: 'eye', link: (r) => `/accounting/journal/${r['entryId']}` }] },
    ],
  };
};

export const summaryL1: PageFactory = () => {
  const groups = ACCOUNTS.filter((a) => a.level === 1);
  const rows = (code: string): Row[] => leaf.filter((a) => a.code.startsWith(code)).slice(0, 10).map((a) => {
    const d = ['asset', 'expense'].includes(a.type);
    return { id: a.code, code: a.code, name: a.name, debit: d ? a.balance : 0, credit: d ? 0 : a.balance, balance: d ? a.balance : -a.balance };
  });
  const every = groups.flatMap((g) => rows(g.code));
  return {
    title: ['التقرير المجمع - المستوى الأول', 'Level-1 summary'], desc: ['تجميع الحسابات حسب المستوى الأول مع الإجماليات والأرصدة', 'Accounts grouped by level 1 with totals and balances'],
    crumbs: reportCrumbs('تقرير مستوى أول', 'Level-1 summary'), actions: [EXCEL, PRINT, { label: ['ميزان المراجعة', 'Trial balance'], link: '/accounting/reports/trial-balance' }],
    stats: [
      { label: ['مجموعات المستوى الأول', 'Level-1 groups'], value: groups.length, icon: 'layers' }, { label: ['إجمالي المدين (ج.م)', 'Total debit (EGP)'], value: n(sum(every, 'debit')), icon: 'trend', tone: 'info' },
      { label: ['إجمالي الدائن (ج.م)', 'Total credit (EGP)'], value: n(sum(every, 'credit')), icon: 'down', tone: 'warn' }, { label: ['الرصيد الإجمالي (ج.م)', 'Net balance (EGP)'], value: n(sum(every, 'balance')), icon: 'wallet', tone: 'violet' },
    ],
    applyLabel: ['تصفية', 'Filter'], filters: [...period(), branchField()],
    sections: groups.map((g) => ({ title: [`${g.code} ${g.name[0]}`, `${g.code} ${g.name[1]}`] as L, columns: [...codeName,
      { key: 'debit', label: ['مدين', 'Debit'], type: 'money' as const, total: true }, { key: 'credit', label: ['دائن', 'Credit'], type: 'money' as const, total: true }, { key: 'balance', label: ['الرصيد', 'Balance'], type: 'money' as const, total: true },
    ], rows: rows(g.code) })),
  };
};

export const hierarchical: PageFactory = () => {
  const rows: Row[] = ACCOUNTS.map((a) => ({ id: a.code, code: a.code, name: a.name, depth: a.level - 1, type: typeLabel(a.type), typeKey: a.type, balance: a.balance }));
  return {
    title: ['تقرير تفصيلي هرمي للحسابات', 'Hierarchical account report'], crumbs: reportCrumbs('تقرير تفصيلي هرمي', 'Hierarchical report'),
    actions: [{ ...EXCEL, label: ['تحميل Excel', 'Download Excel'] }, PRINT],
    notices: [{ kind: 'info', title: ['معلومات التقرير', 'About this report'], lines: [['يعرض الحسابات بترتيبها الهرمي مع أرصدتها.', 'Accounts in tree order with their balances.']] }],
    applyLabel: ['عرض التقرير', 'Show report'],
    filters: [...period(), typeFilter, branchField(['الفرع الرئيسي', 'Main branch']), { key: 'entries', label: ['حالة القيود', 'Entries'], type: 'select', options: opts(['posted', 'المرحلة فقط', 'Posted only'], ['all', 'جميع القيود', 'All entries']) }],
    sections: [{ columns: [{ key: 'code', label: ['كود الحساب', 'Code'], type: 'num' }, { key: 'name', label: ['اسم الحساب', 'Account'], indentKey: 'depth', link: statementLink }, { key: 'type', label: ['نوع الحساب', 'Type'] }, { key: 'balance', label: ['الرصيد', 'Balance'], type: 'money' }], rows }],
  };
};

export const profitLoss: PageFactory = () => {
  const rev = total(REVENUE), exp = total(EXPENSE);
  return {
    title: ['تقرير الأرباح والخسائر', 'Profit and loss'], desc: 'Profit & Loss Statement Report', crumbs: reportCrumbs('الأرباح والخسائر', 'Profit and loss'), actions: [EXCEL, PDF],
    applyLabel: ['تصفية', 'Filter'], filters: [yearField(), branchField(), ...period()],
    stats: [
      { label: ['إجمالي الإيرادات', 'Total revenue'], value: n(rev), icon: 'trend' }, { label: ['إجمالي المصروفات', 'Total expenses'], value: n(exp), icon: 'down', tone: 'warn' },
      { label: ['صافي الربح', 'Net profit'], value: n(rev - exp), icon: 'wallet', tone: 'info' },
    ],
    sections: [amountSection(['الإيرادات', 'Revenue'], REVENUE, ['لا توجد إيرادات في هذه الفترة', 'No revenue in this period']), amountSection(['المصروفات', 'Expenses'], EXPENSE, ['لا توجد مصروفات في هذه الفترة', 'No expenses in this period'])],
  };
};

export const cashFlow: PageFactory = () => {
  const activity = (title: L, items: [L, number][], empty: L): TableSection => ({
    title, empty, columns: [{ key: 'item', label: ['البند', 'Item'] }, { key: 'flow', label: ['الاتجاه', 'Direction'] }, { key: 'amount', label: ['المبلغ', 'Amount'], type: 'money', total: true }],
    rows: items.map(([item, amount], i) => ({ id: i, item, amount, flow: amount >= 0 ? (['تدفق داخل', 'Inflow'] as L) : (['تدفق خارج', 'Outflow'] as L) })),
  });
  return {
    title: ['التدفقات النقدية', 'Cash flow'], desc: ['جميع الفروع', 'All branches'], crumbs: reportCrumbs('التدفقات النقدية', 'Cash flow'), actions: [PRINT, EXCEL, REFRESH],
    filters: [branchField(['الفرع الرئيسي', 'Main branch']), subBranchField, ...period()],
    stats: [
      { label: ['الأنشطة التشغيلية', 'Operating'], value: '1,400,000', icon: 'refresh' }, { label: ['الأنشطة الاستثمارية', 'Investing'], value: '-620,000', icon: 'building', tone: 'warn' },
      { label: ['الأنشطة التمويلية', 'Financing'], value: '150,000', icon: 'bank', tone: 'info' }, { label: ['صافي التدفق النقدي', 'Net cash flow'], value: '930,000', icon: 'cash', tone: 'violet', hint: ['تدفق نقدي إيجابي', 'Positive cash flow'] },
    ],
    chart: { title: ['توزيع التدفقات النقدية', 'Cash flow distribution'], series: [{ label: ['التشغيلية', 'Operating'], a: 1400000 }, { label: ['الاستثمارية', 'Investing'], a: 620000 }, { label: ['التمويلية', 'Financing'], a: 150000 }] },
    sections: [
      activity(['الأنشطة التشغيلية', 'Operating activities'], [[['تحصيلات الإيرادات', 'Revenue receipts'], 4580000], [['مدفوعات التشغيل', 'Operating payments'], -3180000]], ['لا توجد أنشطة تشغيلية في هذه الفترة', 'No operating activity']),
      activity(['الأنشطة الاستثمارية', 'Investing activities'], [[['شراء أصول ثابتة', 'Purchase of fixed assets'], -620000]], ['لا توجد أنشطة استثمارية في هذه الفترة', 'No investing activity']),
      activity(['الأنشطة التمويلية', 'Financing activities'], [[['عوائد ودائع', 'Deposit returns'], 150000]], ['لا توجد أنشطة تمويلية في هذه الفترة', 'No financing activity']),
    ],
  };
};

export const periodComparison: PageFactory = () => {
  const rev = total(REVENUE), exp = total(EXPENSE);
  const line = (id: number, item: L, current: number, previous: number): Row => ({ id, item, current, previous, change: current - previous, percent: `${(((current - previous) / previous) * 100).toFixed(1)}%` });
  const rows = [line(1, ['الإيرادات', 'Revenue'], rev, 4100000), line(2, ['المصروفات', 'Expenses'], exp, 3010000), line(3, ['صافي الربح', 'Net profit'], rev - exp, 1090000)];
  return {
    title: ['مقارنة الفترات', 'Period comparison'], desc: ['مقارنة الأداء المالي بين فترات مختلفة', 'Compare performance across periods'], crumbs: reportCrumbs('مقارنة الفترات', 'Period comparison'), actions: [PRINT, EXCEL, REFRESH],
    filters: [branchField(), fromField('none', ['الفترة الحالية - من', 'Current period from']), toField('none', ['الفترة الحالية - إلى', 'Current period to']),
      { key: 'pfrom', label: ['الفترة السابقة - من', 'Previous period from'], type: 'date' }, { key: 'pto', label: ['الفترة السابقة - إلى', 'Previous period to'], type: 'date' }],
    stats: [
      { label: ['الإيرادات', 'Revenue'], value: n(rev), icon: 'trend' }, { label: ['المصروفات', 'Expenses'], value: n(exp), icon: 'down', tone: 'warn' },
      { label: ['صافي الربح', 'Net profit'], value: n(rev - exp), icon: 'wallet', tone: 'info' }, { label: ['هامش الربح', 'Profit margin'], value: `${(((rev - exp) / rev) * 100).toFixed(1)}%`, icon: 'percent', tone: 'violet' },
    ],
    chart: { title: ['الرسم البياني المقارن', 'Comparison chart'], legend: [['الفترة الحالية', 'Current'], ['الفترة السابقة', 'Previous']], series: rows.map((r) => ({ label: r['item'] as L, a: Number(r['current']), b: Number(r['previous']) })) },
    sections: [{ title: ['جدول المقارنة التفصيلي', 'Detailed comparison'], columns: [{ key: 'item', label: ['البيان', 'Item'] }, { key: 'current', label: ['الفترة الحالية', 'Current'], type: 'money' }, { key: 'previous', label: ['الفترة السابقة', 'Previous'], type: 'money' }, { key: 'change', label: ['التغيير', 'Change'], type: 'money' }, { key: 'percent', label: ['النسبة %', 'Change %'], type: 'num' }], rows }],
  };
};

export const balanceSheet: PageFactory = () => {
  const profit = total(REVENUE) - total(EXPENSE);
  const equity = amountSection(['حقوق الملكية', 'Equity'], ['3101', '3102']);
  equity.rows.push({ id: 'np', code: '—', name: ['صافي ربح الفترة', 'Net profit for the period'], amount: profit });
  const sections = [
    amountSection(['الأصول المتداولة', 'Current assets'], ['1101', '1102', '1103']), amountSection(['الأصول الثابتة', 'Fixed assets'], ['1201', '1202']), amountSection(['أصول أخرى', 'Other assets'], []),
    amountSection(['الخصوم المتداولة', 'Current liabilities'], ['2101', '2102']), amountSection(['الخصوم طويلة الأجل', 'Long-term liabilities'], ['2201']), amountSection(['خصوم أخرى', 'Other liabilities'], []), equity,
  ];
  const s = (i: number) => sum(sections[i].rows, 'amount');
  const assets = s(0) + s(1), liab = s(3) + s(4), eq = s(6);
  const ratio = (id: number, name: L, formula: L, v: number): Row => ({ id, name, formula, value: `${(v * 100).toFixed(1)}%` });
  return {
    title: ['تقرير الميزانية العمومية', 'Balance sheet'], desc: ['عرض المركز المالي للشركة في تاريخ محدد', 'Financial position at a date'], crumbs: reportCrumbs('الميزانية العمومية', 'Balance sheet'), actions: [PRINT, EXCEL, REFRESH],
    filters: [branchField(), ...period()],
    stats: [
      { label: ['إجمالي الأصول', 'Total assets'], value: n(assets), icon: 'building' }, { label: ['إجمالي الخصوم', 'Total liabilities'], value: n(liab), icon: 'card', tone: 'warn' },
      { label: ['حقوق الملكية', 'Equity'], value: n(eq), icon: 'wallet', tone: 'info' }, { label: ['حالة الميزانية', 'Status'], value: assets === liab + eq ? ['متوازنة', 'Balanced'] : ['غير متوازنة', 'Unbalanced'], icon: 'checkCircle', tone: 'violet' },
    ],
    notices: assets === liab + eq ? [{ kind: 'ok', lines: [['الميزانية متوازنة - إجمالي الأصول = إجمالي الخصوم + حقوق الملكية', 'Balanced: assets = liabilities + equity']] }]
      : [{ kind: 'warn', title: ['تحذير: الميزانية غير متوازنة', 'The balance sheet does not balance'], lines: [[`الفرق: ${n(assets - liab - eq)}`, `Difference: ${n(assets - liab - eq)}`], ['التأكد من أن جميع القيود مرحلة', 'Check that all entries are posted'], ['مراجعة تصنيف الحسابات', 'Review account types']] }],
    sections: [...sections, { title: ['النسب المالية الرئيسية', 'Key ratios'], columns: [{ key: 'name', label: ['النسبة', 'Ratio'] }, { key: 'formula', label: ['المعادلة', 'Formula'] }, { key: 'value', label: ['القيمة', 'Value'], type: 'num' }], rows: [
      ratio(1, ['نسبة السيولة السريعة', 'Quick ratio'], ['الأصول المتداولة / الخصوم المتداولة', 'Current assets / current liabilities'], s(0) / s(3)),
      ratio(2, ['نسبة الدين إلى الأصول', 'Debt to assets'], ['إجمالي الخصوم / إجمالي الأصول', 'Liabilities / assets'], liab / assets),
      ratio(3, ['نسبة حقوق الملكية', 'Equity ratio'], ['حقوق الملكية / إجمالي الأصول', 'Equity / assets'], eq / assets),
      ratio(4, ['نسبة الأصول الثابتة', 'Fixed asset ratio'], ['الأصول الثابتة / إجمالي الأصول', 'Fixed / total assets'], s(1) / assets),
    ] }],
  };
};

const branchTotals = (): Row[] => BRANCHES.map((b, i) => {
  const revenue = [2400000, 920000, 780000, 480000][i], expense = [1600000, 640000, 520000, 420000][i];
  return { id: i + 1, name: b, branchKey: b[1], revenue, expense, net: revenue - expense, margin: `${(((revenue - expense) / revenue) * 100).toFixed(1)}%` };
});

export const branchProfit: PageFactory = () => {
  const rows = branchTotals();
  const rev = sum(rows, 'revenue'), exp = sum(rows, 'expense');
  return {
    title: ['تقرير الإيرادات والمصروفات حسب الفرع', 'Revenue and expenses by branch'], desc: ['تحليل الإيرادات والمصروفات موزعة حسب الفروع', 'Revenue and expenses split by branch'],
    crumbs: reportCrumbs('حسب الفرع', 'By branch'), actions: [PRINT, EXCEL, REFRESH], filters: [branchField(['الفرع الرئيسي', 'Main branch']), ...period()],
    stats: [
      { label: ['إجمالي الإيرادات', 'Total revenue'], value: n(rev), icon: 'trend' }, { label: ['إجمالي المصروفات', 'Total expenses'], value: n(exp), icon: 'down', tone: 'warn' },
      { label: ['صافي الربح/الخسارة', 'Net profit/loss'], value: n(rev - exp), icon: 'wallet', tone: 'info' }, { label: ['هامش الربح الإجمالي', 'Gross margin'], value: `${(((rev - exp) / rev) * 100).toFixed(1)}%`, icon: 'percent', tone: 'violet' },
    ],
    chart: { title: ['مقارنة الفروع', 'Branch comparison'], legend: [['الإيرادات', 'Revenue'], ['المصروفات', 'Expenses']], series: rows.map((r) => ({ label: r['name'] as L, a: Number(r['revenue']), b: Number(r['expense']) })) },
    sections: [{ title: [`${rows.length} فرع`, `${rows.length} branches`], columns: [
      { key: 'name', label: ['اسم الفرع', 'Branch'], link: (r) => `/accounting/reports/branch/${r.id}` }, { key: 'revenue', label: ['الإيرادات', 'Revenue'], type: 'money', total: true }, { key: 'expense', label: ['المصروفات', 'Expenses'], type: 'money', total: true },
      { key: 'net', label: ['صافي الربح/الخسارة', 'Net'], type: 'money', total: true }, { key: 'margin', label: ['هامش الربح %', 'Margin %'], type: 'num' },
    ], rows, rowActions: [{ label: ['التفاصيل', 'Details'], icon: 'eye', link: (r) => `/accounting/reports/branch/${r.id}` }], empty: ['لا توجد بيانات للفترة المحددة', 'No data for this period'] }],
  };
};

export const branchDetail: PageFactory = (id) => {
  const r = branchTotals().find((x) => String(x.id) === id) ?? branchTotals()[0];
  const name = r['name'] as L;
  const split = (title: L, codes: string[], amount: number): TableSection => {
    const s = amountSection(title, codes);
    const base = total(codes);
    s.rows = codes.map((c) => amountRow(c, Math.round((accountById(c).balance / base) * amount)));
    return s;
  };
  return {
    title: ['التقرير التفصيلي للإيرادات والمصروفات', 'Detailed revenue and expenses'], desc: [`فرع: ${name[0]} - جميع الفترات`, `Branch: ${name[1]} - all periods`],
    crumbs: crumbs(C_REPORTS, { label: ['حسب الفرع', 'By branch'], link: '/accounting/reports/branch-profit-loss' }, { label: name }),
    actions: [{ ...EXCEL, label: ['تحميل Excel', 'Download Excel'] }, { ...PRINT, label: ['طباعة التقرير', 'Print report'] }, back('/accounting/reports/branch-profit-loss', ['العودة للتقرير الرئيسي', 'Back to main report'])],
    stats: [
      { label: ['إجمالي الإيرادات', 'Total revenue'], value: n(Number(r['revenue'])), icon: 'trend' }, { label: ['إجمالي المصروفات', 'Total expenses'], value: n(Number(r['expense'])), icon: 'down', tone: 'warn' },
      { label: ['صافي الربح', 'Net profit'], value: n(Number(r['net'])), icon: 'wallet', tone: 'info', hint: [`فائض الربح: ${r['margin']}`, `Surplus: ${r['margin']}`] },
    ],
    sections: [split(['الإيرادات', 'Revenue'], REVENUE, Number(r['revenue'])), split(['المصروفات', 'Expenses'], EXPENSE, Number(r['expense']))],
  };
};

export const deductions: PageFactory = () => ({
  title: ['تقرير استقطاعات الموردين', 'Supplier deductions'], desc: ['تقرير شامل للاستقطاعات الضريبية المطبقة على الموردين', 'Tax deductions applied to suppliers'],
  crumbs: reportCrumbs('استقطاعات الموردين', 'Supplier deductions'), actions: [{ ...PDF, label: ['تحميل PDF', 'Download PDF'] }, { ...EXCEL, label: ['تحميل Excel', 'Download Excel'] }],
  notices: [
    { kind: 'info', title: ['تعليمات الاستخدام:', 'How to use:'], lines: [['اختر المورد والفترة ثم اضغط عرض على الشاشة.', 'Pick a supplier and period, then show on screen.']] },
    { kind: 'warn', title: ['ملاحظات مهمة:', 'Notes:'], lines: [['يعتمد التقرير على الفواتير المعتمدة.', 'Based on approved invoices.']] },
  ],
  applyLabel: ['عرض على الشاشة', 'Show on screen'],
  filters: [
    { key: 'supplier', label: ['اختيار المورد', 'Supplier'], type: 'select', required: true, options: [all('-- اختر المورد --', '-- Choose supplier --'), ...SUPPLIERS.map((s) => ({ value: s[1], label: s }))], match: { key: 'supplierKey', op: 'eq' } },
    fromField(), toField(),
  ],
  sections: [{ columns: [
    { key: 'date', label: ['التاريخ', 'Date'], type: 'date' }, { key: 'invoice', label: ['الفاتورة', 'Invoice'], type: 'num' }, { key: 'supplier', label: ['المورد', 'Supplier'] }, { key: 'deduction', label: ['نوع الاستقطاع', 'Deduction'] },
    { key: 'base', label: ['قيمة الفاتورة', 'Invoice value'], type: 'money', total: true }, { key: 'amount', label: ['قيمة الاستقطاع', 'Deducted'], type: 'money', total: true },
  ], rows: Array.from({ length: 9 }, (_, i) => ({ id: i, date: day(i * 2), invoice: `INV-${5200 - i}`, supplier: SUPPLIERS[i % 3], supplierKey: SUPPLIERS[i % 3][1], deduction: ['خصم وإضافة', 'Withholding tax'] as L, base: 20000 + i * 3500, amount: Math.round((20000 + i * 3500) * 0.01) })) }],
});

export const executive: PageFactory = () => ({
  title: ['لوحة المعلومات التنفيذية', 'Executive dashboard'], crumbs: reportCrumbs('لوحة التحكم التنفيذية', 'Executive dashboard'), actions: [REFRESH, PRINT],
  applyLabel: ['تصفية', 'Filter'], filters: [branchField(), ...period()],
  stats: [
    { label: ['إجمالي القيود', 'Entries'], value: 40, icon: 'journal' }, { label: ['الحسابات النشطة', 'Active accounts'], value: ACCOUNTS.filter((a) => a.active).length, icon: 'tree', tone: 'info' },
    { label: ['إجمالي المدين', 'Total debit'], value: n(total(EXPENSE)), icon: 'trend', tone: 'warn' }, { label: ['إجمالي الدائن', 'Total credit'], value: n(total(REVENUE)), icon: 'down', tone: 'violet' },
  ],
  sections: [
    { title: ['أعلى الإيرادات', 'Top revenue accounts'], columns: [{ key: 'code', label: ['رقم الحساب', 'Code'], type: 'num' }, { key: 'name', label: ['اسم الحساب', 'Account'] }, { key: 'amount', label: ['المبلغ', 'Amount'], type: 'money' }], rows: REVENUE.map((c) => amountRow(c)) },
    { title: ['أعلى المصروفات', 'Top expense accounts'], columns: [{ key: 'code', label: ['رقم الحساب', 'Code'], type: 'num' }, { key: 'name', label: ['اسم الحساب', 'Account'] }, { key: 'amount', label: ['المبلغ', 'Amount'], type: 'money' }], rows: EXPENSE.map((c) => amountRow(c)) },
  ],
});

export const trends: PageFactory = () => {
  const rows: Row[] = [6, 7, 8, 9, 10, 11].map((m, i) => {
    const revenue = [620, 710, 690, 820, 760, 980][i] * 1000, expense = [480, 510, 530, 560, 520, 580][i] * 1000, cogs = 40000 + i * 3000;
    return { id: i, month: [`${MONTHS[m][0]} 2026`, `${MONTHS[m][1]} 2026`] as L, revenue, cogs, gross: revenue - cogs, expense, net: revenue - cogs - expense, margin: `${(((revenue - cogs - expense) / revenue) * 100).toFixed(1)}%`, best: i === 5 ? (['أفضل شهر', 'Best month'] as L) : '' };
  });
  const rev = sum(rows, 'revenue'), exp = sum(rows, 'expense');
  return {
    title: ['تقرير الاتجاه الشهري للإيرادات والمصروفات', 'Monthly revenue and expense trend'], desc: ['تحليل الاتجاهات الشهرية مع إمكانية الفلترة حسب الفترة والفرع', 'Monthly trends by period and branch'],
    crumbs: reportCrumbs('الاتجاه الشهري', 'Monthly trend'), actions: [PRINT, { ...EXCEL, label: ['Excel', 'Excel'] }],
    filterTitle: ['فلاتر التقرير', 'Report filters'], applyLabel: ['تصفية', 'Filter'],
    filters: [branchField(), { key: 'months', label: ['عدد الشهور', 'Months'], type: 'select', value: '6', options: ['3', '4', '6', '12', '24'].map((v) => ({ value: v, label: [`${v} شهور`, `${v} months`] as L })) }, { key: 'end', label: ['تاريخ النهاية', 'End date'], type: 'date' }],
    stats: [
      { label: ['إجمالي الإيرادات', 'Total revenue'], value: n(rev), icon: 'trend' }, { label: ['إجمالي المصروفات', 'Total expenses'], value: n(exp), icon: 'down', tone: 'warn' },
      { label: ['صافي الربح', 'Net profit'], value: n(sum(rows, 'net')), icon: 'wallet', tone: 'info' }, { label: ['نمو الإيرادات', 'Revenue growth'], value: '28.9%', icon: 'percent', tone: 'violet' },
    ],
    chart: { title: ['الاتجاه الشهري للإيرادات والمصروفات', 'Revenue vs expenses'], legend: [['الإيرادات', 'Revenue'], ['المصروفات', 'Expenses']], series: rows.map((r) => ({ label: r['month'] as L, a: Number(r['revenue']), b: Number(r['expense']) })) },
    info: [
      { title: ['معلومات الفترة', 'Period'], items: [{ label: ['من', 'From'], value: '2026-07-01', type: 'num' }, { label: ['إلى', 'To'], value: '2026-12-31', type: 'num' }] },
      { title: ['المتوسطات الشهرية', 'Monthly averages'], items: [{ label: ['الإيرادات', 'Revenue'], value: n(Math.round(rev / 6)), type: 'num' }, { label: ['المصروفات', 'Expenses'], value: n(Math.round(exp / 6)), type: 'num' }] },
    ],
    sections: [{ title: ['تفاصيل البيانات الشهرية', 'Monthly detail'], columns: [
      { key: 'month', label: ['الشهر', 'Month'] }, { key: 'revenue', label: ['الإيرادات', 'Revenue'], type: 'money', total: true }, { key: 'cogs', label: ['تكلفة البضاعة', 'Cost of goods'], type: 'money', total: true },
      { key: 'gross', label: ['الربح الإجمالي', 'Gross profit'], type: 'money', total: true }, { key: 'expense', label: ['المصروفات', 'Expenses'], type: 'money', total: true }, { key: 'net', label: ['صافي الربح', 'Net'], type: 'money', total: true },
      { key: 'margin', label: ['هامش الربح', 'Margin'], type: 'num' }, { key: 'best', label: ['ملاحظة', 'Note'] },
    ], rows }],
  };
};

export const activity: PageFactory = () => {
  const kinds: [string, string, string][] = [['journal', 'قيود محاسبية', 'Journal entries'], ['invoice', 'فواتير', 'Invoices'], ['payment', 'مدفوعات', 'Payments'], ['revenue', 'قيود إيرادات', 'Revenue entries'], ['deposit', 'قيود ودائع', 'Deposit entries'], ['system', 'عملية نظام', 'System']];
  const rows: Row[] = Array.from({ length: 24 }, (_, i) => {
    const k = kinds[i % 6];
    return { id: i, kind: [k[1], k[2]] as L, kindKey: k[0], date: day(i), description: ['إنشاء سجل جديد', 'New record created'] as L, reference: `REF-${2400 - i}`, status: 'success', source: ['إنشاء', 'Create'] as L, amount: i % 6 === 5 ? 0 : 3000 + i * 410, branch: branchOf(i), branchKey: branchOf(i)[1], user: i % 4 ? 'admin' : 'm.hassan', created: `${day(i)} 1${i % 10}:2${i % 6}` };
  });
  return {
    title: ['تقرير العمليات الشامل', 'All operations report'], desc: ['عرض شامل لجميع العمليات: القيود، الفواتير، المدفوعات، قيود الإيرادات، قيود الودائع، وسجل النظام', 'Every operation: entries, invoices, payments, revenue, deposits and system log'],
    crumbs: reportCrumbs('العمليات الشامل', 'All operations'), actions: [EXCEL, back('/accounting/reports', ['العودة للتقارير', 'Back to reports'])],
    stats: [{ label: ['إجمالي العمليات', 'Operations'], value: rows.length, icon: 'list' }, ...kinds.slice(0, 5).map((k, i) => ({ label: [k[1], k[2]] as L, value: rows.filter((r) => r['kindKey'] === k[0]).length, icon: 'file' as const, tone: (['info', 'warn', 'violet', 'primary', 'info'] as const)[i] }))],
    filters: [fromField(), toField(), branchField(), statusField(['نوع العملية', 'Operation'], kinds, ['الكل', 'All'], 'kindKey'),
      statusField(['المستخدم', 'User'], [['admin', 'admin', 'admin'], ['m.hassan', 'm.hassan', 'm.hassan']], ['جميع المستخدمين', 'All users'], 'user'), searchField()],
    sections: [{ columns: [
      { key: 'kind', label: ['النوع', 'Type'] }, { key: 'date', label: ['التاريخ', 'Date'], type: 'date' }, { key: 'description', label: ['الوصف', 'Description'] }, { key: 'reference', label: ['المرجع', 'Reference'], type: 'num' },
      { key: 'status', label: ['الحالة', 'Status'], type: 'status' }, { key: 'source', label: ['المصدر', 'Source'] }, { key: 'amount', label: ['المبلغ', 'Amount'], type: 'money' }, { key: 'branch', label: ['الفرع', 'Branch'] },
      { key: 'user', label: ['المستخدم', 'User'] }, { key: 'created', label: ['وقت الإنشاء', 'Created at'], type: 'date' },
    ], rows }],
  };
};
