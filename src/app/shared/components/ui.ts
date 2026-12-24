import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from './icon';
import { L, Text, TrPipe, Ui } from '../../core/i18n';
import { Feedback } from '../../core/feedback';
import { Action, Stat } from '../../features/accounting/models/page.models';

export interface Crumb { label: L | string; link?: string; }

@Component({
  selector: 'app-actions',
  imports: [RouterLink, Icon, TrPipe],
  template: `
    @for (a of actions(); track $index) {
      @if (a.link) {
        <a class="btn" [class.primary]="a.kind === 'primary'" [class.danger]="a.kind === 'danger'" [routerLink]="a.link">
          @if (a.icon) { <app-icon [name]="a.icon" /> }{{ a.label | tr }}</a>
      } @else {
        <button type="button" class="btn" [class.primary]="a.kind === 'primary'" [class.danger]="a.kind === 'danger'" (click)="run(a)">
          @if (a.icon) { <app-icon [name]="a.icon" /> }{{ a.label | tr }}</button>
      }
    }
  `,
  styles: `:host { display: flex; flex-wrap: wrap; gap: 8px; }`,
})
export class ActionBar {
  private readonly fb = inject(Feedback);
  readonly actions = input<Action[]>([]);
  readonly csvData = input<(() => string[][]) | null>(null);

  run(a: Action) {
    const done = () => {
      if (a.print) window.print();
      else if (a.csv && this.csvData()) this.download(this.csvData()!());
      else if (a.toast) this.fb.toast(a.toast);
      else this.fb.demo();
    };
    if (a.confirm) this.fb.confirm({ title: a.label, message: a.confirm, danger: a.kind === 'danger', accept: done });
    else done();
  }

  private download(rows: string[][]) {
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'mock-data.csv' });
    a.click();
    URL.revokeObjectURL(url);
  }
}

@Component({
  selector: 'app-page-header',
  imports: [RouterLink, ActionBar, TrPipe],
  template: `
    <header>
      <div class="text">
        @if (crumbs().length) {
          <nav class="crumbs" aria-label="breadcrumb">
            @for (c of crumbs(); track $index; let last = $last) {
              @if (c.link) { <a [routerLink]="c.link">{{ c.label | tr }}</a> } @else { <span>{{ c.label | tr }}</span> }
              @if (!last) { <span aria-hidden="true">/</span> }
            }
          </nav>
        }
        <h1>{{ heading() | tr }}</h1>
        @if (description()) { <p>{{ description() | tr }}</p> }
      </div>
      <app-actions class="no-print" [actions]="actions()" [csvData]="csvData()" />
    </header>
  `,
  styles: `
    header { position: relative; isolation: isolate; overflow: hidden; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; padding: 26px 30px;
      border-radius: var(--radius); border: 1px solid color-mix(in srgb, var(--primary) 20%, var(--border)); box-shadow: var(--shadow);
      background: linear-gradient(105deg, color-mix(in srgb, var(--primary) 16%, var(--surface)), color-mix(in srgb, var(--primary) 6%, var(--surface)) 55%, var(--surface)); }
    :host-context([dir='rtl']) header { background: linear-gradient(255deg, color-mix(in srgb, var(--primary) 16%, var(--surface)), color-mix(in srgb, var(--primary) 6%, var(--surface)) 55%, var(--surface)); }
    header::before { content: ''; position: absolute; inset-block: 0; inset-inline-start: 0; width: 5px; background: linear-gradient(var(--primary), var(--primary-2)); }
    header::after { content: ''; position: absolute; z-index: -1; width: 220px; height: 220px; border-radius: 50%; inset-block-start: -130px; inset-inline-end: 22%; border: 34px solid color-mix(in srgb, var(--primary) 7%, transparent); }
    .text { min-width: 0; }
    .crumbs { display: flex; gap: 6px; font-size: 12px; color: var(--muted); margin-block-end: 10px; flex-wrap: wrap; }
    .crumbs a { color: var(--muted); } .crumbs a:hover { color: var(--primary); }
    h1 { margin: 0; }
    p { margin: 10px 0 0; color: var(--muted); }
  `,
})
export class PageHeader {
  readonly heading = input.required<Text>();
  readonly description = input<Text>();
  readonly crumbs = input<Crumb[]>([]);
  readonly actions = input<Action[]>([]);
  readonly csvData = input<(() => string[][]) | null>(null);
}

