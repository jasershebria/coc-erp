import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeader, StatCards, Crumb } from './ui';
import { ChartSeries, ColumnChart, DonutChart, LineChart } from './charts';
import { DataTable } from './data-table';
import { Icon, IconName } from './icon';
import { L, TrPipe } from '../../core/i18n';
import { Action, Column, Row, Stat } from '../../features/accounting/models/page.models';

export interface DashboardConfig {
  title: L;
  desc: L;
  crumbs: Crumb[];
  actions: Action[];
  stats: Stat[];
  trend?: { title: L; labels: L[]; series: ChartSeries[] };
  columns?: { title: L; labels: L[]; series: ChartSeries[] };
  donut?: { title: L; total: L; items: { label: L; value: number }[] };
  quick: { label: L; icon: IconName; link: string }[];
  table: { title: L; link: string; columns: Column[]; rows: Row[] };
}

/** Module landing page: indicators, charts, shortcuts and the latest records. */
@Component({
  selector: 'app-dashboard-page',
  imports: [RouterLink, PageHeader, StatCards, LineChart, ColumnChart, DonutChart, DataTable, Icon, TrPipe],
  template: `
    @let c = config();
    <div class="stack">
      <app-page-header [heading]="c.title" [description]="c.desc" [crumbs]="c.crumbs" [actions]="c.actions" />
      <app-stats [items]="c.stats" />
      @if (c.trend; as t) {
        <section class="card"><div class="card-head"><h2>{{ t.title | tr }}</h2></div><div class="card-body"><app-line-chart [labels]="t.labels" [series]="t.series" /></div></section>
      }
      <div class="grid-2">
        @if (c.columns; as b) {
          <section class="card"><div class="card-head"><h2>{{ b.title | tr }}</h2></div><div class="card-body"><app-column-chart [labels]="b.labels" [series]="b.series" /></div></section>
        }
        @if (c.donut; as d) {
          <section class="card"><div class="card-head"><h2>{{ d.title | tr }}</h2></div><div class="card-body"><app-donut-chart [items]="d.items" [totalLabel]="d.total" /></div></section>
        }
      </div>
      <section class="card">
        <div class="card-head"><h2>{{ ['وصول سريع', 'Quick access'] | tr }}</h2></div>
        <div class="card-body quick">
          @for (q of c.quick; track q.link) { <a [routerLink]="q.link"><span><app-icon [name]="q.icon" [size]="18" /></span>{{ q.label | tr }}</a> }
        </div>
      </section>
      <section class="card">
        <div class="card-head"><h2>{{ c.table.title | tr }}</h2><a class="more" [routerLink]="c.table.link">{{ ['عرض الكل', 'View all'] | tr }}</a></div>
        <app-data-table [columns]="c.table.columns" [rows]="c.table.rows" />
      </section>
    </div>
  `,
  styles: `
    .more { font-size: 12.5px; font-weight: 600; }
    .quick { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 14px; }
    .quick a { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 16px 10px; text-align: center; border: 1px solid var(--border); border-radius: var(--radius-sm); color: var(--text); font-size: 13px; font-weight: 700; transition: transform .18s, box-shadow .22s, border-color .18s; }
    .quick a:hover { transform: translateY(-3px); box-shadow: var(--shadow-hover); border-color: var(--primary); }
    .quick span { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; background: var(--primary-soft); color: var(--primary); }
  `,
})
export class DashboardPage {
  readonly dashboard = input.required<() => DashboardConfig>();
  protected readonly config = computed(() => this.dashboard()());
}
