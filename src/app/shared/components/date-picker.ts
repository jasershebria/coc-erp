import { Component, ElementRef, computed, forwardRef, inject, input, signal, viewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { CdkConnectedOverlay, CdkOverlayOrigin, ConnectedPosition } from '@angular/cdk/overlay';
import { Directionality } from '@angular/cdk/bidi';
import { L, TrPipe, Ui } from '../../core/i18n';
import { MONTHS } from '../mock-data/accounting';
import { Icon } from './icon';
import { followScroll } from './follow-scroll';

/** Week starts on Saturday. */
const WEEKDAYS: L[] = [['سبت', 'Sa'], ['أحد', 'Su'], ['اثنين', 'Mo'], ['ثلاثاء', 'Tu'], ['أربعاء', 'We'], ['خميس', 'Th'], ['جمعة', 'Fr']];
const pad = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return y && m && d ? new Date(y, m - 1, d) : null; };

/** Themed replacement for <input type="date">. The value stays an ISO yyyy-mm-dd string. */
@Component({
  selector: 'app-date',
  imports: [CdkConnectedOverlay, CdkOverlayOrigin, Icon, TrPipe],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DatePicker), multi: true }],
  template: `
    <button type="button" class="control trigger" cdkOverlayOrigin #origin="cdkOverlayOrigin" [class.open]="open()" [class.invalid]="invalid()"
      [disabled]="disabled() || readonly()" aria-haspopup="dialog" [attr.aria-expanded]="open()" [attr.aria-label]="ariaLabel()" (click)="toggle()" (blur)="touched()">
      @if (display()) { <span class="num">{{ display() }}</span> } @else { <span class="placeholder">{{ ['يوم / شهر / سنة', 'dd / mm / yyyy'] | tr }}</span> }
      <app-icon name="calendar" [size]="16" />
    </button>
    <ng-template cdkConnectedOverlay [cdkConnectedOverlayOrigin]="origin" [cdkConnectedOverlayOpen]="open()" [cdkConnectedOverlayPositions]="positions()"
      (overlayOutsideClick)="outside($event)" (overlayKeydown)="escape($event)" (detach)="open.set(false)">
      <div class="drop-panel cal" role="dialog" [attr.dir]="ui.dir()">
        <header>
          <button type="button" (click)="shift(-12)" [attr.aria-label]="['السنة السابقة', 'Previous year'] | tr">«</button>
          <button type="button" (click)="shift(-1)" [attr.aria-label]="['الشهر السابق', 'Previous month'] | tr">‹</button>
          <b>{{ months[view().getMonth()] | tr }} <span class="num">{{ view().getFullYear() }}</span></b>
          <button type="button" (click)="shift(1)" [attr.aria-label]="['الشهر التالي', 'Next month'] | tr">›</button>
          <button type="button" (click)="shift(12)" [attr.aria-label]="['السنة التالية', 'Next year'] | tr">»</button>
        </header>
        <div class="grid">
          @for (w of weekdays; track $index) { <small>{{ w | tr }}</small> }
          @for (d of days(); track d.iso) {
            <button type="button" class="day" [attr.data-day]="d.iso" [class.other]="d.other" [class.today]="d.iso === today" [class.on]="d.iso === value()"
              [attr.tabindex]="d.iso === focused() ? 0 : -1" [attr.aria-label]="d.iso" (click)="pick(d.iso)" (keydown)="key($event, d.iso)">{{ d.day }}</button>
          }
        </div>
        <footer>
          <button type="button" (click)="pick(today)">{{ ['اليوم', 'Today'] | tr }}</button>
          <button type="button" (click)="pick('')">{{ ['مسح', 'Clear'] | tr }}</button>
        </footer>
      </div>
    </ng-template>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .trigger { display: flex; align-items: center; justify-content: space-between; gap: 10px; cursor: pointer; }
    .trigger:disabled { cursor: default; background: var(--surface-2); color: var(--muted); }
    .trigger.open { border-color: var(--primary); }
    .trigger app-icon { flex: none; color: var(--muted); }
    .placeholder { color: var(--muted); }
    .cal { width: 292px; padding: 12px; }
    .cal button { border: 0; background: none; color: inherit; font: inherit; cursor: pointer; border-radius: 8px; }
    .cal button:hover { background: var(--surface-2); }
    header { display: flex; align-items: center; gap: 2px; margin-block-end: 8px; }
    header b { flex: 1; text-align: center; font-size: 14px; }
    header button { width: 30px; height: 30px; font-size: 18px; color: var(--muted); }
    .grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; text-align: center; }
    .grid small { font-size: 10.5px; color: var(--muted); padding-block: 4px; }
    .day { height: 34px; font-size: 13px; }
    .day.other { color: var(--muted); opacity: .55; }
    .day.today { box-shadow: inset 0 0 0 1px var(--primary); }
    .cal .day.on { background: var(--primary); color: var(--on-primary); opacity: 1; font-weight: 700; }
    footer { display: flex; justify-content: space-between; margin-block-start: 8px; padding-block-start: 8px; border-block-start: 1px solid var(--border); }
    footer button { padding: 4px 10px; font-size: 12.5px; font-weight: 700; }
    .cal footer button { color: var(--primary); }
  `,
})
export class DatePicker implements ControlValueAccessor {
  protected readonly ui = inject(Ui);
  private readonly bidi = inject(Directionality);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly overlay = viewChild(CdkConnectedOverlay);
  readonly invalid = input(false);
  readonly readonly = input(false);
  readonly ariaLabel = input<string | null>(null);