@Component({
  selector: 'app-stats',
  imports: [Icon, TrPipe],
  template: `
    <div class="stats">
      @for (s of items(); track $index) {
        <div class="card stat">
          <div class="top"><span class="muted small">{{ s.label | tr }}</span><span class="ico" [attr.data-tone]="s.tone ?? 'primary'"><app-icon [name]="s.icon" /></span></div>
          <div class="value"><span class="num">{{ s.value | tr }}</span></div>
          @if (s.hint) { <div class="muted small">{{ s.hint | tr }}</div> }
        </div>
      }
    </div>
  `,
  styles: `
    .stat { padding: 20px 22px; animation: rise .45s cubic-bezier(.2, .7, .2, 1) backwards; }
    .stat:nth-child(2) { animation-delay: .07s; } .stat:nth-child(3) { animation-delay: .14s; } .stat:nth-child(n + 4) { animation-delay: .21s; }
    .stat:hover { transform: translateY(-3px); box-shadow: var(--shadow-hover); }
    .top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .ico { width: 42px; height: 42px; border-radius: 12px; display: grid; place-items: center; background: var(--primary-soft); color: var(--primary); }
    .ico[data-tone='info'] { background: var(--info-soft); color: var(--info); }
    .ico[data-tone='warn'] { background: var(--warn-soft); color: var(--warn); }
    .ico[data-tone='danger'] { background: var(--danger-soft); color: var(--danger); }
    .ico[data-tone='violet'] { background: var(--violet-soft); color: var(--violet); }
    .value { font-size: 26px; font-weight: 700; margin-block-start: 8px; }
  `,
})
export class StatCards {
  readonly items = input.required<Stat[]>();
}

const STATUS: Record<string, [L, string]> = {
  posted: [['مرحل', 'Posted'], 'ok'], draft: [['غير مرحل', 'Unposted'], 'warn'], approved: [['معتمد', 'Approved'], 'info'],
  created: [['قيد منشأ', 'Created'], 'warn'], reviewed: [['مرحل للمراجعة', 'In review'], 'info'], final: [['معتمد نهائياً', 'Final'], 'ok'],
  missing: [['غير موجود', 'Missing'], 'muted'], reversed: [['له قيود عكسية', 'Reversed'], 'violet'], failed: [['فشل', 'Failed'], 'danger'],
  success: [['نجح', 'Succeeded'], 'ok'], open: [['مفتوحة', 'Open'], 'ok'], closed: [['مقفلة', 'Closed'], 'danger'], locked: [['مؤمنة', 'Locked'], 'muted'],
  active: [['نشط', 'Active'], 'ok'], inactive: [['غير نشط', 'Inactive'], 'muted'], current: [['الحالية', 'Current'], 'info'],
  pending_review: [['في انتظار المراجعة', 'Pending review'], 'warn'], payment_ready: [['جاهزة للدفع', 'Ready to pay'], 'info'], paid: [['مدفوعة', 'Paid'], 'ok'],
  partially_paid: [['مدفوعة جزئياً', 'Partly paid'], 'violet'], unpaid: [['غير مدفوعة', 'Unpaid'], 'warn'], hold: [['معلقة', 'On hold'], 'danger'], cancelled: [['ملغية', 'Cancelled'], 'muted'],
  scheduled: [['مجدولة', 'Scheduled'], 'warn'], processed: [['تم التنفيذ', 'Processed'], 'ok'], bounced: [['مرتدة', 'Bounced'], 'danger'],
  confirmed: [['مؤكد', 'Confirmed'], 'info'], transferred: [['مرحل للحسابات', 'Transferred'], 'ok'], pending: [['قيد الانتظار', 'Pending'], 'warn'], skipped: [['تم التخطي', 'Skipped'], 'muted'],
  cleared: [['تم الصرف', 'Cleared'], 'ok'], uncleared: [['تحت الصرف', 'In clearing'], 'warn'], signed: [['موقّعة', 'Signed'], 'ok'], unsigned: [['بانتظار التوقيع', 'Awaiting signature'], 'warn'],
  draft_doc: [['مسودة', 'Draft'], 'muted'], void: [['تالف', 'Void'], 'danger'],
  unread: [['غير مقروءة', 'Unread'], 'info'], read: [['مقروءة', 'Read'], 'muted'], rejected: [['مرفوض', 'Rejected'], 'danger'], submitted: [['قيد الاعتماد', 'Submitted'], 'warn'],
  urgent: [['عاجلة', 'Urgent'], 'danger'], high: [['مهمة', 'High'], 'warn'], normal: [['عادية', 'Normal'], 'muted'], matured: [['مستحقة', 'Matured'], 'warn'], broken: [['مكسورة', 'Broken'], 'danger'],
  done: [['تم', 'Done'], 'ok'], processing: [['قيد التنفيذ', 'Processing'], 'info'], low: [['منخفض', 'Low'], 'warn'], out: [['نفد', 'Out of stock'], 'danger'], ok: [['متوفر', 'Available'], 'ok'],
  expired: [['منتهي', 'Expired'], 'danger'], near: [['قارب على الانتهاء', 'Expiring soon'], 'warn'], retired: [['مستبعد', 'Retired'], 'muted'], maintenance: [['تحت الصيانة', 'Maintenance'], 'warn'],
  calculated: [['محسوب', 'Calculated'], 'info'],
  completed: [['مكتمل', 'Completed'], 'ok'], partial: [['جزئي', 'Partial'], 'warn'], terminated: [['منتهي', 'Terminated'], 'danger'], on_leave: [['في إجازة', 'On leave'], 'info'],
  balanced: [['متوازن', 'Balanced'], 'ok'], unbalanced: [['غير متوازن', 'Unbalanced'], 'danger'], none: [['—', '—'], 'muted'],
};

