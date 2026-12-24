import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Icon } from '../../shared/components/icon';
import { Select, SelectOption } from '../../shared/components/select';
import { TrPipe, Ui } from '../../core/i18n';

/** Sign-in screen. UI only: nothing is checked or sent, any complete form opens the app. */
@Component({
  selector: 'app-login',
  imports: [FormsModule, Icon, Select, TrPipe],
  template: `
    <main>
      <aside>
        <img src="/img/logo.jpg" alt="" />
        <h1>{{ ['الغرفة التجارية المصرية بالاسكندرية', 'Alexandria Chamber of Commerce'] | tr }}</h1>
        <p>{{ ['نظام إدارة الموارد: الحسابات والمدفوعات والإيرادات والمخازن والأصول', 'Resource planning: accounting, payments, revenues, inventory and assets'] | tr }}</p>
      </aside>
      <section>
        <div class="tools">
          <button type="button" class="btn icon" (click)="ui.lang.set(ui.lang() === 'ar' ? 'en' : 'ar')" [attr.aria-label]="['تغيير اللغة', 'Change language'] | tr">{{ ui.lang() === 'ar' ? 'EN' : 'AR' }}</button>
          <button type="button" class="btn icon" (click)="ui.dark.set(!ui.dark())" [attr.aria-label]="['تبديل المظهر', 'Toggle theme'] | tr"><app-icon [name]="ui.dark() ? 'sun' : 'moon'" /></button>
        </div>
        <form novalidate (submit)="$event.preventDefault(); submit()">
          <header><h2>{{ ['تسجيل الدخول', 'Sign in'] | tr }}</h2><p class="muted">{{ ['أدخل بياناتك للمتابعة', 'Enter your details to continue'] | tr }}</p></header>
          @if (failed()) { <div class="notice danger" role="alert"><app-icon name="alert" />{{ ['يرجى إدخال جميع البيانات المطلوبة', 'Fill in all the fields'] | tr }}</div> }
          <label><span>{{ ['اسم المستخدم', 'Username'] | tr }}</span>
            <div class="box"><app-icon name="user" [size]="18" /><input class="control" name="username" autocomplete="username" [(ngModel)]="username" /></div></label>
          <label><span>{{ ['كلمة المرور', 'Password'] | tr }}</span>
            <div class="box"><app-icon name="lock" [size]="18" /><input class="control" name="password" autocomplete="off" [type]="show() ? 'text' : 'password'" [(ngModel)]="password" />
              <button type="button" (click)="show.set(!show())" [attr.aria-label]="['إظهار كلمة المرور', 'Show password'] | tr"><app-icon name="eye" [size]="18" /></button></div></label>
          <label><span>{{ ['الشركة', 'Company'] | tr }}</span>
            <app-select name="company" [options]="companies" [(ngModel)]="company" [ariaLabel]="['الشركة', 'Company'] | tr" /></label>
          <button type="submit" class="btn primary go"><app-icon name="logout" />{{ ['تسجيل الدخول', 'Sign in'] | tr }}</button>
          <p class="safe muted"><app-icon name="shield" />{{ ['نظام آمن ومحمي', 'Secure system'] | tr }}</p>
        </form>
      </section>
    </main>
  `,
  styles: `
    main { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); min-height: 100dvh; background: var(--bg); }
    aside { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; padding: 48px; text-align: center; color: #fff; background: radial-gradient(circle at 15% 10%, rgb(255 255 255 / .16), transparent 45%), linear-gradient(150deg, #0078d4, #073b73); }
    aside img { width: 148px; height: 148px; object-fit: contain; border-radius: 28px; background: #fff; padding: 12px; box-shadow: 0 18px 40px rgb(0 0 0 / .25); }
    aside h1 { font-size: 27px; margin: 0; line-height: 1.6; max-width: 440px; }
    aside p { margin: 0; max-width: 420px; line-height: 1.9; opacity: .85; }
    section { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 72px 24px 40px; position: relative; }
    .tools { position: absolute; top: 20px; inset-inline-end: 24px; display: flex; gap: 8px; font-size: 11px; font-weight: 700; }
    form { width: min(440px, 100%); display: flex; flex-direction: column; gap: 22px; padding: 34px 32px; background: var(--surface); border: 1px solid var(--border); border-radius: 20px; box-shadow: var(--shadow-hover); }
    header h2 { margin: 0 0 6px; font-size: 23px; } header p { margin: 0; }
    label { display: flex; flex-direction: column; gap: 8px; } label > span { font-size: 13.5px; font-weight: 700; color: var(--text-2); }
    .box { position: relative; display: flex; align-items: center; }
    .box > app-icon { position: absolute; inset-inline-start: 14px; color: var(--muted); }
    .box .control { padding-inline: 44px; min-height: 50px; }
    .box button { position: absolute; inset-inline-end: 8px; border: 0; background: none; padding: 8px; color: var(--muted); }
    .go { min-height: 50px; font-size: 15px; }
    .safe { display: flex; justify-content: center; align-items: center; gap: 6px; margin: 0; font-size: 12.5px; }
    @media (max-width: 900px) { main { grid-template-columns: minmax(0, 1fr); } aside { padding: 32px 20px; gap: 12px; } aside img { width: 92px; height: 92px; } aside p { display: none; } aside h1 { font-size: 19px; } section { padding-top: 68px; } }
  `,
})
export class Login {
  protected readonly ui = inject(Ui);
  private readonly router = inject(Router);
  protected readonly companies: SelectOption[] = [
    { value: '', label: ['-- اختر الشركة --', '-- Choose company --'] },
    { value: 'coc', label: ['الغرفة التجارية المصرية بالاسكندرية', 'Alexandria Chamber of Commerce'] },
  ];
  protected username = '';
  protected password = '';
  protected company = '';
  protected readonly show = signal(false);
  protected readonly failed = signal(false);
  protected submit() {
    const ok = !!(this.username.trim() && this.password && this.company);
    this.failed.set(!ok);
    if (ok) this.router.navigateByUrl('/');
  }
}
