import { Routes } from '@angular/router';
import { DataPage } from './pages/data-page';
import { JournalForm } from './components/journal-form';
import { BudgetForm } from './components/budget-form';
import { AccountTree } from './components/account-tree';
import { HubPage, periodActionsHub, periodReportsHub, reportsHub } from './components/hub-page';
import { PageFactory } from './models/config';
import * as j from './pages/journal.pages';
import * as a from './pages/accounts.pages';
import * as r from './pages/reports.pages';
import * as p from './pages/periods.pages';
import * as b from './pages/budgets.pages';
import { monthly } from './pages/monthly.pages';
import * as x from './pages/extra.pages';

const page = (path: string, factory: PageFactory) => ({ path, component: DataPage, data: { page: factory } });
const hub = (path: string, factory: unknown) => ({ path, component: HubPage, data: { hub: factory } });

/** Every page of the first module. Static segments must stay above the :id routes. */
export const ACCOUNTING_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'reports' },

  { path: 'journal/new', component: JournalForm },
  page('journal', j.journalList),
  page('journal/unposted', j.unpostedList),
  page('journal/auto', j.autoList),
  page('journal/auto/help', j.autoHelp),
  page('journal/failed', j.failedList),
  page('journal/unpost-logs', j.unpostLogs),
  page('journal/:id', j.journalDetail),
  { path: 'journal/:id/edit', component: JournalForm },
  page('journal/:id/reverse', j.journalReverse),
  page('journal/:id/cancel', j.journalCancel),

  { path: 'accounts/tree', component: AccountTree },
  page('accounts', a.accountsList),
  page('accounts/new', a.accountNew),
  page('accounts/new-level3', a.accountNewL3),
  page('accounts/upload', a.uploadTree),
  page('accounts/:id/edit', a.accountEdit),
  page('accounts/:id/delete', a.accountDelete),
  page('accounts/:id/statement', a.statement),
  page('accounts/:id/entries', a.accountEntries),

  hub('reports', reportsHub),
  page('reports/executive', r.executive),
  page('reports/monthly-trends', r.trends),
  page('reports/activity', r.activity),
  page('reports/trial-balance', r.trialBalance),
  page('reports/trial-balance-simple', r.trialSimple),
  page('reports/credits', r.credits),
  page('reports/credits/:id', r.creditDetail),
  page('reports/summary-level1', r.summaryL1),
  page('reports/hierarchical', r.hierarchical),
  page('reports/account-statement', a.statementSelect),
  page('reports/profit-loss', r.profitLoss),
  page('reports/cash-flow', r.cashFlow),
  page('reports/period-comparison', r.periodComparison),
  page('reports/balance-sheet', r.balanceSheet),
  page('reports/branch-profit-loss', r.branchProfit),
  page('reports/branch/:id', r.branchDetail),
  page('reports/supplier-deductions', r.deductions),

  page('monthly', monthly),
  page('monthly-data', x.monthlyData), page('monthly-data/report', x.monthlyReport), page('monthly-data/new', x.monthlyNew), page('monthly-data/bulk', x.monthlyBulk), page('monthly-data/:id/edit', x.monthlyEdit),
  page('reports/summary-by-branch', x.branchSummary),
  page('budgets/accounts', x.accountBudgetList), page('budgets/accounts/add', x.accountBudgetNew), page('budgets/actual-comparison', x.actualComparison),
  page('fiscal-years/:id/reopen', x.reopenConfirm), page('fiscal-years/:id/close-process', x.closeProcess),
  hub('archive', x.archiveHub), page('archive/dashboard', x.archiveDashboard), page('archive/entries', x.archiveEntries), page('archive/search', x.advancedSearch),
  page('archive/analytics', x.dataAnalytics), page('archive/organize', x.organizeReports), page('archive/export', x.exportData),
  page('archive/years/:id', x.archiveYear), page('archive/years/:id/journal', x.archiveJournal), page('archive/years/:id/transactions', x.archiveTransactions), page('archive/years/:id/reports', x.archiveReports), page('archive/years/:id/search', x.archiveSearch),

  page('periods', p.periodsDashboard),
  page('periods/list', p.periodsList),
  page('periods/new', p.periodNew),
  hub('periods/reports', periodReportsHub),
  hub('periods/actions', periodActionsHub),
  page('periods/:id', p.periodDetail),
  page('periods/:id/edit', p.periodEdit),

  page('fiscal-years', p.fiscalList),
  page('fiscal-years/new', p.fiscalNew),
  page('fiscal-years/:id', p.fiscalDetail),
  page('fiscal-years/:id/edit', p.fiscalEdit),
  page('fiscal-years/:id/closing-preview', p.closingPreview),
  page('fiscal-years/:id/closing', p.closingForm),

  page('budgets', b.budgetList),
  { path: 'budgets/new', component: BudgetForm },
  page('budgets/comparison', b.budgetComparison),
  page('budgets/:id', b.budgetDetail),
  { path: 'budgets/:id/edit', component: BudgetForm },
  page('budgets/:id/delete', b.budgetDelete),
];
