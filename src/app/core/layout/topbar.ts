import { Component, inject, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';
import { Icon } from '../../shared/components/icon';
import { TrPipe, Ui } from '../i18n';
import { CompanySwitcher } from './company-switcher';

@Component({
  selector: 'app-topbar',
  imports: [RouterLink, CdkMenu, CdkMenuItem, CdkMenuTrigger, Icon, TrPipe, CompanySwitcher],
  template: `
    <button type="button" class="btn icon menu-toggle" (click)="toggleSidebar.emit()" [attr.aria-label]="['إظهار/طي القائمة', 'Toggle sidebar'] | tr"><app-icon name="panel" /></button>
    <app-company-switcher />
    <span class="spacer"></span>
    <a class="btn sign" routerLink="/payables/signatures"><app-icon name="pen" /><span>{{ ['شاشة التوقيعات', 'Signatures'] | tr }}</span></a>
    <button type="button" class="btn icon lang" (click)="ui.lang.set(ui.lang() === 'ar' ? 'en' : 'ar')" [attr.aria-label]="['التبديل إلى الإنجليزية', 'Switch to Arabic'] | tr">{{ ui.lang() === 'ar' ? 'EN' : 'AR' }}</button>
    <button type="button" class="btn icon" (click)="ui.dark.set(!ui.dark())" [attr.aria-label]="['تبديل المظهر', 'Toggle theme'] | tr"><app-icon [name]="ui.dark() ? 'sun' : 'moon'" /></button>
    <button type="button" class="btn icon bell" [cdkMenuTriggerFor]="notes" [attr.aria-label]="['الإشعارات', 'Notifications'] | tr"><app-icon name="bell" /><i></i></button>
    <button type="button" class="user" [cdkMenuTriggerFor]="userMenu"><span class="avatar">AD</span><span class="name">admin</span><app-icon name="chevronDown" [size]="14" /></button>

    <ng-template #notes>
      <div class="menu" cdkMenu>
        <button cdkMenuItem type="button">{{ ['قيدان بانتظار الترحيل', '2 entries waiting to be posted'] | tr }}</button>
        <button cdkMenuItem type="button">{{ ['الفترة الحالية تنتهي 31 ديسمبر', 'Current period ends 31 December'] | tr }}</button>
      </div>
    </ng-template>
    <ng-template #userMenu>
      <div class="menu" cdkMenu>
        <a cdkMenuItem routerLink="/settings/profile"><app-icon name="user" />{{ ['الملف الشخصي', 'Profile'] | tr }}</a>
        <a cdkMenuItem routerLink="/payables/signatures"><app-icon name="pen" />{{ ['شاشة التوقيعات', 'Signatures'] | tr }}</a>
        <a cdkMenuItem class="danger" routerLink="/login"><app-icon name="logout" />{{ ['تسجيل الخروج', 'Sign out'] | tr }}</a>
      </div>
    </ng-template>
  `,
  styles: `
    :host { display: flex; align-items: center; gap: 10px; height: var(--topbar-h); padding-inline: 34px 28px; background: var(--surface); border-block-end: 1px solid var(--border); }
    .spacer { flex: 1; }
    @media (min-width: 901px) { .menu-toggle { display: none; } }
    @media (max-width: 900px) { :host { padding-inline-start: 14px; } }
    .sign { color: var(--primary); background: var(--primary-soft); border-color: color-mix(in srgb, var(--primary) 30%, transparent); white-space: nowrap; }
    @media (max-width: 640px) { .sign span { display: none; } }
    .lang { font-size: 11px; font-weight: 700; }
    .bell { position: relative; } .bell i { position: absolute; top: 5px; inset-inline-end: 6px; width: 7px; height: 7px; border-radius: 50%; background: var(--primary); }
    .user { display: flex; align-items: center; gap: 8px; border: 0; background: none; padding: 0; }
    .avatar { width: 28px; height: 28px; border-radius: 50%; background: var(--primary); color: var(--on-primary); display: grid; place-items: center; font-size: 11px; font-weight: 700; }
    @media (max-width: 640px) { .name { display: none; } }
  `,
})
export class Topbar {
  protected readonly ui = inject(Ui);
  readonly toggleSidebar = output<void>();
}
