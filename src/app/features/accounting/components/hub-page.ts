import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeader, StatCards, BarChart } from '../../../shared/components/ui';
import { Fields } from '../../../shared/components/fields';
import { Icon, IconName } from '../../../shared/components/icon';
import { L, TrPipe } from '../../../core/i18n';
import { Feedback } from '../../../core/feedback';
import { Action, Field, Stat } from '../models/page.models';
import { Crumb } from '../../../shared/components/ui';
import { all, branchOptions, periods } from '../../../shared/mock-data/accounting';
import { C_PERIODS, back, crumbs, here, subBranchField } from '../pages/common';
import { periodReportsStats } from '../pages/periods.pages';

export interface HubCard { title: L; desc: L; icon: IconName; links: { label: L; link?: string; confirm?: L; danger?: boolean }[]; }
export interface HubConfig { title: L; desc: L; crumbs: Crumb[]; actions: Action[]; stats?: Stat[]; filterTitle?: L; filters?: Field[]; applyLabel?: L; cards: HubCard[]; chart?: boolean; notes?: L[]; }

const card = (ar: string, en: string, dar: string, den: string, icon: IconName, link: string): HubCard => ({ title: [ar, en], desc: [dar, den], icon, links: [{ label: ['عرض التقرير', 'Open report'], link }] });

export const reportsHub = (): HubConfig => ({
  title: ['التقارير المحاسبية', 'Accounting reports'], desc: ['جميع التقارير المالية والمحاسبية في مكان واحد', 'All financial and accounting reports in one place'],
  crumbs: crumbs(here('التقارير المحاسبية', 'Accounting reports')),
  actions: [
    { label: ['تصدير جميع التقارير', 'Export all reports'], icon: 'download', kind: 'primary' },
    { label: ['لوحة التحكم', 'Executive dashboard'], icon: 'gauge', link: '/accounting/reports/executive' },
    { label: ['الأرشيف والبيانات', 'Archive and data'], icon: 'archive', link: '/accounting/archive' },
    { label: ['ملخص الفروع', 'Summary by branch'], icon: 'building', link: '/accounting/reports/summary-by-branch' },
  ],
  filterTitle: ['فلاتر سريعة', 'Quick filters'],
  filters: [
    { key: 'branch', label: ['الفرع الرئيسي', 'Main branch'], type: 'select', options: branchOptions() }, subBranchField,
    { key: 'from', label: ['من تاريخ', 'From date'], type: 'date', value: '2026-11-30' }, { key: 'to', label: ['إلى تاريخ', 'To date'], type: 'date', value: '2026-12-24' },
  ],
  cards: [
    card('ميزان المراجعة', 'Trial balance', 'عرض أرصدة جميع الحسابات مع إجمالي المدين والدائن', 'All account balances with debit and credit totals', 'table', '/accounting/reports/trial-balance'),
    card('تقرير الاعتمادات', 'Appropriations', 'تقرير مفصل عن الاعتمادات والحسابات الدائنة', 'Appropriations and credit accounts in detail', 'trend', '/accounting/reports/credits'),
    card('ميزان المراجعة البسيط', 'Simple trial balance', 'تقرير مبسط يعرض الحسابات مع المدين والدائن والرصيد', 'Accounts with debit, credit and balance', 'table', '/accounting/reports/trial-balance-simple'),
    card('تقرير مستوى أول', 'Level-1 summary', 'تجميع الحسابات حسب المستوى الأول', 'Accounts grouped by level 1', 'bars', '/accounting/reports/summary-level1'),
    card('تقرير تفصيلي هرمي', 'Hierarchical report', 'الحسابات بترتيبها الهرمي', 'Accounts in tree order', 'tree', '/accounting/reports/hierarchical'),
    card('كشف حساب مفصل', 'Account statement', 'حركة حساب خلال فترة', 'Movements of one account', 'file', '/accounting/reports/account-statement'),
    card('الأرباح والخسائر', 'Profit and loss', 'الإيرادات والمصروفات وصافي الربح', 'Revenue, expenses and net profit', 'trend', '/accounting/reports/profit-loss'),
    card('التدفقات النقدية', 'Cash flow', 'الأنشطة التشغيلية والاستثمارية والتمويلية', 'Operating, investing and financing', 'cash', '/accounting/reports/cash-flow'),
    card('الميزانية العمومية', 'Balance sheet', 'المركز المالي في تاريخ محدد', 'Financial position at a date', 'clipboard', '/accounting/reports/balance-sheet'),
    card('مقارنة الفترات', 'Period comparison', 'مقارنة الأداء المالي بين فترات', 'Compare periods', 'bars', '/accounting/reports/period-comparison'),
    card('حسب الفرع', 'By branch', 'الإيرادات والمصروفات حسب الفرع', 'Revenue and expenses by branch', 'building', '/accounting/reports/branch-profit-loss'),
    card('الاتجاه الشهري', 'Monthly trend', 'اتجاه الإيرادات والمصروفات', 'Revenue and expense trend', 'trend', '/accounting/reports/monthly-trends'),
    card('العمليات الشامل', 'All operations', 'كل العمليات في تقرير واحد', 'Every operation in one report', 'list', '/accounting/reports/activity'),
    card('استقطاعات الموردين', 'Supplier deductions', 'الاستقطاعات الضريبية على الموردين', 'Supplier tax deductions', 'percent', '/accounting/reports/supplier-deductions'),
  ],
});

