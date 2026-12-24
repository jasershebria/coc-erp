import { Routes } from '@angular/router';
import { page } from '../../shared/kit';
import * as p from './pages';

export const ANALYTICS_ROUTES: Routes = [page('', p.dashboard), page('profitability', p.profitability), page('no-company', p.noCompany)];
