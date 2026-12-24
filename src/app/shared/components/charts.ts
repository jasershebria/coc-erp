import { Component, computed, inject, input, signal } from '@angular/core';
import { L, TrPipe, Ui } from '../../core/i18n';

export interface ChartSeries { name: L; values: number[]; }

const fmt = (v: number) => v.toLocaleString('en-US');
/** Compact axis labels: 2.4M, 500K. */
const short = (v: number) => (Math.abs(v) >= 1e6 ? `${+(v / 1e6).toFixed(1)}M` : Math.abs(v) >= 1e3 ? `${Math.round(v / 1e3)}K` : `${v}`);
/** Round axis maximum and four equal steps. */
const scale = (values: number[]) => {
  const raw = Math.max(1, ...values) / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * mag >= raw)! * mag;
  return { max: step * 4, ticks: [4, 3, 2, 1, 0].map((i) => i * step) };
};

const SHARED = `
  :host { display: block; }
  .legend { display: flex; flex-wrap: wrap; gap: 18px; font-size: 12.5px; color: var(--text-2); margin-block-end: 14px; }
  .legend i { display: inline-block; width: 10px; height: 10px; border-radius: 3px; margin-inline-end: 7px; }
  .frame { display: grid; grid-template-columns: 44px minmax(0, 1fr); gap: 8px; }
  .axis { display: flex; flex-direction: column; justify-content: space-between; height: 220px; font-size: 11px; color: var(--muted); }
  .axis span { line-height: 0; }
  .plot { position: relative; height: 220px; display: flex; }
  .grid { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: space-between; pointer-events: none; }
  .grid i { border-block-start: 1px solid var(--border); height: 0; }
  .slot { flex: 1; min-width: 0; position: relative; height: 100%; }
  .slot:focus-visible { outline: 2px solid var(--primary); }
  .labels { grid-column: 2; display: flex; }
  .labels span { flex: 1; min-width: 0; text-align: center; font-size: 11.5px; color: var(--muted); line-height: 1.4; }
  .tip { position: absolute; z-index: 3; inset-block-start: 4px; inset-inline-start: 50%; transform: translateX(-50%); background: var(--surface); border: 1px solid var(--border-strong); border-radius: 10px; box-shadow: var(--shadow-pop); padding: 8px 12px; font-size: 12px; white-space: nowrap; pointer-events: none; animation: tip .14s ease-out; }
  :host-context([dir='rtl']) .tip { transform: translateX(50%); }
  .slot:first-of-type .tip { transform: none; inset-inline-start: 0; } .slot:last-of-type .tip { transform: none; inset-inline-start: auto; inset-inline-end: 0; }
  .tip b { display: block; margin-block-end: 2px; }
  .tip div { display: flex; align-items: center; gap: 6px; }
  .tip i { width: 8px; height: 8px; border-radius: 2px; }
  details { margin-block-start: 12px; font-size: 12.5px; }
  summary { cursor: pointer; color: var(--muted); }
  table { width: 100%; border-collapse: collapse; margin-block-start: 8px; }
  th, td { padding: 6px 8px; border-block-end: 1px solid var(--border); text-align: start; }
  @keyframes tip { from { opacity: 0; } }
`;

const TABLE = `
  <details>
    <summary>{{ ['عرض البيانات', 'Show data'] | tr }}</summary>
    <table>
      <thead><tr><th></th>@for (s of series(); track $index) { <th>{{ s.name | tr }}</th> }</tr></thead>
      <tbody>
        @for (l of labels(); track $index; let i = $index) {
          <tr><th>{{ l | tr }}</th>@for (s of series(); track $index) { <td><span class="num">{{ fmt(s.values[i]) }}</span></td> }</tr>
        }
      </tbody>
    </table>
  </details>`;

const color = (i: number) => `var(--chart-${i + 1})`;

