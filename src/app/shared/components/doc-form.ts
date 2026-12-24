import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PageHeader, StatCards, EmptyState, Crumb } from './ui';
import { Fields } from './fields';
import { Icon } from './icon';
import { Select, SelectOption } from './select';
import { money } from './data-table';
import { L, TrPipe } from '../../core/i18n';
import { Feedback } from '../../core/feedback';
import { Action, Field, Stat } from '../../features/accounting/models/page.models';

export type DocLine = Record<string, string | number | null>;
export interface LineColumn {
  key: string;
  label: L;
  type: 'select' | 'text' | 'number' | 'calc';
  /** Must return a stable array for a given line, or the dropdown re-renders forever. */
  options?: (line: DocLine) => SelectOption[];
  calc?: (line: DocLine) => number;
  /** Fields reset when this one changes. */
  clears?: string[];
  wide?: boolean;
}
export interface DocConfig {
  title: L;
  desc?: L;
  crumbs: Crumb[];
  actions?: Action[];
  header: Field[];
  linesTitle: L;
  columns: LineColumn[];
  lines: DocLine[];
  totals: (lines: DocLine[]) => Stat[];
  /** Returns why the document cannot be saved yet. */
  check?: (lines: DocLine[], header: Record<string, string | boolean | number>) => L | null;
  attachments?: boolean;
  submit: { label: L; link: string };
  draft?: L;
}
export type DocFactory = (id?: string) => DocConfig;

/** Header fields + editable line grid + totals + attachments, used by invoices and revenue entries. */
@Component({
  selector: 'app-doc-form',
  imports: [FormsModule, PageHeader, StatCards, EmptyState, Fields, Icon, Select, TrPipe],
  template: `
    @let c = config();
    <div class="stack">
      <app-page-header [heading]="c.title" [description]="c.desc" [crumbs]="c.crumbs" [actions]="c.actions ?? []" />

      <section class="card">
        <div class="card-head"><h2>{{ ['البيانات الأساسية', 'Main details'] | tr }}</h2></div>
        <div class="card-body"><app-fields [fields]="c.header" [(values)]="values" [showErrors]="submitted()" /></div>
      </section>

      <section class="card">
        <div class="card-head">
          <h2>{{ c.linesTitle | tr }} <span class="muted small">({{ lines().length }})</span></h2>
          <div class="row">
            @if (lines().length) { <button type="button" class="btn" (click)="copyLast()"><app-icon name="journal" />{{ ['نسخ السطر الأخير', 'Copy last line'] | tr }}</button> }
            <button type="button" class="btn primary" (click)="add()"><app-icon name="plus" />{{ ['إضافة سطر', 'Add line'] | tr }}</button>
          </div>
        </div>
        @if (lines().length) {
          <div class="table-wrap">
            <table class="table lines">
              <thead><tr><th>#</th>@for (col of c.columns; track col.key) { <th>{{ col.label | tr }}</th> }<th></th></tr></thead>
              <tbody>
                @for (l of lines(); track l['id']; let i = $index) {
                  <tr>
                    <td><span class="num">{{ i + 1 }}</span></td>
                    @for (col of c.columns; track col.key) {
                      <td [class.acc]="col.wide">
                        @switch (col.type) {
                          @case ('select') { <app-select [options]="col.options!(l)" [ngModel]="l[col.key]" (ngModelChange)="patch(l, col, $event)" [ariaLabel]="col.label | tr" /> }
                          @case ('calc') { <span class="num">{{ fmt(col.calc!(l)) }}</span> }
                          @default { <input class="control" [type]="col.type" [ngModel]="l[col.key]" (ngModelChange)="patch(l, col, $event)" [attr.aria-label]="col.label | tr" /> }
                        }
                      </td>
                    }
                    <td><button type="button" class="btn icon danger" (click)="removeLine(l)" [attr.aria-label]="['حذف السطر', 'Remove line'] | tr"><app-icon name="trash" /></button></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <app-empty [message]="['ابدأ بإضافة سطور المستند', 'Start by adding lines']" />
        }
      </section>

      <app-stats [items]="totals()" />

      @if (c.attachments) {
        <section class="card">
          <div class="card-head">
            <h2>{{ ['المرفقات', 'Attachments'] | tr }} <span class="muted small">({{ files().length }})</span></h2>
            <label class="btn"><app-icon name="upload" />{{ ['إضافة مرفقات', 'Add files'] | tr }}<input #pick type="file" multiple hidden (change)="addFiles(pick)" /></label>
          </div>
          @if (files().length) {
            <ul class="files">@for (f of files(); track $index; let i = $index) { <li><app-icon name="paperclip" /><span>{{ f }}</span><input class="control note" [attr.aria-label]="['وصف المرفق', 'Attachment description'] | tr" [placeholder]="['وصف المرفق', 'Attachment description'] | tr" /><button type="button" class="btn icon danger" (click)="removeFile(i)" [attr.aria-label]="['حذف', 'Remove'] | tr"><app-icon name="trash" /></button></li> }</ul>
          }
        </section>
      }

      <div class="row form-actions">
        <button type="button" class="btn primary" (click)="save()"><app-icon name="check" />{{ c.submit.label | tr }}</button>
        @if (c.draft) { <button type="button" class="btn" (click)="saveDraft()">{{ c.draft | tr }}</button> }
        <button type="button" class="btn" (click)="cancel()">{{ ['إلغاء', 'Cancel'] | tr }}</button>
      </div>
    </div>
  `,
  styles: `
    .lines th, .lines td { padding-inline: 8px; } .lines td .control { min-width: 100px; }
    .files { list-style: none; margin: 0; padding: 12px 24px; }
    .files li { display: flex; align-items: center; gap: 10px; padding-block: 6px; } .files li span { flex: 1; } .files .note { flex: 1; }
  `,
})
export class DocForm {
  private readonly fb = inject(Feedback);
  private readonly router = inject(Router);
  readonly doc = input.required<DocFactory>();
  readonly id = input<string>();
  protected readonly config = computed(() => this.doc()(this.id()));
  protected readonly values = linkedSignal<Record<string, string | boolean | number>>(() => Object.fromEntries(this.config().header.map((f) => [f.key, f.value ?? ''])));
  protected readonly lines = linkedSignal<DocLine[]>(() => this.config().lines);
  protected readonly files = signal<string[]>([]);
  protected readonly submitted = linkedSignal(() => { this.config(); return false; });
  protected readonly totals = computed(() => this.config().totals(this.lines()));
  protected readonly fmt = money;
  private next = 1000;

