import { Routes } from '@angular/router';
import { dash, hub, page } from '../../shared/kit';
import * as d from './deposits.pages';

export const DEPOSITS_ROUTES: Routes = [
  dash('', d.dashboard),
  page('banks', d.bankList), page('banks/add', d.bankNew), page('banks/:id/edit', d.bankEdit),
  page('certificates', d.certList), page('certificates/add', d.certNew), page('certificates/:id', d.certDetail), page('certificates/:id/edit', d.certEdit),
  page('transactions', d.txList), page('transactions/add', d.txNew), page('transactions/:id', d.txDetail), page('transactions/:id/edit', d.txEdit),
  page('transaction-types', d.typeList), page('transaction-types/add', d.typeNew), page('transaction-types/mapping', d.typeMapping), page('transaction-types/:id/edit', d.typeEdit),
  hub('reports', d.reports), page('reports/maturity', d.maturity), page('reports/interest', d.interest), page('reports/bank-summary', d.bankSummary),
];
