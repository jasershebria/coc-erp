import { Component, computed, inject, input, linkedSignal, model, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';
import { Icon } from './icon';
import { EmptyState, StatusBadge } from './ui';
import { L, Text, TrPipe, Ui } from '../../core/i18n';
import { Feedback } from '../../core/feedback';
import { Column, Row, RowAction } from '../../features/accounting/models/page.models';

export const money = (v: unknown) => Number(v ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

@Component({
  selector: 'app-data-table',
  imports: [RouterLink, CdkMenu, CdkMenuItem, CdkMenuTrigger, Icon, EmptyState, StatusBadge, TrPipe],
  template: `
    @if (rows().length) {
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              @if (selectable()) { <th class="tight"><input type="checkbox" [checked]="allSelected()" (change)="toggleAll()" [attr.aria-label]="['تحديد الكل', 'Select all'] | tr" /></th> }
              @for (c of columns(); track c.key) {
                <th [attr.aria-sort]="sort()?.key === c.key ? (sort()!.dir === 1 ? 'ascending' : 'descending') : null">
                  <button type="button" (click)="sortBy(c.key)">{{ c.label | tr }}@if (sort()?.key === c.key) { <span>{{ sort()!.dir === 1 ? '↑' : '↓' }}</span> }</button>
                </th>
              }
              @if (rowActions().length) { <th class="tight">{{ ['الإجراءات', 'Actions'] | tr }}</th> }
            </tr>
          </thead>
          <tbody>
            @for (r of pageRows(); track r.id) {
              <tr>
                @if (selectable()) { <td class="tight"><input type="checkbox" [checked]="selected().has(r.id)" (change)="toggle(r.id)" [attr.aria-label]="'#' + r.id" /></td> }
                @for (c of columns(); track c.key) {
                  <td [style.padding-inline-start.px]="c.indentKey ? 20 + +(r[c.indentKey] ?? 0) * 18 : null">
                    @switch (c.type) {
                      @case ('status') { <app-badge [status]="$any(r[c.key])" /> }
                      @case ('money') { <span class="num">{{ fmt(r[c.key]) }}</span> }
                      @case ('progress') {
                        <span class="progress"><span><i [style.width.%]="min($any(r[c.key]))" [class.over]="+$any(r[c.key]) > 100"></i></span><span class="num">{{ r[c.key] }}%</span></span>
                      }
                      @default {
                        @if (c.link && c.link(r); as href) { <a [routerLink]="href"><span [class.num]="c.type === 'num' || c.type === 'date'">{{ $any(r[c.key]) | tr }}</span></a> }
                        @else { <span [class.num]="c.type === 'num' || c.type === 'date'">{{ $any(r[c.key]) | tr }}</span> }
                      }
                    }
                  </td>
                }
                @if (rowActions().length) {
                  <td class="tight">
                    <button type="button" class="btn icon" [cdkMenuTriggerFor]="menu" [cdkMenuTriggerData]="{ $implicit: r }" [attr.aria-label]="['الإجراءات', 'Actions'] | tr"><app-icon name="more" /></button>
                  </td>
                }
              </tr>
            }
          </tbody>
          @if (hasTotals()) {
            <tfoot>
              <tr>
                @if (selectable()) { <td></td> }
                @for (c of columns(); track c.key; let first = $first) {
                  <td>@if (first) { {{ ['الإجمالي', 'Total'] | tr }} } @else if (c.total) { <span class="num">{{ fmt(sum(c.key)) }}</span> }</td>
                }
                @if (rowActions().length) { <td></td> }
              </tr>
            </tfoot>
          }
        </table>
      </div>
      @if (rows().length > size()) {
        <div class="pager no-print">
          <span class="muted small">{{ range() }}</span>
          <div class="row">
            <button type="button" class="btn" [disabled]="page() === 1" (click)="page.set(page() - 1)">{{ ['السابق', 'Previous'] | tr }}</button>
            @for (p of pages(); track p) { <button type="button" class="btn icon" [class.primary]="p === page()" (click)="page.set(p)">{{ p }}</button> }
            <button type="button" class="btn" [disabled]="page() === pages().length" (click)="page.set(page() + 1)">{{ ['التالي', 'Next'] | tr }}</button>
          </div>
        </div>
      }
    } @else {
      <app-empty [message]="emptyMessage()" />
    }

    <ng-template #menu let-r>
      <div class="menu" cdkMenu>
        @for (a of rowActions(); track $index) {
          @if (!a.visible || a.visible(r)) {
            @if (a.link) { <a cdkMenuItem [routerLink]="a.link(r)"><app-icon [name]="a.icon" />{{ a.label | tr }}</a> }
            @else { <button cdkMenuItem type="button" [class.danger]="a.danger" (cdkMenuItemTriggered)="run(a, r)"><app-icon [name]="a.icon" />{{ a.label | tr }}</button> }
          }
        }
      </div>
    </ng-template>
  `,
  styles: `
    :host { display: block; }
    th button { border: 0; background: none; padding: 0; color: inherit; font-size: inherit; display: inline-flex; gap: 4px; }
    .tight { width: 1%; white-space: nowrap; }
    .progress { display: flex; align-items: center; gap: 8px; min-width: 120px; }
    .progress > span:first-child { flex: 1; height: 6px; border-radius: 4px; background: var(--border); overflow: hidden; }
    .progress i { display: block; height: 100%; background: var(--primary); } .progress i.over { background: var(--danger); }
    .pager { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; padding: 12px 20px; border-block-start: 1px solid var(--border); }
    input[type='checkbox'] { accent-color: var(--primary); }
  `,
})
export class DataTable {
  private readonly ui = inject(Ui);
  private readonly fb = inject(Feedback);
  readonly columns = input.required<Column[]>();
  readonly rows = input.required<Row[]>();
  readonly rowActions = input<RowAction[]>([]);
  readonly selectable = input(false);
  readonly size = input(10);
  readonly emptyMessage = input<Text>(['لا توجد نتائج مطابقة', 'No matching results']);
  readonly selected = model(new Set<string | number>());
  /** Emits local row mutations to the owner. */
  readonly rowChange = input<(before: Row, after: Row | null) => void>(() => {});

  protected readonly sort = signal<{ key: string; dir: 1 | -1 } | null>(null);
  protected readonly sorted = computed(() => {
    const s = this.sort();
    if (!s) return this.rows();
    return [...this.rows()].sort((a, b) => {
      const x = a[s.key], y = b[s.key];
      const r = typeof x === 'number' && typeof y === 'number' ? x - y : this.ui.t(x as Text).localeCompare(this.ui.t(y as Text), this.ui.lang(), { numeric: true });
      return r * s.dir;
    });
  });
  protected readonly pages = computed(() => Array.from({ length: Math.max(1, Math.ceil(this.rows().length / this.size())) }, (_, i) => i + 1));
  /** Back to page 1 whenever the number of rows changes (e.g. a filter is applied). */
  protected readonly page = linkedSignal({ source: () => this.rows().length, computation: () => 1 });
  protected readonly pageRows = computed(() => this.sorted().slice((this.page() - 1) * this.size(), this.page() * this.size()));
  protected readonly hasTotals = computed(() => this.columns().some((c) => c.total));
  protected readonly allSelected = computed(() => this.rows().length > 0 && this.rows().every((r) => this.selected().has(r.id)));

  protected fmt = money;
  protected min(v: number) { return Math.min(100, v); }
  protected sum(key: string) { return this.rows().reduce((n, r) => n + Number(r[key] ?? 0), 0); }
  protected range() {
    const from = (this.page() - 1) * this.size() + 1, to = Math.min(this.page() * this.size(), this.rows().length);
    return this.ui.lang() === 'ar' ? `عرض ${from}–${to} من ${this.rows().length}` : `Showing ${from}–${to} of ${this.rows().length}`;
  }
  protected sortBy(key: string) { this.sort.update((s) => (s?.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: 1 })); }
  protected toggle(id: string | number) { this.selected.update((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; }); }
  protected toggleAll() { this.selected.set(this.allSelected() ? new Set() : new Set(this.rows().map((r) => r.id))); }
  protected run(a: RowAction, r: Row) {
    const done = () => {
      if (a.apply) { this.rowChange()(r, a.apply(r)); this.fb.toast(['تم التنفيذ على البيانات التجريبية', 'Applied to the mock data']); }
      else this.fb.demo();
    };
    if (a.confirm) this.fb.confirm({ title: a.label, message: a.confirm, danger: a.danger, accept: done });
    else done();
  }
}
