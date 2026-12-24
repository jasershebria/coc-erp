import { Injectable, Pipe, PipeTransform, computed, effect, inject, signal } from '@angular/core';

/** Bilingual string: [Arabic, English]. */
export type L = readonly [ar: string, en: string];
export type Text = L | string | number | null | undefined;
export type Lang = 'ar' | 'en';

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } };

@Injectable({ providedIn: 'root' })
export class Ui {
  readonly lang = signal<Lang>(read('lang') === 'en' ? 'en' : 'ar');
  readonly dark = signal(read('theme') === 'dark');
  readonly dir = computed(() => (this.lang() === 'ar' ? 'rtl' : 'ltr'));

  constructor() {
    effect(() => {
      const el = document.documentElement;
      el.lang = this.lang();
      el.dir = this.dir();
      el.dataset['theme'] = this.dark() ? 'dark' : 'light';
      write('lang', this.lang());
      write('theme', this.dark() ? 'dark' : 'light');
    });
  }

  t(v: Text): string {
    if (v === null || v === undefined) return '';
    return Array.isArray(v) ? v[this.lang() === 'ar' ? 0 : 1] : String(v);
  }
}

@Pipe({ name: 'tr', pure: false })
export class TrPipe implements PipeTransform {
  private readonly ui = inject(Ui);
  transform(v: Text): string { return this.ui.t(v); }
}