  protected readonly months = MONTHS as L[];
  protected readonly weekdays = WEEKDAYS;
  protected readonly today = iso(new Date());
  protected readonly value = signal('');
  protected readonly disabled = signal(false);
  protected readonly open = signal(false);
  protected readonly focused = signal(this.today);
  protected readonly view = computed(() => parse(this.focused())!);
  protected readonly display = computed(() => { const d = parse(this.value()); return d ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` : ''; });
  /** Align the calendar with the reading-start edge of the field. */
  protected readonly positions = computed<ConnectedPosition[]>(() => {
    const x = this.bidi.value === this.ui.dir() ? 'start' : 'end';
    return [
      { originX: x, originY: 'bottom', overlayX: x, overlayY: 'top', offsetY: 6 },
      { originX: x, originY: 'top', overlayX: x, overlayY: 'bottom', offsetY: -6 },
    ];
  });
  /** Six full weeks around the focused month. */
  protected readonly days = computed(() => {
    const y = this.view().getFullYear(), m = this.view().getMonth();
    const lead = (new Date(y, m, 1).getDay() + 1) % 7;
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(y, m, i - lead + 1);
      return { iso: iso(d), day: d.getDate(), other: d.getMonth() !== m };
    });
  });
  private changed: (v: string) => void = () => {};
  protected touched: () => void = () => {};

  constructor() { followScroll(this.open, this.el, () => this.overlay(), () => this.open.set(false)); }

  writeValue(v: string | null) { this.value.set(v ?? ''); }
  registerOnChange(fn: (v: string) => void) { this.changed = fn; }
  registerOnTouched(fn: () => void) { this.touched = fn; }
  setDisabledState(d: boolean) { this.disabled.set(d); }

  protected toggle() {
    if (this.open()) return this.close();
    this.focused.set(parse(this.value()) ? this.value() : this.today);
    this.open.set(true);
    this.focusDay();
  }
  protected pick(v: string) {
    this.value.set(v);
    this.changed(v);
    this.close();
  }
  private close() { this.open.set(false); this.el.nativeElement.querySelector('button')?.focus(); }
  protected outside(e: MouseEvent) { if (!this.el.nativeElement.contains(e.target as Node)) this.open.set(false); }
  protected escape(e: KeyboardEvent) { if (e.key === 'Escape') { e.preventDefault(); this.close(); } }

  /** Month steps, keeping the day where the target month has it. */
  protected shift(months: number) {
    const d = this.view();
    const last = new Date(d.getFullYear(), d.getMonth() + months + 1, 0).getDate();
    this.focused.set(iso(new Date(d.getFullYear(), d.getMonth() + months, Math.min(d.getDate(), last))));
  }
  protected key(e: KeyboardEvent, from: string) {
    const side = this.ui.dir() === 'rtl' ? -1 : 1;
    const step = ({ ArrowRight: side, ArrowLeft: -side, ArrowDown: 7, ArrowUp: -7 } as Record<string, number>)[e.key];
    if (!step) return;
    e.preventDefault();
    const d = parse(from)!;
    this.focused.set(iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + step)));
    this.focusDay();
  }
  private focusDay() { setTimeout(() => document.querySelector<HTMLElement>(`.cal [data-day="${this.focused()}"]`)?.focus()); }
}
