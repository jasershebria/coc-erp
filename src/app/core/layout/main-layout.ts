import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { A11yModule } from '@angular/cdk/a11y';
import { filter } from 'rxjs';
import { Sidebar } from './sidebar';
import { Topbar } from './topbar';
import { Feedback } from '../feedback';
import { TrPipe } from '../i18n';
import { Icon } from '../../shared/components/icon';

const NARROW = '(max-width: 900px)';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, Sidebar, Topbar, A11yModule, Icon, TrPipe],
  template: `
    <div class="shell" [class.collapsed]="collapsed()" [class.drawer]="drawer()">
      <app-sidebar [collapsed]="collapsed()" (expandRequest)="collapsed.set(false)" />
      @if (drawer()) { <div class="scrim" (click)="drawer.set(false)"></div> }
      <button type="button" class="edge-toggle no-print" (click)="toggle()" [attr.aria-expanded]="!collapsed()" [attr.aria-label]="['إظهار/طي القائمة', 'Toggle sidebar'] | tr"><app-icon name="panel" /></button>
      <div class="main">
        <app-topbar (toggleSidebar)="toggle()" />
        <main><router-outlet /></main>
      </div>
    </div>

    @if (fb.confirmRequest(); as c) {
      <div class="overlay" (click)="fb.close(false)" (keydown.escape)="fb.close(false)">
        <div class="card dialog" role="alertdialog" aria-modal="true" cdkTrapFocus cdkTrapFocusAutoCapture (click)="$event.stopPropagation()">
          <h2>{{ c.title | tr }}</h2>
          <p>{{ c.message | tr }}</p>
          <div class="row">
            <button type="button" class="btn" (click)="fb.close(false)">{{ ['إلغاء', 'Cancel'] | tr }}</button>
            <button type="button" class="btn" [class.primary]="!c.danger" [class.danger]="c.danger" (click)="fb.close(true)">{{ ['تأكيد', 'Confirm'] | tr }}</button>
          </div>
        </div>
      </div>
    }
    @if (fb.toastMessage(); as m) { <div class="toast" role="status">{{ m | tr }}</div> }
  `,
  styles: `
    .shell { position: relative; display: grid; grid-template-columns: var(--sidebar-w) minmax(0, 1fr); height: 100dvh; transition: grid-template-columns .28s cubic-bezier(.2, .7, .2, 1); }
    .shell.collapsed { grid-template-columns: var(--sidebar-w-min) minmax(0, 1fr); }
    app-sidebar { min-height: 0; }
    /* Sits on the line between the sidebar and the top bar, centred on it. */
    .edge-toggle { position: absolute; z-index: 20; top: calc((var(--topbar-h) - 32px) / 2); inset-inline-start: calc(var(--sidebar-w) - 16px); width: 32px; height: 32px; padding: 0; border-radius: 50%; display: grid; place-items: center; cursor: pointer;
      background: var(--surface); border: 1px solid var(--border-strong); color: var(--primary); box-shadow: var(--shadow);
      transition: inset-inline-start .28s cubic-bezier(.2, .7, .2, 1), background-color .18s, color .18s; }
    .edge-toggle:hover { background: var(--primary); border-color: var(--primary); color: var(--on-primary); }
    .shell.collapsed .edge-toggle { inset-inline-start: calc(var(--sidebar-w-min) - 16px); }
    .main { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
    main { flex: 1; overflow: auto; padding: 28px 32px 40px; }
    .overlay { position: fixed; inset: 0; z-index: 50; background: rgb(8 20 16 / .45); display: grid; place-items: center; padding: 16px; }
    .dialog { width: min(420px, 100%); padding: 26px; } .dialog p { color: var(--text-2); } .dialog .row { justify-content: flex-end; }
    .toast { position: fixed; z-index: 60; inset-block-end: 20px; inset-inline-end: 20px; max-width: min(360px, 90vw); background: var(--text); color: var(--surface); padding: 10px 16px; border-radius: var(--radius-sm); font-size: 13px; box-shadow: var(--shadow-pop); }
    .scrim { position: fixed; inset: 0; z-index: 30; background: rgb(0 0 0 / .4); }
    @media (max-width: 900px) {
      .shell, .shell.collapsed { grid-template-columns: minmax(0, 1fr); }
      .edge-toggle { display: none; }
      app-sidebar { position: fixed; inset-block: 0; inset-inline-start: 0; width: min(300px, 86vw); z-index: 40; display: none; }
      .shell.drawer app-sidebar { display: flex; animation: fade .2s ease-out; box-shadow: var(--shadow-pop); }
      main { padding: 18px 14px 28px; }
    }
    @media print { .shell { display: block; height: auto; } main { overflow: visible; padding: 0; } }
  `,
})
export class MainLayout {
  protected readonly fb = inject(Feedback);
  protected readonly collapsed = signal(false);
  protected readonly drawer = signal(false);

  constructor() {
    const router = inject(Router);
    router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.drawer.set(false);
      document.querySelector('main')?.scrollTo(0, 0);
    });
  }

  toggle() {
    if (matchMedia(NARROW).matches) { this.collapsed.set(false); this.drawer.update((v) => !v); }
    else this.collapsed.update((v) => !v);
  }
}
