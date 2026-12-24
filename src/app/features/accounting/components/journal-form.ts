import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PageHeader, EmptyState } from '../../../shared/components/ui';
import { Fields } from '../../../shared/components/fields';
import { Icon } from '../../../shared/components/icon';
import { money } from '../../../shared/components/data-table';
import { TrPipe } from '../../../core/i18n';
import { Feedback } from '../../../core/feedback';
import { Field, Action } from '../models/page.models';
import { ACCOUNTS, all, branchOptions, journalEntries, entryLines, opts } from '../../../shared/mock-data/accounting';
import { C_JOURNAL, crumbs, here } from '../pages/common';

interface Line { id: number; account: string; sub: string; debit: number | null; credit: number | null; branch: string; subBranch: string; note: string; }
interface Doc { id: number; file: string; name: string; description: string; }

/** New and edit journal entry: header fields, balanced line grid and attachments. */
import { Select, SelectOption, accountOptions } from '../../../shared/components/select';

@Component({
  selector: 'app-journal-form',
  imports: [FormsModule, PageHeader, EmptyState, Fields, Icon, TrPipe, Select],
  templateUrl: './journal-form.html',
  styles: `
    .lines { table-layout: fixed; min-width: 1150px; }
    .c-no { width: 60px; } .c-acc { width: 16%; } .c-sub { width: 19%; } .c-amt { width: 11%; } .c-br { width: 10%; } .c-act { width: 68px; }
    .lines th, .lines td { padding-inline: 6px; }
    .lines th:first-child, .lines td:first-child { padding-inline-start: 16px; }
    .lines th:last-child, .lines td:last-child { padding-inline-end: 16px; }
    .lines tbody td { padding-block: 10px; }
    .lines tbody tr:hover td { background: transparent; }
    .lines td app-select, .lines td.acc app-select { width: 100%; min-width: 0; }
    .lines td .control { min-width: 0; }
    .lines .mid, .lines .amt { text-align: center; }
    .amt { font-variant-numeric: tabular-nums; appearance: textfield; }
    .amt::-webkit-inner-spin-button, .amt::-webkit-outer-spin-button { appearance: none; margin: 0; }
    .lines tfoot td { padding-block: 14px; border-block-start: 2px solid var(--border-strong); border-block-end: 0; }
    .total { font-size: 15px; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .state { display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 999px; font-size: 12.5px; background: var(--danger-soft); color: var(--danger); }
    .state.ok { background: var(--ok-soft); color: var(--ok); }
    .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    .doc { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)) auto; gap: 10px; align-items: end; margin-block-end: 10px; }
    .doc label { display: flex; flex-direction: column; gap: 4px; font-size: 12.5px; }
    @media (max-width: 800px) { .doc { grid-template-columns: 1fr; } }
  `,
})
export class JournalForm {
  private readonly fb = inject(Feedback);
  private readonly router = inject(Router);
  readonly id = input<string>();

  protected readonly entry = computed(() => (this.id() ? journalEntries(40).find((r) => String(r.id) === this.id()) ?? journalEntries()[1] : null));
  protected readonly title = computed(() => (this.entry() ? (['تعديل القيد المحاسبي', 'Edit journal entry'] as const) : (['إدخال قيد يومي جديد', 'New journal entry'] as const)));
  protected readonly crumbs = computed(() => crumbs(C_JOURNAL, this.entry() ? here('تعديل', 'Edit') : here('إدخال قيد جديد', 'New entry')));
  protected readonly actions = computed<Action[]>(() => this.entry()
    ? [
        { label: ['عرض القيد', 'View entry'], icon: 'eye', link: `/accounting/journal/${this.entry()!.id}` },
        { label: ['القيود غير المرحلة', 'Unposted entries'], icon: 'clock', link: '/accounting/journal/unposted' },
        { label: ['جميع القيود', 'All entries'], icon: 'list', link: '/accounting/journal' },
      ]
    : [{ label: ['العودة للقائمة', 'Back to list'], link: '/accounting/journal' }]);

