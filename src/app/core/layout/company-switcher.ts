import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';
import { Icon } from '../../shared/components/icon';
import { L, TrPipe } from '../i18n';
import { Feedback } from '../feedback';

interface Company { id: string; name: L; logo: string; isDefault: boolean; }

/** Active company card in the top bar, with the switch menu (mock data). */
@Component({
  selector: 'app-company-switcher',
  imports: [RouterLink, CdkMenu, CdkMenuItem, CdkMenuTrigger, Icon, TrPipe],
  template: `
    <button type="button" class="current" [cdkMenuTriggerFor]="menu" [attr.aria-label]="['تغيير الشركة', 'Switch company'] | tr">
      <span class="logo">@if (current().logo) { <img [src]="current().logo" alt="" /> } @else { <app-icon name="building" [size]="18" /> }</span>
      <span class="info">
        <b>{{ current().name | tr }}</b>
        <small>@if (current().isDefault) { <span class="star" aria-hidden="true">★</span>{{ ['الشركة الافتراضية', 'Default company'] | tr }} } @else { {{ ['شركة نشطة', 'Active company'] | tr }} }</small>
      </span>
      <app-icon class="chev" name="chevronDown" [size]="15" />
    </button>

    <ng-template #menu>
      <div class="menu companies" cdkMenu>
        <div class="head">{{ ['الشركة الحالية', 'Current company'] | tr }}</div>
        <div class="active">
          <span class="logo">@if (current().logo) { <img [src]="current().logo" alt="" /> } @else { <app-icon name="building" [size]="18" /> }</span>
          <b>{{ current().name | tr }}</b>
          <app-icon class="tick" name="checkCircle" [size]="18" />
        </div>
        <div class="head">{{ ['التبديل إلى شركة أخرى', 'Switch to another company'] | tr }}</div>
        @for (c of others(); track c.id) {
          <button cdkMenuItem type="button" (cdkMenuItemTriggered)="select(c)"><app-icon name="building" />{{ c.name | tr }}</button>
        }
        <a cdkMenuItem class="manage" routerLink="/settings/companies"><app-icon name="settings" />{{ ['إدارة الشركات', 'Manage companies'] | tr }}</a>
      </div>
    </ng-template>
  `,
  styles: `
    :host { display: flex; min-width: 0; }
    .current { display: flex; align-items: center; gap: 10px; min-width: 0; max-width: 300px; padding: 4px; padding-inline-end: 10px; border-radius: 10px; border: 1px solid color-mix(in srgb, var(--primary) 30%, transparent); background: var(--primary-soft); color: var(--text); font: inherit; text-align: start; cursor: pointer; }
    .current:hover { border-color: var(--primary); }
    .logo { flex: none; width: 34px; height: 34px; border-radius: 8px; overflow: hidden; display: grid; place-items: center; background: #fff; color: var(--primary); }
    .logo img { width: 100%; height: 100%; object-fit: contain; }
    .info { display: flex; flex-direction: column; min-width: 0; line-height: 1.45; }
    .info b { font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .info small { font-size: 11px; color: var(--muted); display: flex; align-items: center; gap: 4px; }
    .star { color: #f5b301; }
    .chev { color: var(--primary); flex: none; }
    .companies { width: 290px; }
    .head { padding: 8px 12px 4px; font-size: 11.5px; color: var(--muted); }
    .active { display: flex; align-items: center; gap: 10px; padding: 8px 12px; }
    .active b { flex: 1; font-size: 13px; }
    .tick { color: var(--ok); }
    .manage { border-block-start: 1px solid var(--border); }
    @media (max-width: 640px) { .info, .chev { display: none; } .current { padding-inline-end: 4px; } }
  `,
})
export class CompanySwitcher {
  private readonly fb = inject(Feedback);
  private readonly companies: Company[] = [
    { id: 'coc', name: ['الغرفة التجارية المصرية بالاسكندرية', 'Alexandria Chamber of Commerce'], logo: 'img/logo.jpg', isDefault: true },
    { id: 'demo', name: ['شركة تجريبية', 'Demo company'], logo: '', isDefault: false },
  ];
  private readonly id = signal('coc');
  protected readonly current = computed(() => this.companies.find((c) => c.id === this.id())!);
  protected readonly others = computed(() => this.companies.filter((c) => c.id !== this.id()));

  protected select(c: Company) {
    this.id.set(c.id);
    this.fb.toast(['تم تغيير الشركة (بيانات تجريبية)', 'Company switched (mock data)']);
  }
}
