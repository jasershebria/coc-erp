import { Component, ElementRef, computed, forwardRef, inject, input, signal, viewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { CdkConnectedOverlay, CdkOverlayOrigin, ConnectedPosition } from '@angular/cdk/overlay';
import { Text, TrPipe, Ui } from '../../core/i18n';
import { Icon } from './icon';
import { followScroll } from './follow-scroll';

export interface SelectOption { value: string | number; label: Text; }

/** "code - name" options for account pickers, after a blank first choice. */
export const accountOptions = (blank: Text, list: readonly { code: string; name: readonly [string, string] }[]): SelectOption[] => [
  { value: '', label: blank },
  ...list.map((a) => ({ value: a.code, label: [`${a.code} - ${a.name[0]}`, `${a.code} - ${a.name[1]}`] as const })),
];

export const DROP_POSITIONS: ConnectedPosition[] = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 6 },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -6 },
];

/** Themed replacement for the native <select>: a button plus a listbox in an overlay. */
@Component({
  selector: 'app-select',
  imports: [CdkConnectedOverlay, CdkOverlayOrigin, Icon, TrPipe],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Select), multi: true }],
  template: `
    <button type="button" class="control trigger" role="combobox" cdkOverlayOrigin #origin="cdkOverlayOrigin" [class.open]="open()" [class.invalid]="invalid()"
      [disabled]="disabled()" [attr.aria-expanded]="open()" [attr.aria-label]="ariaLabel()" [attr.aria-activedescendant]="open() ? id + active() : null"
      (click)="toggle()" (keydown)="key($event)" (blur)="touched()">
      <span [class.placeholder]="current()?.value === ''">{{ current()?.label ?? '' | tr }}</span>
      <app-icon name="chevronDown" [size]="16" />
    </button>
    <ng-template cdkConnectedOverlay [cdkConnectedOverlayOrigin]="origin" [cdkConnectedOverlayOpen]="open()" [cdkConnectedOverlayPositions]="positions"
      [cdkConnectedOverlayMinWidth]="width()" (overlayOutsideClick)="outside($event)" (detach)="open.set(false)">
      <ul class="drop-panel list" role="listbox" [attr.dir]="ui.dir()">
        @for (o of options(); track o.value; let i = $index) {
          <li role="option" [id]="id + i" [class.active]="i === active()" [attr.aria-selected]="o.value === value()"
            (mouseenter)="active.set(i)" (mousedown)="$event.preventDefault()" (click)="pick(o)">
            <span>{{ o.label | tr }}</span>
            @if (o.value === value()) { <app-icon name="check" [size]="15" /> }
          </li>
        }
      </ul>
    </ng-template>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .trigger { display: flex; align-items: center; justify-content: space-between; gap: 10px; cursor: pointer; }
    .trigger:disabled { cursor: default; background: var(--surface-2); color: var(--muted); }
    .trigger > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .trigger app-icon { flex: none; color: var(--muted); transition: transform .18s; }
    .trigger.open { border-color: var(--primary); }
    .trigger.open app-icon { transform: rotate(180deg); }
    .placeholder { color: var(--muted); }
    .list { list-style: none; margin: 0; padding: 6px; width: 100%; max-height: 280px; max-width: min(420px, 92vw); overflow-y: auto; }
    li { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 36px; padding: 6px 10px; border-radius: 8px; font-size: 13.5px; cursor: pointer; }
    li.active { background: var(--surface-2); }
    li[aria-selected='true'] { background: var(--primary-soft); color: var(--primary); font-weight: 700; }
  `,
})
export class Select implements ControlValueAccessor {
  private static count = 0;
  protected readonly ui = inject(Ui);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly overlay = viewChild(CdkConnectedOverlay);
  readonly options = input.required<SelectOption[]>();
  readonly invalid = input(false);
  readonly ariaLabel = input<string | null>(null);

  protected readonly id = `sel-${Select.count++}-`;
  protected readonly positions = DROP_POSITIONS;
  protected readonly value = signal<string | number>('');
  protected readonly disabled = signal(false);
  protected readonly open = signal(false);
  protected readonly active = signal(0);
  protected readonly width = signal(0);
  protected readonly current = computed<SelectOption | undefined>(() => this.options().find((o) => o.value === this.value()) ?? this.options()[0]);
  private changed: (v: string | number) => void = () => {};
  protected touched: () => void = () => {};

  constructor() { followScroll(this.open, this.el, () => this.overlay(), () => this.open.set(false)); }

  writeValue(v: string | number | null) { this.value.set(v ?? ''); }
  registerOnChange(fn: (v: string | number) => void) { this.changed = fn; }
  registerOnTouched(fn: () => void) { this.touched = fn; }
  setDisabledState(d: boolean) { this.disabled.set(d); }

  protected toggle() { this.open() ? this.open.set(false) : this.show(); }
  private show() {
    this.width.set(this.el.nativeElement.offsetWidth);
    this.active.set(Math.max(0, this.options().findIndex((o) => o.value === this.value())));
    this.open.set(true);
    this.scrollToActive();
  }
  protected pick(o: SelectOption) {
    this.open.set(false);
    if (o.value === this.value()) return;
    this.value.set(o.value);
    this.changed(o.value);
  }
  protected outside(e: MouseEvent) { if (!this.el.nativeElement.contains(e.target as Node)) this.open.set(false); }

  protected key(e: KeyboardEvent) {
    const last = this.options().length - 1;
    if (e.key === 'Tab') return this.open.set(false);
    if (e.key === 'Escape') { if (this.open()) { e.preventDefault(); e.stopPropagation(); this.open.set(false); } return; }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      return this.open() ? this.pick(this.options()[this.active()]) : this.show();
    }
    const moves: Record<string, number> = { ArrowDown: this.active() + 1, ArrowUp: this.active() - 1, Home: 0, End: last };
    let next = moves[e.key];
    if (next === undefined) {
      if (e.key.length !== 1) return;
      // Type-ahead: jump to the next option starting with the typed character.
      const list = this.options();
      const starts = (i: number) => this.ui.t(list[i].label).toLowerCase().startsWith(e.key.toLowerCase());
      next = list.map((_, i) => (this.active() + 1 + i) % list.length).find(starts) ?? this.active();
    }
    e.preventDefault();
    if (!this.open()) return this.show();
    this.active.set(Math.min(last, Math.max(0, next)));
    this.scrollToActive();
  }
  private scrollToActive() { setTimeout(() => document.getElementById(this.id + this.active())?.scrollIntoView({ block: 'nearest' })); }
}
