import { Routes } from '@angular/router';
import { DataPage } from '../accounting/pages/data-page';
import { HubPage } from '../accounting/components/hub-page';
import { PageFactory } from '../accounting/models/config';
import { DocFactory, DocForm } from '../../shared/components/doc-form';
import { DashboardPage } from '../../shared/components/dashboard-page';
import * as r from './revenues.pages';

const page = (path: string, factory: PageFactory) => ({ path, component: DataPage, data: { page: factory } });
const doc = (path: string, factory: DocFactory) => ({ path, component: DocForm, data: { doc: factory } });

export const REVENUES_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', component: DashboardPage, data: { dashboard: r.dashboard } },
  page('entries', r.entryList),
  doc('entries/add', r.entryNew),
  page('entries/:id', r.entryDetail),
  doc('entries/:id/edit', r.entryEdit),
  { path: 'reports', component: HubPage, data: { hub: r.reportsHub } },
  page('reports/summary', r.summaryReport),
  page('reports/detailed', r.detailedReport),
  page('reports/by-branch', r.branchReport),
  page('reports/by-account', r.accountReport),
  page('oracle-sync', r.oracleSync),
  page('account-mapping', r.mappingList),
  page('account-mapping/add', r.mappingNew),
  page('account-mapping/:id/edit', r.mappingEdit),
];