  protected readonly headerFields = computed<Field[]>(() => {
    const e = this.entry();
    return [
      { key: 'date', label: ['تاريخ القيد', 'Entry date'], type: 'date', required: true, value: e ? String(e['date']) : '2026-12-24' },
      { key: 'reference', label: ['رقم المرجع', 'Reference'], type: 'text', readonly: !e, value: e ? String(e['number']) : '', placeholder: ['تلقائي', 'Automatic'] },
      { key: 'branch', label: ['الفرع (لرأس القيد)', 'Branch (entry header)'], type: 'select', required: true, value: e ? String(e['branchKey']) : '', options: branchOptions(all('---------', '---------')) },
      e
        ? { key: 'status', label: ['الحالة', 'Status'], type: 'select', value: 'draft', options: opts(['draft', 'غير مرحل', 'Unposted'], ['posted', 'مرحل', 'Posted']) }
        : { key: 'kind', label: ['نوع القيد', 'Entry type'], type: 'select', value: 'regular', options: opts(['regular', 'عادي', 'Regular'], ['opening', 'افتتاحي', 'Opening'], ['closing', 'إقفال', 'Closing'], ['adjust', 'تسوية', 'Adjustment']) },
      { key: 'description', label: ['الشرح', 'Description'], type: 'textarea', required: true, value: e ? (e['description'] as readonly string[])[0] : '', placeholder: ['أدخل وصف القيد المحاسبي', 'Describe the entry'] },
    ];
  });
  protected readonly values = linkedSignal<Record<string, string | boolean | number>>(() => Object.fromEntries(this.headerFields().map((f) => [f.key, f.value ?? ''])));
  protected readonly lines = linkedSignal<Line[]>(() => {
    const e = this.entry();
    if (!e) return [];
    return entryLines(Number(e['debit'])).map((l, i) => ({ id: i + 1, account: i ? '51' : '11', sub: i ? '5101' : '1102', debit: Number(l['debit']) || null, credit: Number(l['credit']) || null, branch: 'Head office', subBranch: '', note: (l['note'] as readonly string[])[0] }));
  });
  protected readonly docs = signal<Doc[]>([]);
  protected readonly submitted = signal(false);
  private seq = 100;

  protected readonly mainOptions = accountOptions(['-- اختر الحساب --', '-- Account --'], ACCOUNTS.filter((a) => a.level === 2));
  private readonly subCache = new Map<string, SelectOption[]>();
  /** Cached per parent so each row keeps a stable options array. */
  protected subOptions(parent: string) {
    let list = this.subCache.get(parent);
    if (!list) this.subCache.set(parent, (list = accountOptions(['-- اختر الحساب الفرعي --', '-- Sub-account --'], ACCOUNTS.filter((a) => a.level === 3 && a.parent === parent))));
    return list;
  }
  protected readonly noSub: SelectOption[] = [{ value: '', label: '---------' }];
  protected readonly branches = branchOptions(all('---------', '---------'));

  protected readonly debit = computed(() => this.lines().reduce((n, l) => n + (Number(l.debit) || 0), 0));
  protected readonly credit = computed(() => this.lines().reduce((n, l) => n + (Number(l.credit) || 0), 0));
  protected readonly diff = computed(() => Math.round((this.debit() - this.credit()) * 100) / 100);
  protected readonly balanced = computed(() => this.debit() > 0 && this.diff() === 0);
  protected readonly money = money;
  protected readonly abs = Math.abs;

  protected addLine() { this.lines.update((l) => [...l, { id: ++this.seq, account: '', sub: '', debit: null, credit: null, branch: String(this.values()['branch'] ?? ''), subBranch: '', note: '' }]); }
  protected patch(id: number, p: Partial<Line>) { this.lines.update((l) => l.map((x) => (x.id === id ? { ...x, ...p } : x))); }
  protected removeLine(id: number) { this.lines.update((l) => l.filter((x) => x.id !== id)); }
  protected addDoc(file = '') { this.docs.update((d) => [...d, { id: ++this.seq, file, name: file, description: '' }]); }
  protected addFiles(input: HTMLInputElement) { Array.from(input.files ?? []).forEach((f) => this.addDoc(f.name)); input.value = ''; }
  protected removeDoc(id: number) { this.docs.update((d) => d.filter((x) => x.id !== id)); }
  protected recalc() { this.lines.update((l) => [...l]); this.fb.toast(['تمت إعادة حساب الإجماليات', 'Totals recalculated']); }

  protected reset() {
    this.fb.confirm({
      title: ['إعادة تعيين', 'Reset'], message: ['سيتم مسح كل البيانات المدخلة.', 'Everything entered will be cleared.'], danger: true,
      accept: () => { this.values.set(Object.fromEntries(this.headerFields().map((f) => [f.key, f.value ?? '']))); this.lines.set([]); this.docs.set([]); this.submitted.set(false); },
    });
  }

  protected save() {
    this.submitted.set(true);
    const v = this.values();
    if (!v['date'] || !v['branch'] || !v['description']) return this.fb.toast(['أكمل الحقول المطلوبة', 'Complete the required fields']);
    if (this.lines().length < 2 || this.lines().some((l) => !l.sub)) return this.fb.toast(['أضف سطرين على الأقل واختر الحساب لكل سطر', 'Add at least two lines, each with an account']);
    if (!this.balanced()) return this.fb.toast(['القيد غير متوازن', 'The entry is not balanced']);
    this.fb.toast(['تم حفظ القيد محلياً (بيانات تجريبية)', 'Entry saved locally (mock data)']);
    this.router.navigateByUrl('/accounting/journal');
  }
}