  protected add() {
    const blank = Object.fromEntries(this.config().columns.filter((c) => c.type !== 'calc').map((c) => [c.key, c.type === 'number' ? null : '']));
    this.lines.update((l) => [...l, { ...blank, id: this.next++ }]);
  }
  protected copyLast() { this.lines.update((l) => [...l, { ...l[l.length - 1], id: this.next++ }]); }
  protected removeLine(line: DocLine) { this.lines.update((l) => l.filter((x) => x !== line)); }
  protected patch(line: DocLine, col: LineColumn, value: string | number) {
    const reset = Object.fromEntries((col.clears ?? []).map((k) => [k, col.type === 'number' && value !== null ? null : '']));
    this.lines.update((l) => l.map((x) => (x['id'] === line['id'] ? { ...x, ...(value === null || value === '' ? {} : reset), [col.key]: value } : x)));
  }
  protected addFiles(el: HTMLInputElement) { this.files.update((f) => [...f, ...Array.from(el.files ?? [], (x) => x.name)]); el.value = ''; }
  protected removeFile(i: number) { this.files.update((f) => f.filter((_, k) => k !== i)); }

  protected save() {
    this.submitted.set(true);
    const c = this.config();
    if (c.header.some((f) => f.required && !this.values()[f.key])) return this.fb.toast(['أكمل الحقول المطلوبة', 'Complete the required fields']);
    if (!this.lines().length) return this.fb.toast(['أضف سطراً واحداً على الأقل', 'Add at least one line']);
    const problem = c.check?.(this.lines(), this.values());
    if (problem) return this.fb.toast(problem);
    this.finish(['تم الحفظ محلياً (بيانات تجريبية)', 'Saved locally (mock data)']);
  }
  protected saveDraft() { this.finish(['تم حفظ المسودة محلياً', 'Draft saved locally']); }
  protected cancel() { this.router.navigateByUrl(this.config().submit.link); }
  private finish(message: L) { this.fb.toast(message); this.router.navigateByUrl(this.config().submit.link); }
}