const soon = (title: L, desc: L, icon: IconName, labels: [string, string][]): HubCard => ({ title, desc, icon, links: labels.map(([ar, en]) => ({ label: [ar, en] })) });

export const periodReportsHub = (): HubConfig => ({
  title: ['تقارير الفترات المحاسبية', 'Period reports'], desc: ['تقارير شاملة ومفصلة لتحليل أداء الفترات المحاسبية', 'Analyse the performance of accounting periods'],
  crumbs: crumbs(C_PERIODS, here('تقارير الفترات', 'Reports')), actions: [back('/accounting/periods/list')],
  stats: periodReportsStats(), filterTitle: ['تخصيص التقارير', 'Report options'], applyLabel: ['تصفية', 'Filter'],
  filters: [
    { key: 'period', label: ['الفترة', 'Period'], type: 'select', options: [all('جميع الفترات', 'All periods'), ...periods().map((p) => ({ value: String(p.id), label: p['name'] as L }))] },
    { key: 'branch', label: ['الفرع', 'Branch'], type: 'select', options: branchOptions() },
    { key: 'from', label: ['من تاريخ', 'From date'], type: 'date' }, { key: 'to', label: ['إلى تاريخ', 'To date'], type: 'date' },
  ],
  chart: true,
  cards: [
    soon(['التقارير المالية', 'Financial reports'], ['القوائم المالية للفترة', 'Statements for the period'], 'file', [['عرض', 'View'], ['PDF', 'PDF'], ['Excel', 'Excel']]),
    soon(['تقارير المقارنة', 'Comparison reports'], ['مقارنة الفترات', 'Compare periods'], 'bars', [['عرض', 'View'], ['PDF', 'PDF'], ['Excel', 'Excel']]),
    soon(['تقارير الأداء', 'Performance reports'], ['مؤشرات الأداء', 'Performance indicators'], 'trend', [['عرض', 'View'], ['PDF', 'PDF'], ['Excel', 'Excel']]),
    soon(['التقارير التفصيلية', 'Detailed reports'], ['القيود والحركات', 'Entries and movements'], 'list', [['عرض', 'View'], ['PDF', 'PDF'], ['Excel', 'Excel']]),
    soon(['تقارير الامتثال', 'Compliance reports'], ['الإقفال والمراجعة', 'Closing and audit'], 'shield', [['عرض', 'View'], ['PDF', 'PDF'], ['Excel', 'Excel']]),
    soon(['تقارير مخصصة', 'Custom reports'], ['أنشئ تقريرك', 'Build your own'], 'sliders', [['تخصيص', 'Customise'], ['إنشاء', 'Create'], ['القوالب', 'Templates']]),
  ],
});

const act = (title: L, desc: L, icon: IconName, links: HubCard['links']): HubCard => ({ title, desc, icon, links });

export const periodActionsHub = (): HubConfig => ({
  title: ['إجراءات الفترات المحاسبية', 'Period actions'], desc: ['أدوات متقدمة لإدارة وصيانة الفترات المحاسبية', 'Advanced tools for periods'],
  crumbs: crumbs(C_PERIODS, here('إجراءات متقدمة', 'Actions')), actions: [back('/accounting/periods/list')], stats: periodReportsStats(),
  cards: [
    act(['إجراءات جماعية', 'Bulk actions'], ['إقفال أو فتح عدة فترات', 'Close or open several periods'], 'layers', [
      { label: ['إقفال جماعي', 'Bulk close'], confirm: ['إقفال جماعي للفترات المفتوحة؟', 'Close all open periods?'], danger: true }, { label: ['فتح جماعي', 'Bulk reopen'], confirm: ['فتح الفترات المقفلة؟', 'Reopen closed periods?'] }]),
    act(['صيانة النظام', 'Maintenance'], ['فحص وتنظيف البيانات', 'Check and clean data'], 'settings', [{ label: ['فحص التكامل', 'Integrity check'] }, { label: ['تنظيف البيانات', 'Clean data'], confirm: ['تنظيف البيانات؟', 'Clean data?'] }]),
    act(['التقارير المتقدمة', 'Advanced reports'], ['أداء ومقارنة', 'Performance and comparison'], 'chart', [{ label: ['تقارير الأداء', 'Performance'], link: '/accounting/periods/reports' }, { label: ['مقارنة الفترات', 'Compare periods'], link: '/accounting/reports/period-comparison' }]),
    act(['إعدادات متقدمة', 'Advanced settings'], ['الإعدادات والتصدير', 'Settings and export'], 'sliders', [{ label: ['إعدادات النظام', 'System settings'], link: '/settings/system' }, { label: ['تصدير البيانات', 'Export data'] }]),
    act(['التحليل والمراجعة', 'Analysis'], ['تحليل ومراجعة شاملة', 'Analyse and review'], 'search', [{ label: ['تحليل البيانات', 'Analyse data'] }, { label: ['مراجعة شاملة', 'Full review'] }]),
    act(['النسخ الاحتياطي', 'Backup'], ['نسخ واستعادة', 'Back up and restore'], 'database', [{ label: ['إنشاء نسخة احتياطية', 'Create backup'] }, { label: ['استعادة نسخة', 'Restore'], confirm: ['استعادة نسخة احتياطية؟', 'Restore a backup?'], danger: true }]),
  ],
  notes: [['الإقفال الجماعي لا يشمل الفترات التي بها قيود مسودة.', 'Bulk close skips periods that have drafts.']],
});

