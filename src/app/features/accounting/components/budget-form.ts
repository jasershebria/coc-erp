import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PageHeader, StatCards, EmptyState } from '../../../shared/components/ui';
import { Fields } from '../../../shared/components/fields';
import { Icon } from '../../../shared/components/icon';
import { money } from '../../../shared/components/data-table';
import { TrPipe } from '../../../core/i18n';
import { Feedback } from '../../../core/feedback';
import { Field, Stat } from '../models/page.models';
import { ACCOUNTS, all, branchOptions, budgetLines, budgets, fiscalYears } from '../../../shared/mock-data/accounting';
import { C_BUDGETS, crumbs, here } from '../pages/common';

interface Line { id: number; account: string; sub: string; branch: string; amount: number | null; notes: string; }
const MAX = 200;

import { Select, SelectOption, accountOptions } from '../../../shared/components/select';

@Component({
  selector: 'app-budget-form',
  imports: [FormsModule, PageHeader, StatCards, EmptyState, Fields, Icon, TrPipe, Select],
  template: `
    <div class="stack">
      <app-page-header [heading]="title()" [description]="['قم بإنشاء موازنة تقديرية شاملة مع تحديد المبالغ المتوقعة لكل حساب', 'Set the expected amount for each account']" [crumbs]="crumbs()"
        [actions]="[{ label: ['العودة للقائمة', 'Back to list'], link: '/accounting/budgets' }]" />
      <div class="notice"><app-icon name="alert" /><div>{{ ['يجب أن يكون اسم الموازنة فريداً لكل عام، واختر السنة المالية المرتبطة بها.', 'The name must be unique per year; pick its fiscal year.'] | tr }}</div></div>
      <section class="card">
        <div class="card-head"><h2>{{ ['بيانات الموازنة', 'Budget details'] | tr }}</h2></div>
        <div class="card-body"><app-fields [fields]="fields()" [(values)]="values" [showErrors]="submitted()" /></div>
      </section>
      <app-stats [items]="stats()" />
      <section class="card">
        <div class="card-head">
          <h2>{{ ['بنود الموازنة', 'Budget lines'] | tr }}</h2>
          <div class="row">
            <button type="button" class="btn danger" [disabled]="!lines().length" (click)="removeAll()">{{ ['حذف جميع السطور', 'Remove all'] | tr }}</button>
            <button type="button" class="btn primary" (click)="add()"><app-icon name="plus" />{{ ['إضافة سطر', 'Add line'] | tr }}</button>
          </div>
        </div>
        @if (lines().length) {
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>{{ ['الحساب', 'Account'] | tr }}</th><th>{{ ['الحساب التابع (المستوى 3)', 'Level-3 account'] | tr }}</th><th>{{ ['الفرع', 'Branch'] | tr }}</th><th>{{ ['مبلغ الموازنة', 'Amount'] | tr }}</th><th>{{ ['ملاحظات', 'Notes'] | tr }}</th><th>{{ ['حذف', 'Delete'] | tr }}</th></tr></thead>
              <tbody>
                @for (l of lines(); track l.id) {
                  <tr>
                    <td><app-select [options]="mainOptions" [ngModel]="l.account" (ngModelChange)="patch(l.id, { account: $event, sub: '' })" [ariaLabel]="['الحساب', 'Account'] | tr" /></td>
                    <td><app-select [options]="subOptions(l.account)" [ngModel]="l.sub" (ngModelChange)="patch(l.id, { sub: $event })" [ariaLabel]="['الحساب التابع', 'Sub-account'] | tr" /></td>
                    <td><app-select [options]="branches" [ngModel]="l.branch" (ngModelChange)="patch(l.id, { branch: $event })" [ariaLabel]="['الفرع', 'Branch'] | tr" /></td>
                    <td><input class="control" type="number" min="0" [ngModel]="l.amount" (ngModelChange)="patch(l.id, { amount: $event })" [attr.aria-label]="['المبلغ', 'Amount'] | tr" /></td>
                    <td><input class="control" [ngModel]="l.notes" (ngModelChange)="patch(l.id, { notes: $event })" [placeholder]="['ملاحظات اختيارية', 'Optional'] | tr" /></td>
                    <td><button type="button" class="btn icon danger" (click)="remove(l.id)" [attr.aria-label]="['حذف هذا السطر', 'Remove line'] | tr"><app-icon name="trash" /></button></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <app-empty [message]="['لا توجد بنود في الموازنة، اضغط على «إضافة سطر»', 'No lines yet — use “Add line”']" />
        }
      </section>
      <div class="row form-actions"><button type="button" class="btn primary" (click)="save()"><app-icon name="check" />{{ ['حفظ الموازنة', 'Save budget'] | tr }}</button></div>
    </div>
  `,
})
export class BudgetForm {
  private readonly fb = inject(Feedback);
  private readonly router = inject(Router);
  readonly id = input<string>();
  protected readonly budget = computed(() => (this.id() ? budgets().find((b) => String(b.id) === this.id()) ?? budgets()[0] : null));
  protected readonly title = computed(() => (this.budget() ? (['تعديل الموازنة التقديرية', 'Edit budget'] as const) : (['إضافة موازنة تقديرية جديدة', 'New budget'] as const)));
  protected readonly crumbs = computed(() => crumbs(C_BUDGETS, this.budget() ? here('تعديل', 'Edit') : here('موازنة جديدة', 'New budget')));
  protected readonly fields = computed<Field[]>(() => {
    const b = this.budget();
    return [
      { key: 'name', label: ['اسم الموازنة', 'Budget name'], type: 'text', required: true, value: b ? (b['name'] as readonly string[])[0] : '' },
      { key: 'fiscal', label: ['السنة المالية', 'Fiscal year'], type: 'select', required: true, value: b ? '3' : '', options: [all('اختر السنة المالية', 'Choose fiscal year'), ...fiscalYears().map((y) => ({ value: String(y.id), label: y['name'] as readonly [string, string] }))] },
      { key: 'year', label: ['العام', 'Year'], type: 'number', required: true, value: b ? String(b['year']) : '2027' },
      { key: 'start', label: ['تاريخ البداية', 'Start date'], type: 'date', required: true, value: b ? `${b['year']}-01-01` : '' },
      { key: 'end', label: ['تاريخ النهاية', 'End date'], type: 'date', required: true, value: b ? `${b['year']}-12-31` : '' },
      { key: 'description', label: ['الوصف', 'Description'], type: 'textarea' },
    ];
  });
  protected readonly values = linkedSignal<Record<string, string | boolean | number>>(() => Object.fromEntries(this.fields().map((f) => [f.key, f.value ?? ''])));
  protected readonly lines = linkedSignal<Line[]>(() => (this.budget() ? budgetLines().map((l, i) => ({ id: i + 1, account: '41', sub: String(l['code']), branch: String(l['branchKey']), amount: Number(l['budget']), notes: '' })) : []));
  protected readonly submitted = signal(false);
  private seq = 100;
  protected readonly mainOptions = accountOptions(['-- اختر الحساب الرئيسي (المستوى 2) --', '-- Level-2 account --'], ACCOUNTS.filter((a) => a.level === 2));
  private readonly subCache = new Map<string, SelectOption[]>();
  /** Cached per parent so each row keeps a stable options array. */
  protected subOptions(parent: string) {
    let list = this.subCache.get(parent);
    if (!list) this.subCache.set(parent, (list = accountOptions(['-- اختر الحساب التابع --', '-- Level-3 account --'], ACCOUNTS.filter((a) => a.level === 3 && a.parent === parent))));
    return list;
  }
  protected readonly branches = branchOptions(all('-- اختر الفرع --', '-- Branch --'));
  protected readonly stats = computed<Stat[]>(() => {
    const total = this.lines().reduce((n, l) => n + (Number(l.amount) || 0), 0), count = this.lines().length;
    return [
      { label: ['عدد الحسابات', 'Accounts'], value: count, icon: 'list' }, { label: ['إجمالي الموازنة', 'Total'], value: money(total), icon: 'wallet', tone: 'info' },
      { label: ['متوسط المبلغ', 'Average'], value: money(count ? total / count : 0), icon: 'calculator', tone: 'warn' }, { label: ['السطور المستخدمة', 'Lines used'], value: `${count} / ${MAX}`, icon: 'layers', tone: 'violet' },
    ];
  });
  protected add() { if (this.lines().length < MAX) this.lines.update((l) => [...l, { id: ++this.seq, account: '', sub: '', branch: '', amount: null, notes: '' }]); }
  protected patch(id: number, p: Partial<Line>) { this.lines.update((l) => l.map((x) => (x.id === id ? { ...x, ...p } : x))); }
  protected remove(id: number) { this.lines.update((l) => l.filter((x) => x.id !== id)); }
  protected removeAll() { this.fb.confirm({ title: ['حذف جميع السطور', 'Remove all lines'], message: ['متابعة؟', 'Continue?'], danger: true, accept: () => this.lines.set([]) }); }
  protected save() {
    this.submitted.set(true);
    if (this.fields().some((f) => f.required && !this.values()[f.key])) return this.fb.toast(['أكمل الحقول المطلوبة', 'Complete the required fields']);
    if (!this.lines().length || this.lines().some((l) => !l.account || !l.amount)) return this.fb.toast(['أضف بنداً واحداً على الأقل بحساب ومبلغ', 'Add at least one line with account and amount']);
    this.fb.toast(['تم حفظ الموازنة محلياً', 'Budget saved locally']);
    this.router.navigateByUrl('/accounting/budgets');
  }
}
