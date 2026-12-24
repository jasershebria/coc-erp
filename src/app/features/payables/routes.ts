import { Routes } from '@angular/router';
import { DataPage } from '../accounting/pages/data-page';
import { HubPage } from '../accounting/components/hub-page';
import { PageFactory } from '../accounting/models/config';
import { DocFactory, DocForm } from '../../shared/components/doc-form';
import { DashboardPage } from '../../shared/components/dashboard-page';
import * as i from './invoices.pages';
import * as x from './extra.pages';
import * as p from './payments.pages';
import * as a from './advances.pages';
import { paymentAccounts } from '../settings/settings.pages';

const page = (path: string, factory: PageFactory) => ({ path, component: DataPage, data: { page: factory } });
const doc = (path: string, factory: DocFactory) => ({ path, component: DocForm, data: { doc: factory } });

/** Static segments stay above the :id routes. */
export const PAYABLES_ROUTES: Routes = [
  { path: '', pathMatch: 'full', component: DashboardPage, data: { dashboard: i.dashboard } },

  page('invoices', i.invoiceList),
  { path: 'invoices/category-select', component: HubPage, data: { hub: i.categorySelect } },
  doc('invoices/add', i.invoiceNew),
  page('invoices/:id', i.invoiceDetail),
  page('invoices/:id/hold', x.invoiceHold),
  page('invoices/:id/release', x.invoiceRelease),
  page('payments/:id/receipt', x.paymentReceipt),
  page('payments/:id/process', x.paymentProcess),
  page('reports', x.reportsDashboard),
  page('reports/aging', x.agingReport),
  page('reports/tax', x.taxReport),
  page('advance-expenses/dashboard', x.expenseDashboard),
  page('advances/:id/expenses', x.advanceInvoiceExpenses),
  page('offset-invoices/settings', x.offsetSettings),
  page('banks/:id/checkbooks', x.bankCheckbooks),
  doc('invoices/:id/edit', i.invoiceEdit),
  page('invoices/:id/review', i.invoiceReview),
  page('invoice-categories', i.categoryList),
  page('invoice-categories/add', i.categoryNew),
  page('invoice-categories/:id/edit', i.categoryEdit),
  page('eta/sync', i.etaSync),
  page('eta/settings', i.etaSettings),

  page('payments', p.paymentList),
  page('payments/add', p.paymentNew),
  page('payments/:id', p.paymentDetail),
  page('payment-bank-management', p.bankManagement),
  page('signatures', p.signatures),
  page('signatures/:id', p.signatureDetail),
  page('banks', p.bankList),
  page('banks/add', p.bankNew),
  page('banks/:id', p.bankDetail),
  page('banks/:id/edit', p.bankEdit),
  page('checkbooks', p.checkbookList),
  page('checkbooks/add', p.checkbookNew),
  page('checkbooks/:id/edit', p.checkbookEdit),
  page('invalid-checks', p.invalidChecks),
  page('invalid-checks/add', p.invalidCheckNew),
  page('invalid-checks/:id', p.invalidCheckDetail),
  page('invalid-checks/:id/edit', p.invalidCheckEdit),
  page('suppliers', p.supplierList),
  page('suppliers/add', p.supplierNew),
  page('suppliers/:id', p.supplierDetail),
  page('suppliers/:id/edit', p.supplierEdit),
  page('taxes', p.taxList),
  page('taxes/add', p.taxNew),

  page('advances', a.advanceList),
  { path: 'advance-expense-management', redirectTo: 'advance-expenses' },
  page('settings/payment-accounts', paymentAccounts),
  page('advance-settings', a.advanceSettings),
  page('advance-expenses', a.expenseList),
  page('advance-expenses/add', a.expenseNew),
  page('advance-expenses/:id', a.expenseDetail),
  page('advance-expenses/:id/edit', a.expenseEdit),
  page('offset-invoices', a.offsetList),
  doc('offset-invoices/create', a.offsetNew),
  page('offset-invoices/:id', a.offsetDetail),
  page('reports/advance-status', a.statusReport),
  page('reports/advance-balance', a.balanceReport),
  page('reports/advance-movement', a.movementReport),
  page('reports/offset-invoice', a.offsetReport),
];
