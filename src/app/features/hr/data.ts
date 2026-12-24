import { L } from '../../core/i18n';
import { Row } from '../accounting/models/page.models';
import { branchOf } from '../../shared/mock-data/accounting';

export const DEPTS: [string, L][] = [['FIN', ['الإدارة المالية', 'Finance']], ['ACC', ['الحسابات', 'Accounts']], ['HRD', ['شؤون العاملين', 'Human resources']], ['ITD', ['تكنولوجيا المعلومات', 'IT']], ['MEM', ['خدمة الأعضاء', 'Member services']]];
const PEOPLE: [L, L, L, number][] = [
  [['محمد عبد الله', 'Mohamed Abdallah'], ['المدير العام', 'General manager'], ['الإدارة المالية', 'Finance'], 0],
  [['سارة محمود', 'Sara Mahmoud'], ['مدير الحسابات', 'Accounts manager'], ['الحسابات', 'Accounts'], 1],
  [['أحمد حسن', 'Ahmed Hassan'], ['محاسب أول', 'Senior accountant'], ['الحسابات', 'Accounts'], 2],
  [['منى السيد', 'Mona Elsayed'], ['أخصائي موارد بشرية', 'HR specialist'], ['شؤون العاملين', 'Human resources'], 1],
  [['كريم فتحي', 'Karim Fathy'], ['مسؤول نظم', 'System administrator'], ['تكنولوجيا المعلومات', 'IT'], 1],
  [['هبة علي', 'Heba Ali'], ['موظف خدمة أعضاء', 'Member officer'], ['خدمة الأعضاء', 'Member services'], 4],
];
export const employees = (): Row[] => PEOPLE.map(([name, position, department, manager], i) => ({
  id: i + 1, photo: name[1].split(' ').map((w) => w[0]).join(''), number: `EMP-00${i + 1}`, name, position, department, manager: i ? PEOPLE[manager === i ? 0 : manager][0] : ['—', '—'] as L,
  email: `employee${i + 1}@example.com`, company: ['الغرفة التجارية', 'Chamber of Commerce'] as L, branch: branchOf(i), branchKey: branchOf(i)[1], status: i === 4 ? 'on_leave' : i === 5 ? 'inactive' : 'active',
  salary: 18000 - i * 1800, earnings: 2500 - i * 200, deductions: 1900 - i * 180, net: 18600 - i * 1820,
}));
export const departments = (): Row[] => DEPTS.map(([code, name], i) => {
  const staff = employees().filter((e) => (e['department'] as L)[1] === name[1]);
  return { id: i + 1, code, name, branch: branchOf(0), branchKey: branchOf(0)[1], manager: staff[0]?.['name'] ?? (['—', '—'] as L), count: staff.length, status: 'active', description: name };
});
export const components = (): Row[] => ([['BASIC', 'الراتب الأساسي', 'Basic salary', 'earning', '5201'], ['TRANS', 'بدل انتقال', 'Transport allowance', 'earning', '5202'], ['MEAL', 'بدل وجبة', 'Meal allowance', 'earning', '5203'], ['INS', 'التأمينات الاجتماعية', 'Social insurance', 'deduction', '2110'], ['TAX', 'ضريبة كسب العمل', 'Payroll tax', 'deduction', '2103']] as const)
  .map(([code, ar, en, type, account], i) => ({ id: i + 1, code, name: [ar, en] as L, typeKey: type, type: (type === 'earning' ? ['مستحقات', 'Earning'] : ['خصومات', 'Deduction']) as L, account, status: 'active', description: [ar, en] as L }));
export const periods = (): Row[] => [['ديسمبر 2026', 'December 2026', '2026-12-01', '2026-12-31', 'open'], ['نوفمبر 2026', 'November 2026', '2026-11-01', '2026-11-30', 'closed'], ['أكتوبر 2026', 'October 2026', '2026-10-01', '2026-10-31', 'locked']]
  .map(([ar, en, from, to, status], i) => ({ id: i + 1, name: [ar, en] as L, branch: branchOf(0), from, to, status }));