@Component({
  selector: 'app-hub-page',
  imports: [RouterLink, PageHeader, StatCards, BarChart, Fields, Icon, TrPipe],
  template: `
    @let c = config();
    <div class="stack">
      <app-page-header [heading]="c.title" [description]="c.desc" [crumbs]="c.crumbs" [actions]="c.actions" />
      @if (c.stats) { <app-stats [items]="c.stats" /> }
      @if (c.filters) {
        <section class="card">
          <div class="filter-bar">
            <h2>{{ c.filterTitle | tr }}</h2>
            <button type="button" class="btn" [class.on]="filtersOpen()" [attr.aria-expanded]="filtersOpen()" (click)="filtersOpen.set(!filtersOpen())">
              <app-icon name="filter" />{{ ['تصفية متقدمة', 'Advanced filter'] | tr }}
            </button>
          </div>
          @if (filtersOpen()) {
          <div class="card-body stack filters open">
            <app-fields [fields]="c.filters" [(values)]="values" />
            <div class="row form-actions"><button type="button" class="btn primary" (click)="fb.toast(['تم تطبيق الفلاتر', 'Filters applied'])"><app-icon name="filter" />{{ c.applyLabel ?? ['تصفية', 'Filter'] | tr }}</button></div>
          </div>
          }
        </section>
      }
      @if (c.chart) {
        <section class="card">
          <div class="card-head"><h2>{{ ['نظرة سريعة - توزيع الفترات حسب الحالة', 'Periods by status'] | tr }}</h2></div>
          <div class="card-body"><app-bar-chart [series]="[{ label: ['مفتوحة', 'Open'], a: 2 }, { label: ['مقفلة', 'Closed'], a: 4 }, { label: ['مؤمنة', 'Locked'], a: 6 }]" /></div>
        </section>
      }
      <div class="cards">
        @for (k of c.cards; track $index) {
          <section class="card hub">
            <span class="ico"><app-icon [name]="k.icon" [size]="18" /></span>
            <h2>{{ k.title | tr }}</h2>
            <p class="muted small">{{ k.desc | tr }}</p>
            <div class="row">
              @for (l of k.links; track $index) {
                @if (l.link) { <a class="btn" [routerLink]="l.link">{{ l.label | tr }}</a> }
                @else { <button type="button" class="btn" [class.danger]="l.danger" (click)="run(l)">{{ l.label | tr }}</button> }
              }
            </div>
          </section>
        }
      </div>
      @if (c.notes) { <div class="notice warn"><app-icon name="alert" /><div><b>{{ ['ملاحظات مهمة:', 'Notes:'] | tr }}</b><ul>@for (n of c.notes; track $index) { <li>{{ n | tr }}</li> }</ul></div></div> }
    </div>
  `,
  styles: `
    .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; }
    .hub { padding: 18px 20px; display: flex; flex-direction: column; gap: 8px; }
    .hub p { margin: 0; flex: 1; }
    .ico { width: 34px; height: 34px; border-radius: 8px; display: grid; place-items: center; background: var(--primary-soft); color: var(--primary); }
  `,
})
export class HubPage {
  protected readonly fb = inject(Feedback);
  readonly hub = input.required<() => HubConfig>();
  protected readonly config = computed(() => this.hub()());
  protected readonly filtersOpen = linkedSignal(() => { this.config(); return false; });
  protected readonly values = linkedSignal<Record<string, string | boolean | number>>(() => Object.fromEntries((this.config().filters ?? []).map((f) => [f.key, f.value ?? ''])));
  protected run(l: HubCard['links'][number]) {
    if (l.confirm) this.fb.confirm({ title: l.label, message: l.confirm, danger: l.danger, accept: () => this.fb.demo() });
    else this.fb.demo();
  }
}
