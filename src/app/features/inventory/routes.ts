import { Routes } from '@angular/router';
import { dash, doc, hub, page } from '../../shared/kit';
import * as i from './inventory.pages';
import * as x from './extra.pages';

export const INVENTORY_ROUTES: Routes = [
  dash('', i.dashboard),
  page('stock-levels/:id', x.productLevels),
  page('categories', i.categoryList), page('categories/add', i.categoryNew), page('categories/:id/edit', i.categoryEdit), page('categories/:id', x.categoryDetail),
  page('products', i.productList), page('products/add', i.productNew), page('products/:id', i.productDetail), page('products/:id/edit', i.productEdit), page('products/:id/stock', i.productStock),
  page('warehouses', i.warehouseList), page('warehouses/add', i.warehouseNew), page('warehouses/:id', i.warehouseDetail), page('warehouses/:id/edit', i.warehouseEdit),
  page('stock-moves', i.moveList), doc('stock-moves/add', i.moveNew), page('stock-moves/:id', i.moveDetail),
  page('stock-levels', i.stockLevels),
  hub('reports', i.reports), page('reports/stock-valuation', i.valuation), page('reports/stock-movement', i.movement), page('reports/low-stock', i.lowStock), page('reports/expiry', i.expiry),
];
