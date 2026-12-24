import { Component, computed, input, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/ui';
import { L, TrPipe } from '../../core/i18n';
import { Row } from '../accounting/models/page.models';
import { departments, employees } from './data';
import { PDF } from '../accounting/pages/common';

/** Reporting lines of the whole organization, or of one department, as a chart or a list. */
@Component({
  selector: 'app-org-chart',
  imports: [NgTemplateOutlet, RouterLink, PageHeader, TrPipe],
  template: `
    <div class="stack">
      <app-page-header [heading]="title()" [crumbs]="crumbs" [actions]="actions()" />
      <div class="tabs card" role="tablist">
        <button type="button" role="tab" [class.on]="!list()" [attr.aria-selected]="!list()" (click)="list.set(false)">{{ ['عرض الرسم البياني', 'Chart'] | tr }}</button>
        <button type="button" role="tab" [class.on]="list()" [attr.aria-selected]="list()" (click)="list.set(true)">{{ ['عرض القائمة', 'List'] | tr }}</button>
      </div>
      <section class="card">
        <div class="card-body tree" [class.list]="list()">
          <ul>@for (p of roots(); track p.id) { <ng-container *ngTemplateOutlet="node; context: { $implicit: p }" /> }</ul>
        </div>
      </section>
      <ng-template #node let-p>
        <li>
          <a class="person" [routerLink]="'/hr/employees/' + p.id"><span class="avatar">{{ p.photo }}</span><span><b>{{ p.name | tr }}</b><small>{{ p.position | tr }}</small></span></a>
          @if (reports(p).length) { <ul>@for (c of reports(p); track c.id) { <ng-container *ngTemplateOutlet="node; context: { $implicit: c }" /> }</ul> }
        </li>
      </ng-template>
    </div>
  `,
  styles: `
    .tree { overflow-x: auto; }
    .tabs { display: flex; gap: 4px; padding: 6px; }
    .tabs button { border: 0; background: none; padding: 9px 18px; border-radius: 10px; color: var(--text-2); }
    .tabs button.on { background: var(--primary-soft); color: var(--text); font-weight: 700; }
    ul { list-style: none; margin: 0; padding: 0; display: flex; justify-content: center; gap: 20px; }
    li { display: flex; flex-direction: column; align-items: center; position: relative; }
    li > ul { margin-block-start: 28px; padding-block-start: 0; border-block-start: 2px solid var(--border-strong); }
    li > ul::before { content: ''; position: absolute; height: 28px; margin-block-start: -28px; border-inline-start: 2px solid var(--border-strong); }
    li > ul > li { padding-block-start: 18px; }
    li > ul > li::before { content: ''; position: absolute; top: 0; height: 18px; border-inline-start: 2px solid var(--border-strong); }
    .person { display: flex; align-items: center; gap: 10px; padding: 12px 16px; min-width: 200px; border: 1px solid var(--border-strong); border-radius: var(--radius); background: var(--surface); color: var(--text); }
    .person:hover { border-color: var(--primary); box-shadow: var(--shadow-hover); }
    .person b, .person small { display: block; } .person small { color: var(--muted); }
    .avatar { width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; background: var(--primary-soft); color: var(--primary); font-weight: 700; font-size: 12px; }
    .list ul { flex-direction: column; justify-content: flex-start; gap: 8px; }
    .list li { align-items: flex-start; }
    .list li > ul { margin-block-start: 8px; margin-inline-start: 22px; padding-inline-start: 18px; border-block-start: 0; border-inline-start: 2px solid var(--border-strong); }
    .list li > ul::before, .list li > ul > li::before { display: none; }
    .list li > ul > li { padding-block-start: 0; }
  `,
})
export class OrgChart {
  readonly id = input<string>();
  protected readonly list = signal(false);
  private readonly dept = computed(() => (this.id() ? departments().find((d) => String(d.id) === this.id()) : undefined));
  private readonly people = computed(() => {
    const d = this.dept();
    return d ? employees().filter((e) => (e['department'] as L)[1] === (d['name'] as L)[1]) : employees();
  });
  protected readonly roots = computed(() => this.people().filter((p) => !this.people().some((m) => m !== p && this.manages(m, p))));
  protected readonly title = computed<L>(() => {
    const d = this.dept();
    return d ? [`هيكل القسم: ${(d['name'] as L)[0]}`, `${(d['name'] as L)[1]} hierarchy`] : ['الهيكل الهرمي للمؤسسة', 'Organization chart'];
  });
  protected readonly crumbs = [{ label: ['الرئيسية', 'Home'] as L, link: '/' }, { label: ['الموارد البشرية', 'Human resources'] as L, link: '/hr/employees' }, { label: ['الهيكل الهرمي', 'Hierarchy'] as L }];
  protected readonly actions = computed(() => [PDF, this.dept() ? { label: ['الهيكل الهرمي الكامل', 'Full chart'] as L, link: '/hr/organization' } : { label: ['قائمة الموظفين', 'Employees'] as L, link: '/hr/employees' }]);
  private manages(m: Row, p: Row) { return (p['manager'] as L)[1] === (m['name'] as L)[1]; }
  protected reports(m: Row) { return this.people().filter((p) => p !== m && this.manages(m, p)); }
}
