import { L } from '../../core/i18n';
import { PageFactory } from '../accounting/models/config';
import { branchOf, BRANCHES } from '../../shared/mock-data/accounting';
import { back, branchField, here } from '../accounting/pages/common';
import { col, moduleTrail, sel, stat, sum$, tri } from '../../shared/kit';

const trail = moduleTrail('التحليلات', 'Analytics', '/analytics');
const rows = () => BRANCHES.map((b, i) => {
  const revenue = 1850000 - i * 390000, expense = 1210000 - i * 230000;
  return { id: i + 1, rank: i + 1, branch: branchOf(i), branchKey: branchOf(i)[1], revenue, expense, profit: revenue - expense, margin: `${(((revenue - expense) / revenue) * 100).toFixed(1)}%`, entries: 320 - i * 64 };
});
const columns = [col('branch', 'الفرع', 'Branch'), sum$('revenue', 'الإيرادات', 'Revenue'), sum$('expense', 'المصروفات', 'Expenses'), sum$('profit', 'الربح', 'Profit'), col('margin', 'هامش الربح', 'Margin', 'num'), col('entries', 'عدد القيود', 'Entries', 'num')];
const MONTHS: L[] = [['يوليو', 'Jul'], ['أغسطس', 'Aug'], ['سبتمبر', 'Sep'], ['أكتوبر', 'Oct'], ['نوفمبر', 'Nov'], ['ديسمبر', 'Dec']];
const REV_EXP: L[] = [['الإيرادات', 'Revenue'], ['المصروفات', 'Expenses']];

export const dashboard: PageFactory = () => ({
  title: ['التحليلات المتقدمة', 'Advanced analytics'], crumbs: trail(here('لوحة التحليلات', 'Dashboard')), actions: [{ label: ['تحليل الربحية', 'Profitability'], icon: 'trend', kind: 'primary', link: '/analytics/profitability' }],
  filters: [sel('period', 'الفترة', 'Period', tri(['month', 'شهري', 'Monthly'], ['quarter', 'ربع سنوي', 'Quarterly'], ['year', 'سنوي', 'Yearly'])), branchField()], applyLabel: ['تطبيق', 'Apply'],
  stats: [stat('نسبة السيولة الجارية', 'Current ratio', '2.41', 'wallet'), stat('نسبة السيولة السريعة', 'Quick ratio', '1.87', 'wallet', 'info'), stat('نسبة السيولة النقدية', 'Cash ratio', '0.94', 'cash', 'violet')],
  info: [
    { title: ['نسب الربحية', 'Profitability ratios'], items: [{ label: ['هامش الربح الإجمالي', 'Gross margin'], value: '42.3%', type: 'num' }, { label: ['هامش الربح الصافي', 'Net margin'], value: '34.6%', type: 'num' }, { label: ['العائد على الأصول', 'Return on assets'], value: '11.8%', type: 'num' }, { label: ['العائد على حقوق الملكية', 'Return on equity'], value: '16.2%', type: 'num' }] },
    { title: ['نسب الكفاءة', 'Efficiency ratios'], items: [{ label: ['معدل دوران الأصول', 'Asset turnover'], value: '0.34', type: 'num' }, { label: ['متوسط فترة التحصيل (يوم)', 'Collection days'], value: '37', type: 'num' }, { label: ['متوسط فترة السداد (يوم)', 'Payment days'], value: '29', type: 'num' }] },
  ],
  chart: { title: ['توقع التدفق النقدي (30 يوم)', 'Cash flow forecast (30 days)'], legend: [['تدفقات داخلة', 'Inflow'], ['تدفقات خارجة', 'Outflow']], series: [['الأسبوع 1', 'Week 1', 420, 300], ['الأسبوع 2', 'Week 2', 380, 340], ['الأسبوع 3', 'Week 3', 510, 290], ['الأسبوع 4', 'Week 4', 460, 390]].map(([ar, en, a, b]) => ({ label: [ar, en] as L, a: Number(a) * 1000, b: Number(b) * 1000 })) },
  sections: [{ title: ['أداء الفروع', 'Branch performance'], rows: rows(), columns }],
});

export const profitability: PageFactory = () => ({
  title: ['تحليل الربحية', 'Profitability analysis'], crumbs: trail(here('تحليل الربحية', 'Profitability')), actions: [back('/analytics')],
  stats: [stat('إجمالي الإيرادات', 'Revenue', '5,060,000', 'trend'), stat('إجمالي الربح', 'Profit', '1,600,000', 'cash', 'info'), stat('متوسط هامش الربح', 'Average margin', '31.2%', 'percent', 'violet'), stat('عدد الفروع', 'Branches', BRANCHES.length, 'building', 'warn')],
  chart: { title: ['الاتجاه الشهري: الإيرادات والمصروفات', 'Monthly revenue and expenses'], legend: REV_EXP, series: MONTHS.map((label, i) => ({ label, a: 380000 + i * 31000 + (i % 2) * 42000, b: 260000 + i * 17000 })) },
  sections: [
    { title: ['مقارنة أداء الفروع', 'Branch comparison'], rows: rows(), columns: [col('rank', 'الترتيب', 'Rank', 'num'), col('branch', 'اسم الفرع', 'Branch'), ...columns.slice(1)] },
  ],
});
export const noCompany: PageFactory = () => ({ title: ['لم يتم تحديد شركة', 'No company selected'], crumbs: trail(here('تنبيه', 'Notice')), actions: [{ label: ['العودة للرئيسية', 'Back home'], icon: 'home', kind: 'primary', link: '/' }], notices: [{ kind: 'warn', lines: [['يجب اختيار شركة أولاً لعرض التحليلات', 'Choose a company to see analytics']] }] });