@Component({
  selector: 'app-badge',
  imports: [TrPipe],
  template: `<span [attr.data-tone]="meta()[1]">{{ meta()[0] | tr }}</span>`,
  styles: `
    span { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 500; border: 1px solid; white-space: nowrap; }
    [data-tone='ok'] { color: var(--ok); background: var(--ok-soft); border-color: color-mix(in srgb, var(--ok) 25%, transparent); }
    [data-tone='warn'] { color: var(--warn); background: var(--warn-soft); border-color: color-mix(in srgb, var(--warn) 25%, transparent); }
    [data-tone='info'] { color: var(--info); background: var(--info-soft); border-color: color-mix(in srgb, var(--info) 25%, transparent); }
    [data-tone='danger'] { color: var(--danger); background: var(--danger-soft); border-color: color-mix(in srgb, var(--danger) 25%, transparent); }
    [data-tone='violet'] { color: var(--violet); background: var(--violet-soft); border-color: color-mix(in srgb, var(--violet) 25%, transparent); }
    [data-tone='muted'] { color: var(--muted); background: var(--surface-2); border-color: var(--border); }
  `,
})
export class StatusBadge {
  readonly status = input.required<string>();
  protected readonly meta = computed(() => STATUS[this.status()] ?? STATUS['none']);
}

@Component({
  selector: 'app-empty',
  imports: [Icon, TrPipe],
  template: `<app-icon name="inbox" [size]="28" /><p>{{ message() | tr }}</p><ng-content />`,
  styles: `:host { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 32px 16px; color: var(--muted); text-align: center; } p { margin: 0; }`,
})
export class EmptyState {
  readonly message = input<Text>(['لا توجد بيانات', 'No data']);
}

export interface Series { label: L | string; a: number; b?: number; }

@Component({
  selector: 'app-bar-chart',
  imports: [TrPipe],
  template: `
    @if (legend(); as lg) {
      <div class="legend"><span><i></i>{{ lg[0] | tr }}</span>@if (lg[1]) { <span><i class="b"></i>{{ lg[1] | tr }}</span> }</div>
    }
    <div class="chart">
      @for (s of series(); track $index) {
        <div class="group">
          <div class="bars">
            <div class="bar" [style.height.%]="pct(s.a)" [title]="s.a.toLocaleString('en-US')"></div>
            @if (s.b !== undefined) { <div class="bar b" [style.height.%]="pct(s.b)" [title]="s.b.toLocaleString('en-US')"></div> }
          </div>
          <span class="muted small">{{ s.label | tr }}</span>
        </div>
      }
    </div>
  `,
  styles: `
    :host { display: block; }
    .chart { display: flex; gap: 10px; height: 200px; overflow-x: auto; }
    .group { flex: 1; min-width: 44px; display: flex; flex-direction: column; align-items: center; gap: 6px; }
    .bars { flex: 1; display: flex; align-items: flex-end; justify-content: center; gap: 4px; width: 100%; border-block-end: 1px solid var(--border); }
    .bar { width: 40%; max-width: 30px; background: var(--primary); border-radius: 6px 6px 0 0; transform-origin: bottom; animation: grow .7s cubic-bezier(.2, .7, .2, 1) backwards; }
    .bar.b, i.b { background: var(--chart-2); }
    .legend { display: flex; gap: 16px; font-size: 12px; margin-block-end: 10px; }
    i { display: inline-block; width: 9px; height: 9px; border-radius: 2px; background: var(--primary); margin-inline-end: 6px; }
  `,
})
export class BarChart {
  readonly series = input.required<Series[]>();
  readonly legend = input<L[] | null>(null);
  private readonly max = computed(() => Math.max(1, ...this.series().flatMap((s) => [Math.abs(s.a), Math.abs(s.b ?? 0)])));
  protected pct(v: number) { return (Math.abs(v) / this.max()) * 100; }
}
