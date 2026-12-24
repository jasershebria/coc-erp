import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { Router } from '@angular/router';
import { BarChart, PageHeader, StatCards, StatusBadge } from '../../../shared/components/ui';
import { DataTable } from '../../../shared/components/data-table';
import { Fields } from '../../../shared/components/fields';
import { Icon } from '../../../shared/components/icon';
import { Text, TrPipe, Ui } from '../../../core/i18n';
import { Feedback } from '../../../core/feedback';
import { Field, Row } from '../models/page.models';
import { PageFactory, TableSection } from '../models/config';

type Values = Record<string, string | boolean | number>;
const defaults = (fields: Field[]): Values => Object.fromEntries(fields.filter((f) => f.value !== undefined).map((f) => [f.key, f.value!]));

/** Renders list, report, detail, confirmation and simple form pages from a PageConfig. */
@Component({
  selector: 'app-data-page',
  imports: [PageHeader, StatCards, StatusBadge, BarChart, DataTable, Fields, Icon, TrPipe],
  templateUrl: './data-page.html',
  styleUrl: './data-page.scss',
})
export class DataPage {
  private readonly ui = inject(Ui);
  private readonly fb = inject(Feedback);
  private readonly router = inject(Router);
  readonly page = input.required<PageFactory>();
  readonly id = input<string>();

  protected readonly config = computed(() => this.page()(this.id()));
  protected readonly sections = linkedSignal(() => this.config().sections ?? []);
  protected readonly draft = linkedSignal<Values>(() => defaults(this.config().filters ?? []));
  protected readonly applied = linkedSignal<Values>(() => { this.config(); return {}; });
  protected readonly filtersOpen = linkedSignal(() => { this.config(); return false; });
  /** Search box beside the filter button; applies while typing. */
  protected readonly query = linkedSignal(() => { this.config(); return ''; });
  protected readonly panelFields = computed(() => (this.config().filters ?? []).filter((f) => f.type !== 'search'));
  protected readonly searchHint = computed<Text>(() => this.config().filters?.find((f) => f.type === 'search')?.placeholder ?? ['بحث...', 'Search...']);
  protected readonly activeCount = computed(() => {
    const base = defaults(this.panelFields());
    return this.panelFields().filter((f) => { const v = this.applied()[f.key]; return !!v && v !== base[f.key]; }).length;
  });
  protected readonly tab = linkedSignal(() => this.config().tabs?.[0]?.key ?? '');
  protected readonly formValues = linkedSignal<Values>(() => defaults((this.config().form?.blocks ?? []).flatMap((b) => b.fields)));
  protected readonly submitted = linkedSignal(() => { this.config(); return false; });
  protected readonly previewing = linkedSignal(() => { this.config(); return false; });
  protected readonly selections = signal<Record<number, Set<string | number>>>({});

  protected readonly visible = computed(() =>
    this.sections()
      .map((s, index) => ({ s, index, rows: this.filter(s.rows) }))
      .filter((v) => !v.s.tab || v.s.tab === this.tab()),
  );
  protected readonly previewItems = computed(() => (this.config().form?.blocks ?? []).flatMap((b) => b.fields).map((f) => {
    const v = this.formValues()[f.key];
    const o = f.options?.find((x) => x.value === v);
    return { label: f.label, value: (f.type === 'checkbox' ? (v ? ['نعم', 'Yes'] : ['لا', 'No']) : o ? o.label : (v ?? '—')) as Text };
  }));

  protected apply() { this.applied.set({ ...this.draft() }); }
  protected clear() { this.draft.set(defaults(this.config().filters ?? [])); this.applied.set({}); this.query.set(''); }

  private filter(rows: Row[]): Row[] {
    const values = this.applied();
    const q = this.query().trim().toLowerCase();
    const found = q ? rows.filter((r) => Object.values(r).some((c) => (Array.isArray(c) ? c.join(' ') : String(c)).toLowerCase().includes(q))) : rows;
    return this.panelFields().reduce((out, f) => {
      const v = String(values[f.key] ?? '').trim();
      if (!v) return out;
      const m = f.match;
      if (!m) return out;
      return out.filter((r) => {
        if (!(m.key in r)) return true;
        const cell = String(r[m.key]);
        return m.op === 'eq' ? cell === v : m.op === 'from' ? cell >= v : cell <= v;
      });
    }, found);
  }

  protected csv = () => {
    const out: string[][] = [];
    for (const { s, rows } of this.visible()) {
      out.push(s.columns.map((c) => this.ui.t(c.label)));
      for (const r of rows) out.push(s.columns.map((c) => this.ui.t(r[c.key] as Text)));
    }
    return out;
  };

  protected changeRow(index: number) {
    return (before: Row, after: Row | null) =>
      this.sections.update((list) => list.map((s, i) => (i !== index ? s : { ...s, rows: s.rows.flatMap((r) => (r.id !== before.id ? [r] : after ? [after] : [])) })));
  }

  protected selected(index: number) { return this.selections()[index] ?? new Set<string | number>(); }
  protected select(index: number, set: Set<string | number>) { this.selections.update((s) => ({ ...s, [index]: set })); }

  protected bulk(index: number, section: TableSection, b: NonNullable<TableSection['bulk']>[number]) {
    this.fb.confirm({
      title: b.label, danger: b.danger,
      message: [`سيتم تطبيق الإجراء على ${this.selected(index).size} سجل تجريبي`, `This applies to ${this.selected(index).size} mock record(s)`],
      accept: () => {
        const chosen = this.selected(index);
        this.sections.update((list) => list.map((s, i) => (i !== index ? s : { ...s, rows: s.rows.flatMap((r) => (!chosen.has(r.id) ? [r] : [b.apply(r)].filter((x): x is Row => !!x))) })));
        this.select(index, new Set());
      },
    });
  }

  protected submit() {
    const form = this.config().form!;
    this.submitted.set(true);
    const missing = form.blocks.flatMap((b) => b.fields).some((f) => f.required && !this.formValues()[f.key]);
    if (missing) return this.fb.toast(['أكمل الحقول المطلوبة', 'Complete the required fields']);
    const a = form.submit;
    const done = () => {
      this.fb.toast(a.toast ?? ['تم الحفظ محلياً (بيانات تجريبية)', 'Saved locally (mock data)']);
      if (a.link) this.router.navigateByUrl(a.link);
    };
    if (a.confirm) this.fb.confirm({ title: a.label, message: a.confirm, danger: a.kind === 'danger', accept: done });
    else done();
  }

  protected reset() {
    this.formValues.set(defaults(this.config().form!.blocks.flatMap((b) => b.fields)));
    this.submitted.set(false);
    this.previewing.set(false);
  }
}