@Component({
  selector: 'app-line-chart',
  imports: [TrPipe],
  template: `
    <div class="legend">@for (s of series(); track $index; let i = $index) { <span><i [style.background]="color(i)"></i>{{ s.name | tr }}</span> }</div>
    <div class="frame">
      <div class="axis">@for (t of axis().ticks; track t) { <span class="num">{{ short(t) }}</span> }</div>
      <div class="plot">
        <div class="grid">@for (t of axis().ticks; track t) { <i></i> }</div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" [class.flip]="ui.dir() === 'rtl'" aria-hidden="true">
          @for (s of series(); track $index; let i = $index) {
            <path [attr.d]="path(s.values)" pathLength="1" fill="none" [style.stroke]="color(i)" />
          }
        </svg>
        @for (l of labels(); track $index; let k = $index) {
          <div class="slot" tabindex="0" (mouseenter)="hover.set(k)" (mouseleave)="hover.set(-1)" (focus)="hover.set(k)" (blur)="hover.set(-1)">
            @if (hover() === k) { <span class="cross"></span> }
            @for (s of series(); track $index; let i = $index) {
              <span class="dot" [class.on]="hover() === k" [style.background]="color(i)" [style.bottom.%]="pct(s.values[k])"></span>
            }
            @if (hover() === k) {
              <div class="tip"><b>{{ l | tr }}</b>@for (s of series(); track $index; let i = $index) { <div><i [style.background]="color(i)"></i>{{ s.name | tr }}: <span class="num">{{ fmt(s.values[k]) }}</span></div> }</div>
            }
          </div>
        }
      </div>
      <div class="labels">@for (l of labels(); track $index) { <span>{{ l | tr }}</span> }</div>
    </div>
    ${TABLE}
  `,
  styles: [SHARED, `
    svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; } svg.flip { transform: scaleX(-1); }
    path { stroke-width: 2.5; vector-effect: non-scaling-stroke; stroke-linejoin: round; animation: wipe .9s ease-out backwards; }
    @keyframes wipe { from { opacity: 0; transform: translateY(12px); } }
    @media (max-width: 600px) { .labels span { white-space: nowrap; } .labels span:nth-child(odd) { visibility: hidden; } }
    .dot { position: absolute; left: calc(50% - 5px); width: 10px; height: 10px; margin-block-end: -5px; border-radius: 50%; box-shadow: 0 0 0 2px var(--surface); transition: transform .15s; }
    .dot.on { transform: scale(1.4); }
    .cross { position: absolute; inset-block: 0; left: 50%; border-inline-start: 1px dashed var(--border-strong); }
  `],
})
export class LineChart {
  protected readonly ui = inject(Ui);
  readonly labels = input.required<L[]>();
  readonly series = input.required<ChartSeries[]>();
  protected readonly hover = signal(-1);
  protected readonly axis = computed(() => scale(this.series().flatMap((s) => s.values)));
  protected readonly color = color; protected readonly fmt = fmt; protected readonly short = short;
  protected pct(v: number) { return (v / this.axis().max) * 100; }
  protected path(values: number[]) {
    return values.map((v, i) => `${i ? 'L' : 'M'}${((i + 0.5) / values.length) * 100},${100 - this.pct(v)}`).join(' ');
  }
}

@Component({
  selector: 'app-column-chart',
  imports: [TrPipe],
  template: `
    @if (series().length > 1) {
      <div class="legend">@for (s of series(); track $index; let i = $index) { <span><i [style.background]="color(i)"></i>{{ s.name | tr }}</span> }</div>
    }
    <div class="frame">
      <div class="axis">@for (t of axis().ticks; track t) { <span class="num">{{ short(t) }}</span> }</div>
      <div class="plot">
        <div class="grid">@for (t of axis().ticks; track t) { <i></i> }</div>
        @for (l of labels(); track $index; let k = $index) {
          <div class="slot bars" tabindex="0" (mouseenter)="hover.set(k)" (mouseleave)="hover.set(-1)" (focus)="hover.set(k)" (blur)="hover.set(-1)">
            @for (s of series(); track $index; let i = $index) { <span class="bar" [style.background]="color(i)" [style.height.%]="pct(s.values[k])"></span> }
            @if (hover() === k) {
              <div class="tip"><b>{{ l | tr }}</b>@for (s of series(); track $index; let i = $index) { <div><i [style.background]="color(i)"></i>{{ s.name | tr }}: <span class="num">{{ fmt(s.values[k]) }}</span></div> }</div>
            }
          </div>
        }
      </div>
      <div class="labels">@for (l of labels(); track $index) { <span>{{ l | tr }}</span> }</div>
    </div>
    ${TABLE}
  `,
  styles: [SHARED, `
    .bars { display: flex; align-items: flex-end; justify-content: center; gap: 2px; border-radius: 8px; transition: background-color .18s; }
    .bars:hover { background: color-mix(in srgb, var(--primary-soft) 60%, transparent); }
    .bar { width: 34%; max-width: 30px; border-radius: 4px 4px 0 0; transform-origin: bottom; animation: grow .7s cubic-bezier(.2, .7, .2, 1) backwards; position: relative; }
  `],
})
export class ColumnChart {
  readonly labels = input.required<L[]>();
  readonly series = input.required<ChartSeries[]>();
  protected readonly hover = signal(-1);
  protected readonly axis = computed(() => scale(this.series().flatMap((s) => s.values)));
  protected readonly color = color; protected readonly fmt = fmt; protected readonly short = short;
  protected pct(v: number) { return (v / this.axis().max) * 100; }
}

