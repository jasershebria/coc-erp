import { Routes } from '@angular/router';
import { hub, page } from '../../shared/kit';
import * as s from './settings.pages';
import * as x from './extra.pages';
import * as d from './docs.pages';

export const SETTINGS_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'admin' },
  hub('admin', s.admin),
  page('companies', s.companyList), page('companies/add', s.companyNew), page('companies/:id', s.companyDetail), page('companies/:id/edit', s.companyEdit),
  page('branches', s.branchList),
  page('users', s.userList), page('users/add', s.userNew), page('users/:id/edit', s.userEdit), page('users/:id/password', s.userPassword),
  page('roles', s.roleList), page('roles/add', s.roleNew), page('roles/:id/edit', s.roleEdit),
  page('profile', x.profile), page('profile/edit', x.profileEdit), page('login-company', x.loginCompany), page('welcome', x.welcome), page('executives', x.executives),
  page('user-departments', x.departments), page('companies/:id/users', x.companyUsers), page('automatic-roles', x.automaticRoles),
  page('closing-accounts/add', s.closingAccountsForm),
  page('closing-accounts/company', x.closingCompany), page('closing-accounts/:id', x.closingDetail), page('closing-accounts/:id/edit', x.closingEdit),
  page('historical-reports/dashboard', x.historicalDashboard), page('historical-reports/:id', x.historicalDetail), page('year-end-closing/:id/detail', x.yearEndDetail),
  page('check-permissions', s.permissionCheck),
  page('audit-logs', s.auditSimple), page('audit-logs/database', s.auditFull), page('audit-logs/database/:id', s.auditDetail),
  page('closing-accounts', s.closingAccounts), 
  page('auto-journal', s.autoJournal), page('system', s.systemSettings), page('signatures', s.signatureSettings),
  page('fiscal-year-management', s.fyManagement), page('fiscal-year-management/:id', s.fyDetails),
  page('year-end-closing', s.yearEnd), page('year-end-closing/:id', s.yearPreview),
  page('historical-reports', s.historical), page('user-guide', s.userGuide), hub('admin-docs', d.docsHub), page('admin-docs/database', d.database), page('admin-docs/database/:id', d.tableDetail), page('admin-docs/stats', d.stats), page('admin-docs/urls', d.urls), page('admin-docs/models', d.models), page('admin-docs/guide', d.guide), page('admin-docs/testing', d.testing), page('admin-docs/scripts', d.scripts),
];
