import { Routes } from '@angular/router';
import { dash, hub, page } from '../../shared/kit';
import * as a from './assets.pages';
import * as x from './extra.pages';

/** Static segments stay above the :id routes. */
export const ASSETS_ROUTES: Routes = [
  dash('', a.dashboard),
  page('setup', x.setup), page('depreciation/guide', x.depreciationGuide), page('depreciation/schedule', x.scheduleList), page('transfers/:id/approve', x.transferApprove), page('retirements/:id/approve', x.retirementApprove),
  page('assets', a.assetList), page('assets/:id', a.assetDetail), page('assets/:id/edit', a.assetEdit), page('simple', a.assetNew),
  page('pending', a.pendingList), page('pending/:id', a.pendingProcess),
  page('categories', a.categoryList), page('categories/add', a.categoryNew), page('categories/:id', a.categoryDetail), page('categories/:id/edit', a.categoryEdit),
  page('groups', a.groupList), page('groups/add', a.groupNew), page('groups/:id', a.groupDetail),
  page('depreciation', a.depreciation), page('depreciation/methods', a.methods), page('depreciation/calculate', a.calculate), page('depreciation/calculator', a.calculator), page('depreciation/schedule/:id', a.scheduleView),
  page('manual-depreciation', a.manualList), page('manual-depreciation/schedule', a.manualSchedule), page('manual-depreciation/dashboard', a.manualDashboard), page('manual-depreciation/guide', a.manualGuide), page('manual-depreciation/create/:id', a.manualCreate), page('manual-depreciation/:id', a.manualDetail),
  page('transfers', a.transferList), page('transfers/add', a.transferNew), page('transfers/:id', a.transferDetail), page('transfers/:id/edit', a.transferEdit),
  page('retirements', a.retirementList), page('retirements/add', a.retirementNew), page('retirements/:id', a.retirementDetail), page('retirements/:id/edit', a.retirementEdit),
  hub('reports', a.reports), page('reports/assets', a.assetsReport), page('reports/depreciation', a.depreciationReport),
];
