import { Component, computed, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PageHeader, StatCards, StatusBadge, EmptyState } from '../../../shared/components/ui';
import { Icon } from '../../../shared/components/icon';
import { money } from '../../../shared/components/data-table';
import { TrPipe, Ui } from '../../../core/i18n';
import { ACCOUNTS, ACCOUNT_TYPES, Account, typeLabel } from '../../../shared/mock-data/accounting';
import { Action, Stat } from '../models/page.models';
import { crumbs, here } from '../pages/common';

import { Select, SelectOption } from '../../../shared/components/select';

@Component({
  selector: 'app-account-tree',
  imports: [NgTemplateOutlet, FormsModule, RouterLink, PageHeader, StatCards, StatusBadge, EmptyState, Icon, TrPipe, Select],
  template: `
    <div class="stack">
      <app-page-header [heading]="['الحسابات المحاسبية', 'Chart of accounts']" [description]="['إدارة شاملة لجميع الحسابات المحاسبية في النظام', 'Manage every account in the system']" [crumbs]="crumbs" [actions]="actions" [csvData]="csv" />
      <app-stats [items]="stats" />
      <section class="card">
        <div class="card-body fields">
          <input class="control" type="search" [ngModel]="q()" (ngModelChange)="q.set($event)" [placeholder]="['البحث بالكود أو الاسم', 'Search by code or name'] | tr" [attr.aria-label]="['البحث', 'Search'] | tr" />
          <label class="small muted">{{ ['نوع الحساب', 'Type'] | tr }}<app-select [options]="typeOptions" [ngModel]="type()" (ngModelChange)="type.set($event)" [ariaLabel]="['نوع الحساب', 'Type'] | tr" /></label>
          <label class="small muted">{{ ['المستوى', 'Level'] | tr }}<app-select [options]="levelOptions" [ngModel]="level()" (ngModelChange)="level.set($event)" [ariaLabel]="['المستوى', 'Level'] | tr" /></label>
          <label class="small muted">{{ ['الحالة', 'Status'] | tr }}<app-select [options]="statusOptions" [ngModel]="status()" (ngModelChange)="status.set($event)" [ariaLabel]="['الحالة', 'Status'] | tr" /></label>
        </div>
      </section>
      <section class="card">
        <div class="card-head">
          <h2>{{ ['العرض الشجري', 'Tree view'] | tr }} <span class="muted small">({{ visible().size }})</span></h2>
          <div class="row">
            <span class="btn primary">{{ ['شجرة', 'Tree'] | tr }}</span><a class="btn" routerLink="/accounting/accounts">{{ ['قائمة', 'List'] | tr }}</a>
            <button type="button" class="btn" (click)="expandAll()">{{ ['توسيع الكل', 'Expand all'] | tr }}</button>
            <button type="button" class="btn" (click)="open.set(empty)">{{ ['طي الكل', 'Collapse all'] | tr }}</button>
          </div>
        </div>
        <div class="tree">
          <div class="node head muted small"><span class="twist"></span><span class="code">{{ ['الكود', 'Code'] | tr }}</span><span class="name">{{ ['اسم الحساب', 'Account'] | tr }}</span><span class="col">{{ ['الحساب الرئيسي', 'Parent'] | tr }}</span><span class="col">{{ ['نوع الحساب', 'Type'] | tr }}</span><span class="col">{{ ['المستوى', 'Level'] | tr }}</span><span class="col">{{ ['الحالة', 'Status'] | tr }}</span><span class="balance">{{ ['الرصيد', 'Balance'] | tr }}</span><span class="tools"></span></div>
          @if (visible().size) { <ng-container *ngTemplateOutlet="nodes; context: { $implicit: '' }" /> }
          @else { <app-empty [message]="['لا توجد حسابات تطابق معايير البحث', 'No accounts match']" /> }
        </div>
      </section>
    </div>

    <ng-template #nodes let-parent>
      @for (a of children(parent); track a.code) {
        <div class="node" [style.padding-inline-start.px]="12 + (a.level - 1) * 24">
          @if (children(a.code).length) {
            <button type="button" class="twist" (click)="toggle(a.code)" [attr.aria-expanded]="isOpen(a.code)" [attr.aria-label]="a.name | tr">
              <app-icon [name]="isOpen(a.code) ? 'chevronDown' : ui.dir() === 'rtl' ? 'chevronStart' : 'chevronEnd'" />
            </button>
          } @else { <span class="twist"></span> }
          <span class="code num">{{ a.code }}</span>
          <span class="name">{{ a.name | tr }}</span>
          <span class="col num muted small">{{ a.parent || '—' }}</span>
          <span class="col muted small">{{ typeName(a.type) | tr }}</span>
          <span class="col num muted small">{{ a.level }}</span>
          <span class="col"><app-badge [status]="a.active ? 'active' : 'inactive'" /></span>
          <span class="num balance">{{ fmt(a.balance) }}</span>
          <span class="tools">
            <a class="btn icon" routerLink="/accounting/accounts/new-level3" [title]="['إضافة حساب فرعي', 'Add sub-account'] | tr"><app-icon name="plus" /></a>
            <a class="btn icon" [routerLink]="['/accounting/accounts', a.code, 'edit']" [title]="['تعديل الحساب', 'Edit'] | tr"><app-icon name="edit" /></a>
            <a class="btn icon" [routerLink]="['/accounting/accounts', a.code, 'statement']" [title]="['كشف الحساب', 'Statement'] | tr"><app-icon name="file" /></a>
          </span>
        </div>
        @if (isOpen(a.code)) { <ng-container *ngTemplateOutlet="nodes; context: { $implicit: a.code }" /> }
      }
    </ng-template>
  `,
  styles: `
    .tree { overflow-x: auto; }
    .node { display: flex; align-items: center; gap: 10px; padding-block: 6px; padding-inline-end: 12px; border-block-end: 1px solid var(--border); min-width: 860px; }
    .col { width: 96px; flex: none; } .head { font-weight: 600; }
    .node:hover { background: var(--surface-2); }
    .twist { width: 22px; height: 22px; display: grid; place-items: center; border: 0; background: none; padding: 0; flex: none; }
    .code { color: var(--primary); font-weight: 600; min-width: 42px; } .name { flex: 1; } .balance { min-width: 120px; text-align: end; }
    .tools { display: flex; gap: 4px; min-width: 112px; }
  `,
})
export class AccountTree {
  protected readonly ui = inject(Ui);
  protected readonly crumbs = crumbs(here('شجرة الحسابات', 'Chart of accounts'));
  protected readonly typeOptions: SelectOption[] = [{ value: '', label: ['جميع الأنواع', 'All types'] }, ...ACCOUNT_TYPES];
  protected readonly levelOptions: SelectOption[] = [{ value: 0, label: ['جميع المستويات', 'All levels'] }, ...[1, 2, 3, 4, 5, 6].map((l) => ({ value: l, label: [`المستوى ${l}`, `Level ${l}`] as const }))];
  protected readonly statusOptions: SelectOption[] = [{ value: '', label: ['جميع الحالات', 'All statuses'] }, { value: 'active', label: ['نشط', 'Active'] }, { value: 'inactive', label: ['غير نشط', 'Inactive'] }];
  protected readonly typeName = typeLabel;
  protected readonly fmt = money;
  protected readonly empty = new Set<string>();
  protected readonly actions: Action[] = [
    { label: ['حساب جديد', 'New account'], icon: 'plus', kind: 'primary', link: '/accounting/accounts/new' },
    { label: ['تصدير Excel', 'Export Excel'], icon: 'download', csv: true },
    { label: ['رفع شجرة', 'Upload tree'], icon: 'upload', link: '/accounting/accounts/upload' },
    { label: ['إصلاح ربط الحسابات', 'Repair account links'], icon: 'link', confirm: ['إعادة ربط الحسابات بالشركة الحالية؟', 'Re-link accounts to the current company?'] },
  ];
  protected readonly stats: Stat[] = [
    { label: ['إجمالي الحسابات', 'Accounts'], value: ACCOUNTS.length, icon: 'tree' },
    { label: ['نشط', 'Active'], value: ACCOUNTS.filter((a) => a.active).length, icon: 'checkCircle', tone: 'info' },
    { label: ['غير نشط', 'Inactive'], value: ACCOUNTS.filter((a) => !a.active).length, icon: 'ban', tone: 'warn' },
    { label: ['مستويات', 'Levels'], value: 3, icon: 'layers', tone: 'violet' },
  ];
  protected readonly q = signal('');
  protected readonly type = signal('');
  protected readonly level = signal(0);
  protected readonly status = signal('');
  protected readonly open = signal(new Set(['1', '11']));
  private readonly filtering = computed(() => !!(this.q().trim() || this.type() || this.level() || this.status()));
  /** Matching accounts plus their ancestors, so the hierarchy stays readable while filtering. */
  protected readonly visible = computed(() => {
    const q = this.q().trim().toLowerCase();
    const hits = ACCOUNTS.filter((a) => (!q || `${a.code} ${a.name.join(' ')}`.toLowerCase().includes(q)) && (!this.type() || a.type === this.type())
      && (!this.level() || a.level === this.level()) && (!this.status() || a.active === (this.status() === 'active')));
    const set = new Set<string>();
    for (let a of hits) { set.add(a.code); while (a.parent) { a = ACCOUNTS.find((x) => x.code === a.parent)!; set.add(a.code); } }
    return set;
  });
  protected children(parent: string): Account[] { return ACCOUNTS.filter((a) => a.parent === parent && this.visible().has(a.code)); }
  protected isOpen(code: string) { return this.filtering() || this.open().has(code); }
  protected toggle(code: string) { this.open.update((s) => { const n = new Set(s); n.has(code) ? n.delete(code) : n.add(code); return n; }); }
  protected expandAll() { this.open.set(new Set(ACCOUNTS.map((a) => a.code))); }
  protected csv = () => [['code', 'name', 'type', 'balance'], ...ACCOUNTS.filter((a) => this.visible().has(a.code)).map((a) => [a.code, this.ui.t(a.name), this.ui.t(typeLabel(a.type)), String(a.balance)])];
}
