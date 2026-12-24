import { Routes } from '@angular/router';
import { page } from '../../shared/kit';
import { OrgChart } from './org';
import * as p from './pages';

/** Static segments stay above the :id routes. */
export const HR_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'employees' },
  page('employees', p.employeeList), page('employees/add', p.employeeNew), page('employees/:id', p.employeeDetail), page('employees/:id/edit', p.employeeEdit), page('employees/:id/documents/add', p.employeeDocument),
  page('departments', p.departmentList), page('departments/add', p.departmentNew), page('departments/:id', p.departmentDetail), page('departments/:id/edit', p.departmentEdit),
  { path: 'departments/:id/hierarchy', component: OrgChart },
  { path: 'organization', component: OrgChart },
  page('salary-components', p.componentList), page('salary-components/add', p.componentNew), page('salary-components/:id/edit', p.componentEdit),
  page('payroll-periods', p.periodList), page('payroll-periods/add', p.periodNew), page('payroll-periods/:id/edit', p.periodEdit), page('payroll-periods/:id/process', p.payrollProcess), page('payroll-periods/:id/payslips', p.payslipList),
  page('payslips/:id', p.payslipDetail),
];
