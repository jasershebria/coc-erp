import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { NAVIGATION, NavNode } from '../../navigation/navigation.config';
import { L, TrPipe } from '../../core/i18n';
import { PageHeader, EmptyState } from './ui';

const find = (nodes: NavNode[], path: string): L | null => {
  for (const n of nodes) {
    if (n.path === path) return n.label;
    const hit = n.children && find(n.children, path);
    if (hit) return hit;
  }
  return null;
};

/** Navigation entries of modules that are not redesigned in this phase. */
@Component({
  selector: 'app-placeholder',
  imports: [RouterLink, PageHeader, EmptyState, TrPipe],
  template: `
    <div class="stack">
      <app-page-header [heading]="title()" />
      <section class="card">
        <app-empty [message]="['هذه الصفحة ضمن مرحلة لاحقة ولم يُعَد تصميمها بعد', 'This page belongs to a later phase and is not redesigned yet']">
          <a class="btn" routerLink="/accounting/reports">{{ ['الذهاب إلى موديول المحاسبة', 'Go to the Accounting module'] | tr }}</a>
        </app-empty>
      </section>
    </div>
  `,
})
export class Placeholder {
  private readonly router = inject(Router);
  protected readonly title = toSignal(
    inject(ActivatedRoute).url.pipe(map((s) => find(NAVIGATION, '/' + s.map((x) => x.path).join('/')) ?? (['صفحة غير متاحة', 'Page not available'] as L))),
    { initialValue: ['', ''] as L },
  );
}