@Component({
  selector: 'app-donut-chart',
  imports: [TrPipe],
  template: `
    <div class="wrap">
      <div class="ring">
        <svg viewBox="0 0 42 42">
          @for (p of parts(); track $index; let i = $index) {
            <circle cx="21" cy="21" r="15.9155" fill="none" [style.stroke]="color(i)" [class.dim]="hover() >= 0 && hover() !== i"
              [attr.stroke-dasharray]="(p.share - 0.6) + ' ' + (100.6 - p.share)" [attr.stroke-dashoffset]="25 - p.start"
              (mouseenter)="hover.set(i)" (mouseleave)="hover.set(-1)" />
          }
        </svg>
        <div class="center">
          <b class="num">{{ hover() >= 0 ? parts()[hover()].share.toFixed(1) + '%' : short(total()) }}</b>
          <small class="muted">{{ (hover() >= 0 ? parts()[hover()].label : totalLabel()) | tr }}</small>
        </div>
      </div>
      <ul>
        @for (p of parts(); track $index; let i = $index) {
          <li (mouseenter)="hover.set(i)" (mouseleave)="hover.set(-1)">
            <i [style.background]="color(i)"></i><span>{{ p.label | tr }}</span><span class="num muted">{{ fmt(p.value) }}</span><b class="num">{{ p.share.toFixed(1) }}%</b>
          </li>
        }
      </ul>
    </div>
  `,
  styles: `
    :host { display: block; }
    .wrap { display: flex; align-items: center; justify-content: center; gap: 28px; flex-wrap: wrap; min-height: 220px; }
    .ring { position: relative; width: 200px; height: 200px; animation: pop .5s ease-out backwards; }
    svg { width: 100%; height: 100%; } circle { stroke-width: 6; transition: opacity .18s, stroke-width .18s; cursor: pointer; }
    circle:hover { stroke-width: 7.4; } circle.dim { opacity: .35; }
    .center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; }
    .center b { font-size: 24px; }
    ul { list-style: none; margin: 0; padding: 0; flex: 1; min-width: 230px; }
    li { display: flex; align-items: center; gap: 10px; padding: 9px 4px; border-block-end: 1px solid var(--border); font-size: 13px; }
    li > span:first-of-type { flex: 1; } li b { min-width: 52px; text-align: end; }
    li i { width: 10px; height: 10px; border-radius: 3px; flex: none; }
  `,
})
export class DonutChart {
  readonly items = input.required<{ label: L; value: number }[]>();
  readonly totalLabel = input<L>(['الإجمالي', 'Total']);
  protected readonly hover = signal(-1);
  protected readonly total = computed(() => this.items().reduce((n, x) => n + x.value, 0));
  protected readonly parts = computed(() => {
    let start = 0;
    return this.items().map((x) => { const share = (x.value / this.total()) * 100; const p = { ...x, share, start }; start += share; return p; });
  });
  protected readonly color = color; protected readonly fmt = fmt; protected readonly short = short;
}
