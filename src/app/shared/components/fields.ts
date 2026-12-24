import { Component, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TrPipe } from '../../core/i18n';
import { Select } from './select';
import { DatePicker } from './date-picker';
import { Field } from '../../features/accounting/models/page.models';

/** A grid of labelled controls driven by Field definitions. Values live in a local model. */
@Component({
  selector: 'app-fields',
  imports: [FormsModule, TrPipe, Select, DatePicker],
  template: `
    <div class="fields">
      @for (f of fields(); track f.key) {
        <label [class.wide]="f.wide || f.type === 'textarea'" [class.check]="f.type === 'checkbox'">
          <span>{{ f.label | tr }}@if (f.required) { <em>*</em> }</span>
          @switch (f.type) {
            @case ('select') {
              <app-select [options]="f.options ?? []" [invalid]="bad(f)" [ngModel]="values()[f.key] || ''" (ngModelChange)="set(f.key, $event)" />
            }
            @case ('date') {
              <app-date [invalid]="bad(f)" [readonly]="!!f.readonly" [ngModel]="values()[f.key]" (ngModelChange)="set(f.key, $event)" />
            }
            @case ('textarea') {
              <textarea class="control" [class.invalid]="bad(f)" [readOnly]="f.readonly" [placeholder]="f.placeholder | tr" [ngModel]="values()[f.key]" (ngModelChange)="set(f.key, $event)"></textarea>
            }
            @case ('checkbox') { <input type="checkbox" [ngModel]="!!values()[f.key]" (ngModelChange)="set(f.key, $event)" /> }
            @case ('file') { <input class="control" type="file" (change)="set(f.key, $any($event.target).files[0]?.name ?? '')" /> }
            @default {
              <input class="control" [class.invalid]="bad(f)" [type]="f.type" autocomplete="off" [readOnly]="f.readonly" [placeholder]="f.placeholder | tr" [ngModel]="values()[f.key]" (ngModelChange)="set(f.key, $event)" />
            }
          }
          @if (f.hint) { <small class="muted">{{ f.hint | tr }}</small> }
          @if (bad(f)) { <small class="error">{{ ['هذا الحقل مطلوب', 'This field is required'] | tr }}</small> }
        </label>
      }
    </div>
  `,
  styles: `
    label { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
    label > span { font-size: 13.5px; font-weight: 700; color: var(--text-2); }
    label.check { flex-direction: row; align-items: center; flex-wrap: wrap; gap: 8px; align-self: end; min-height: 46px; }
    label.check input { order: -1; width: 18px; height: 18px; accent-color: var(--primary); }
    em { color: var(--danger); font-style: normal; margin-inline-start: 3px; }
    .error { color: var(--danger); }
  `,
})
export class Fields {
  readonly fields = input.required<Field[]>();
  readonly values = model<Record<string, string | boolean | number>>({});
  readonly showErrors = input(false);
  protected set(key: string, v: string | boolean) { this.values.update((s) => ({ ...s, [key]: v })); }
  protected bad(f: Field) { return this.showErrors() && !!f.required && !this.values()[f.key]; }
}
