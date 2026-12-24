import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeader, StatCards } from '../../shared/components/ui';
import { ColumnChart, DonutChart, LineChart } from '../../shared/components/charts';
import { Icon } from '../../shared/components/icon';
import { L, TrPipe } from '../../core/i18n';
import { Action, Stat } from '../accounting/models/page.models';
import { BRANCHES, MONTHS } from '../../shared/mock-data/accounting';

/** Home dashboard: same indicators and four charts as the existing Django home page, on mock data. */
@Component({
  selector: 'app-home',
  imports: [RouterLink, PageHeader, StatCards, LineChart, ColumnChart, DonutChart, Icon, TrPipe],
  template: `
    <div class="stack">
      <app-page-header [heading]="['لوحة التحكم', 'Dashboard']" [description]="['نظرة عامة على أداء الغرفة التجارية وفروعها', 'Overview of the chamber and its branches']" [actions]="actions" />
      <app-stats [items]="stats" />

      <section class="card">
        <div class="card-head">
          <h2>{{ ['الاتجاه الشهري للإيرادات والمصروفات', 'Monthly revenue and expenses'] | tr }}</h2>
          <a class="more" routerLink="/accounting/reports/monthly-trends">{{ ['عرض التقرير', 'Open report'] | tr }}</a>
        </div>
        <div class="card-body"><app-line-chart [labels]="months" [series]="trend" /></div>
      </section>

      <div class="grid-2">
        <section class="card">
          <div class="card-head"><h2>{{ ['مقارنة صافي الربح بين الفروع', 'Net profit by branch'] | tr }}</h2></div>
          <div class="card-body"><app-column-chart [labels]="branches" [series]="net" /></div>
        </section>
        <section class="card">
          <div class="card-head"><h2>{{ ['مقارنة الربحية بين الفروع', 'Revenue vs expenses by branch'] | tr }}</h2></div>
          <div class="card-body"><app-column-chart [labels]="branches" [series]="compare" /></div>
        </section>
      </div>

      <div class="grid-2">
        <section class="card">
          <div class="card-head"><h2>{{ ['توزيع هامش الربح', 'Profit share by branch'] | tr }}</h2></div>
          <div class="card-body"><app-donut-chart [items]="share" [totalLabel]="['صافي الربح', 'Net profit']" /></div>
        </section>
        <section class="card">
          <div class="card-head"><h2>{{ ['وصول سريع', 'Quick access'] | tr }}</h2></div>
          <div class="card-body quick">
            @for (q of quick; track q.link) {
              <a [routerLink]="q.link"><span><app-icon [name]="q.icon" [size]="20" /></span>{{ q.label | tr }}</a>
            }
          </div>
        </section>
      </div>
    </div>
  `,
  styles: `
    .more { font-size: 12.5px; font-weight: 600; }
    .quick { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 14px; }
    .quick a { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 18px 10px; text-align: center; border: 1px solid var(--border); border-radius: var(--radius-sm); color: var(--text); font-size: 13px; font-weight: 600; transition: transform .18s, box-shadow .22s, border-color .18s; }
    .quick a:hover { transform: translateY(-3px); box-shadow: var(--shadow-hover); border-color: var(--primary); }
    .quick span { width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center; background: var(--primary-soft); color: var(--primary); }
  `,
})
export class Home {
  protected readonly actions: Action[] = [
    { label: ['قيد جديد', 'New entry'], icon: 'plus', kind: 'primary', link: '/accounting/journal/new' },
    { label: ['التقارير', 'Reports'], icon: 'chart', link: '/accounting/reports' },
  ];
  private readonly revenue = [2400000, 920000, 780000, 480000];
  private readonly expense = [1600000, 640000, 520000, 420000];
  private readonly profit = this.revenue.map((r, i) => r - this.expense[i]);

  protected readonly stats: Stat[] = [
    { label: ['إجمالي الفواتير', 'Total invoices'], value: '1,248', icon: 'receipt', hint: ['عدد الفواتير', 'Invoice count'] },
    { label: ['إجمالي المدفوعات', 'Total payments'], value: '936', icon: 'card', tone: 'info', hint: ['عدد المدفوعات', 'Payment count'] },
    { label: ['القيود المعلقة', 'Pending entries'], value: 14, icon: 'clock', tone: 'warn', hint: ['تنتظر الترحيل', 'Waiting to be posted'] },
    { label: ['إجمالي المصروفات', 'Total expenses'], value: '3,180,000', icon: 'down', tone: 'danger', hint: ['جنيه مصري', 'EGP'] },
    { label: ['صافي الربح الإجمالي', 'Net profit'], value: '1,400,000', icon: 'wallet', tone: 'violet', hint: ['جنيه مصري', 'EGP'] },
    { label: ['متوسط هامش الربح', 'Average margin'], value: '30.6%', icon: 'percent', hint: ['جميع الفروع', 'All branches'] },
  ];

  protected readonly months: L[] = [6, 7, 8, 9, 10, 11].map((m) => MONTHS[m]);
  protected readonly trend = [
    { name: ['الإيرادات', 'Revenue'] as L, values: [620000, 710000, 690000, 820000, 760000, 980000] },
    { name: ['المصروفات', 'Expenses'] as L, values: [480000, 510000, 530000, 560000, 520000, 580000] },
  ];
  protected readonly branches = BRANCHES as L[];
  protected readonly net = [{ name: ['صافي الربح', 'Net profit'] as L, values: this.profit }];
  protected readonly compare = [
    { name: ['الإيرادات', 'Revenue'] as L, values: this.revenue },
    { name: ['المصروفات', 'Expenses'] as L, values: this.expense },
  ];
  protected readonly share = (BRANCHES as L[]).map((label, i) => ({ label, value: this.profit[i] }));

  protected readonly quick = [
    { label: ['إدخال قيد', 'New entry'] as L, icon: 'plusCircle' as const, link: '/accounting/journal/new' },
    { label: ['قيود اليومية', 'Journal'] as L, icon: 'list' as const, link: '/accounting/journal' },
    { label: ['شجرة الحسابات', 'Chart of accounts'] as L, icon: 'tree' as const, link: '/accounting/accounts/tree' },
    { label: ['ميزان المراجعة', 'Trial balance'] as L, icon: 'table' as const, link: '/accounting/reports/trial-balance' },
    { label: ['الفترات المحاسبية', 'Periods'] as L, icon: 'calendar' as const, link: '/accounting/periods' },
    { label: ['الموازنات', 'Budgets'] as L, icon: 'wallet' as const, link: '/accounting/budgets' },
  ];
}
