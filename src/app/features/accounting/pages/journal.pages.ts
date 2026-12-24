import { L } from '../../../core/i18n';
import { RowAction, Row, Column } from '../models/page.models';
import { PageFactory } from '../models/config';
import { SOURCES, SUPPLIERS, day, entryLines, journalEntries, opts, branchOf } from '../../../shared/mock-data/accounting';
import { C_JOURNAL, PDF, REFRESH, back, branchField, crumbs, fromField, here, searchField, statusField, toField, yearField } from './common';

const view = (r: Row) => `/accounting/journal/${r.id}`;
const sum = (rows: Row[], key: string) => rows.reduce((n, r) => n + Number(r[key] ?? 0), 0);
const fmt = (n: number) => n.toLocaleString('en-US');
const sourceField = statusField(['المصدر', 'Source'], SOURCES.map((s) => [s.value, ...(s.label as L)] as [string, string, string]), ['جميع المصادر', 'All sources'], 'sourceKey');

const entryActions: RowAction[] = [
  { label: ['عرض', 'View'], icon: 'eye', link: view },
  { label: ['تعديل', 'Edit'], icon: 'edit', link: (r) => `/accounting/journal/${r.id}/edit`, visible: (r) => r['status'] === 'draft' },
  { label: ['ترحيل', 'Post'], icon: 'check', visible: (r) => r['status'] === 'draft', confirm: ['ترحيل هذا القيد؟', 'Post this entry?'], apply: (r) => ({ ...r, status: 'posted' }) },
  { label: ['إنشاء قيد عكسي', 'Create reversing entry'], icon: 'reverse', link: (r) => `/accounting/journal/${r.id}/reverse`, visible: (r) => r['status'] === 'posted' },
  { label: ['PDF', 'PDF'], icon: 'file' },
  { label: ['إلغاء القيد', 'Cancel entry'], icon: 'ban', danger: true, link: (r) => `/accounting/journal/${r.id}/cancel`, visible: (r) => r['status'] === 'draft' },
];

export const journalList: PageFactory = () => ({
  title: ['القيود المحاسبية', 'Journal entries'],
  desc: ['قائمة القيود اليومية', 'Daily journal entries'],
  crumbs: crumbs(here('القيود المحاسبية', 'Journal entries')),
  actions: [
    { label: ['قيد جديد', 'New entry'], icon: 'plus', kind: 'primary', link: '/accounting/journal/new' },
    { label: ['تحديث تلقائي', 'Auto refresh'], icon: 'clock', toast: ['تم تبديل التحديث التلقائي (محلياً)', 'Auto refresh toggled (local only)'] },
    REFRESH,
  ],
  filters: [
    searchField(['بحث', 'Search'], ['رقم القيد، الوصف...', 'Entry number, description...']),
    fromField('date', ['التاريخ من', 'Date from']), toField('date', ['التاريخ إلى', 'Date to']), yearField(),
    statusField(['الحالة', 'Status'], [['draft', 'غير مرحل', 'Unposted'], ['posted', 'مرحل', 'Posted']], ['الكل', 'All']),
    statusField(['نوع القيد', 'Entry type'], [['opening', 'افتتاحي', 'Opening'], ['regular', 'عادي', 'Regular']], ['الكل', 'All'], 'kindKey'),
    sourceField,
  ],
  sections: [{
    title: ['قائمة القيود', 'Entries'],
    columns: [
      { key: 'serial', label: ['مسلسل', '#'], type: 'num' }, { key: 'number', label: ['رقم القيد', 'Entry no.'], type: 'num', link: view },
      { key: 'date', label: ['التاريخ', 'Date'], type: 'date' }, { key: 'description', label: ['الشرح', 'Description'] },
      { key: 'source', label: ['المصدر', 'Source'] }, { key: 'kind', label: ['النوع', 'Type'] },
      { key: 'debit', label: ['إجمالي المدين', 'Total debit'], type: 'money' }, { key: 'credit', label: ['إجمالي الدائن', 'Total credit'], type: 'money' },
      { key: 'status', label: ['الحالة', 'Status'], type: 'status' }, { key: 'balance', label: ['التوازن', 'Balance'], type: 'status' },
    ],
    rows: journalEntries(), rowActions: entryActions, empty: ['لا توجد قيود تطابق معايير البحث.', 'No entries match the search.'],
  }],
});

export const unpostedList: PageFactory = () => {
  const rows = journalEntries(40).filter((r) => r['status'] === 'draft').map((r): Row => ({ ...r, approval: 'draft' }));
  return {
    title: ['القيود غير المرحلة', 'Unposted entries'],
    desc: ['قيود تنتظر الترحيل', 'Entries waiting to be posted'],
    crumbs: crumbs(C_JOURNAL, here('قيود غير مرحلة', 'Unposted')),
    actions: [
      { label: ['قيد جديد', 'New entry'], icon: 'plus', kind: 'primary', link: '/accounting/journal/new' },
      { label: ['جميع القيود', 'All entries'], icon: 'list', link: '/accounting/journal' }, REFRESH,
    ],
    stats: [
      { label: ['قيود غير مرحلة', 'Unposted entries'], value: rows.length, icon: 'clock', tone: 'warn' },
      { label: ['قيود الإيرادات', 'Revenue entries'], value: rows.filter((r) => r['sourceKey'] === 'revenues').length, icon: 'coins', tone: 'info' },
      { label: ['إجمالي المدين', 'Total debit'], value: fmt(sum(rows, 'debit')), icon: 'cash' },
      { label: ['إجمالي الدائن', 'Total credit'], value: fmt(sum(rows, 'credit')), icon: 'wallet', tone: 'violet' },
    ],
    info: [{ title: ['إحصائيات إضافية', 'More figures'], items: [{ label: ['متوسط عدد السطور', 'Average lines'], value: String(Math.round(sum(rows, 'lines') / (rows.length || 1))), type: 'num' }, { label: ['أقدم قيد غير مرحل', 'Oldest unposted'], value: String(rows.at(-1)?.['date'] ?? '—'), type: 'num' }] }],
    filterTitle: ['الفلاتر', 'Filters'], applyLabel: ['تصفية', 'Filter'],
    filters: [
      searchField(['البحث العام', 'General search']), { key: 'period', label: ['فترة التاريخ', 'Date range'], type: 'select', options: [{ value: '', label: ['كل الفترات', 'All'] }, { value: 'today', label: ['اليوم', 'Today'] }, { value: 'week', label: ['هذا الأسبوع', 'This week'] }, { value: 'month', label: ['هذا الشهر', 'This month'] }] }, fromField(), toField(),
      statusField(['حالة القيد', 'Entry status'], [['draft', 'غير معتمد', 'Not approved'], ['approved', 'معتمد', 'Approved']], ['جميع الحالات', 'All statuses'], 'approval'),
      sourceField,
    ],
    sections: [{
      title: ['القيود', 'Entries'], selectable: true,
      bulk: [
        { label: ['ترحيل المحدد', 'Post selected'], apply: () => null },
        { label: ['إلغاء المحدد', 'Cancel selected'], danger: true, apply: () => null },
      ],
      columns: [
        { key: 'number', label: ['رقم القيد', 'Entry no.'], type: 'num', link: view }, { key: 'date', label: ['التاريخ', 'Date'], type: 'date' },
        { key: 'description', label: ['الشرح', 'Description'] }, { key: 'source', label: ['المديول', 'Module'] }, { key: 'lines', label: ['عدد السطور', 'Lines'], type: 'num' },
        { key: 'debit', label: ['إجمالي المدين', 'Total debit'], type: 'money' }, { key: 'credit', label: ['إجمالي الدائن', 'Total credit'], type: 'money' },
        { key: 'status', label: ['الحالة', 'Status'], type: 'status' },
      ],
      rows, rowActions: entryActions, empty: ['ممتاز! لا توجد قيود تنتظر الترحيل', 'No entries are waiting to be posted'],
    }],
  };
};

export const autoList: PageFactory = () => {
  const rows: Row[] = Array.from({ length: 14 }, (_, i) => {
    const state = ['final', 'reviewed', 'created'][i % 3];
    return {
      id: 700 - i, reference: `PAY-2026-${700 - i}`, invoice: `INV-${5200 - i * 3}`, supplier: SUPPLIERS[i % 3], branch: branchOf(i), branchKey: branchOf(i)[1],
      method: i % 2 ? (['شيك', 'Cheque'] as L) : (['تحويل بنكي', 'Bank transfer'] as L), methodKey: i % 2 ? 'cheque' : 'transfer',
      amount: 7800 + ((i * 431) % 50) * 900, date: day(i), status: state, invoiceEntry: state === 'created' ? 'draft' : 'posted',
      paymentEntry: state === 'final' ? 'posted' : 'draft', confirmEntry: state === 'final' ? 'posted' : 'missing', entryId: 1040 - i,
    };
  });
  return {
    title: ['القيود التلقائية المنشأة', 'Automatic journal entries'],
    desc: ['عرض وإدارة القيود المحاسبية المنشأة تلقائياً من نظام المدفوعات', 'Entries generated automatically by the payments system'],
    crumbs: crumbs(C_JOURNAL, here('القيود التلقائية', 'Automatic entries')),
    actions: [
      { label: ['إعدادات القيود التلقائية', 'Automatic entry settings'], icon: 'settings', link: '/settings/auto-journal' },
      { label: ['دليل الاستخدام', 'User guide'], icon: 'book', link: '/accounting/journal/auto/help' },
    ],
    stats: [
      { label: ['إجمالي الدفعات', 'Total payments'], value: rows.length, icon: 'card' },
      { label: ['قيود مرحلة نهائياً', 'Finally posted'], value: rows.filter((r) => r['status'] === 'final').length, icon: 'checkCircle' },
      { label: ['قيود مسودة', 'Draft entries'], value: rows.filter((r) => r['status'] === 'created').length, icon: 'edit', tone: 'warn' },
      { label: ['قيود معتمدة', 'Approved entries'], value: rows.filter((r) => r['status'] === 'reviewed').length, icon: 'shield', tone: 'info' },
      { label: ['قيود فاشلة', 'Failed entries'], value: 0, icon: 'alert', tone: 'danger' },
      { label: ['إجمالي المبلغ', 'Total amount'], value: fmt(sum(rows, 'amount')), icon: 'cash', tone: 'violet' },
    ],
    applyLabel: ['تصفية', 'Filter'],
    filters: [
      searchField(['البحث', 'Search']), branchField(),
      statusField(['طريقة الدفع', 'Payment method'], [['cheque', 'شيك', 'Cheque'], ['transfer', 'تحويل بنكي', 'Bank transfer']], ['جميع الطرق', 'All methods'], 'methodKey'),
      statusField(['الحالة', 'Status'], [['created', 'قيد منشأ', 'Created'], ['reviewed', 'مرحل للمراجعة', 'In review'], ['final', 'معتمد نهائياً', 'Final']]),
    ],
    sections: [{
      title: ['القيود', 'Entries'],
      columns: [
        { key: 'reference', label: ['المرجع', 'Reference'], type: 'num' }, { key: 'invoice', label: ['الفاتورة', 'Invoice'], type: 'num' },
        { key: 'supplier', label: ['المورد', 'Supplier'] }, { key: 'branch', label: ['الفرع', 'Branch'] }, { key: 'method', label: ['طريقة الدفع', 'Method'] },
        { key: 'amount', label: ['المبلغ', 'Amount'], type: 'money' }, { key: 'date', label: ['تاريخ الدفع', 'Payment date'], type: 'date' },
        { key: 'status', label: ['الحالة', 'Status'], type: 'status' }, { key: 'invoiceEntry', label: ['قيد الفاتورة', 'Invoice entry'], type: 'status' },
        { key: 'paymentEntry', label: ['قيد الدفع', 'Payment entry'], type: 'status' }, { key: 'confirmEntry', label: ['تأكيد الدفع', 'Payment confirmation'], type: 'status' },
      ],
      rows, empty: ['لا توجد قيود تلقائية', 'No automatic entries'],
      rowActions: [
        { label: ['عرض قيد الفاتورة', 'View invoice entry'], icon: 'eye', link: (r) => `/accounting/journal/${r['entryId']}` },
        { label: ['عرض قيد الدفع', 'View payment entry'], icon: 'eye', link: (r) => `/accounting/journal/${r['entryId']}` },
        { label: ['ترحيل للحسابات', 'Post to accounts'], icon: 'check', visible: (r) => r['status'] !== 'final', confirm: ['ترحيل القيد للحسابات؟', 'Post to the accounts?'], apply: (r) => ({ ...r, status: 'final', invoiceEntry: 'posted', paymentEntry: 'posted', confirmEntry: 'posted' }) },
      ],
    }],
  };
};

export const failedList: PageFactory = () => ({
  title: ['إصلاح الفواتير التي فشلت في إنشاء القيود', 'Invoices whose entries failed'],
  desc: ['إعادة محاولة إنشاء القيود المحاسبية للفواتير التي فشلت', 'Retry creating journal entries for failed invoices'],
  crumbs: crumbs(C_JOURNAL, here('القيود الفاشلة', 'Failed entries')),
  actions: [
    { label: ['العودة للفواتير', 'Back to invoices'], link: '/payables/invoices' },
    { label: ['إعدادات القيود التلقائية', 'Automatic entry settings'], icon: 'settings', link: '/settings/auto-journal' },
    { label: ['إعدادات حسابات الدفع', 'Payment account settings'], icon: 'card', link: '/payables/settings/payment-accounts' },
  ],
  notices: [{ kind: 'info', title: ['معلومات مهمة', 'Good to know'], lines: [['تأكد من ضبط الحسابات الافتراضية قبل إعادة المحاولة.', 'Set the default accounts before retrying.']] }],
  sections: [{
    title: ['الفواتير الفاشلة', 'Failed invoices'],
    columns: [
      { key: 'invoice', label: ['الفاتورة', 'Invoice'], type: 'num' }, { key: 'supplier', label: ['المورد', 'Supplier'] },
      { key: 'amount', label: ['المبلغ', 'Amount'], type: 'money' }, { key: 'reason', label: ['سبب الفشل', 'Failure reason'] }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' },
    ],
    rows: [
      { id: 1, invoice: 'INV-5181', supplier: SUPPLIERS[0], amount: 18400, reason: ['لا يوجد حساب دائن افتراضي', 'No default credit account'], status: 'failed' },
      { id: 2, invoice: 'INV-5174', supplier: SUPPLIERS[2], amount: 6250, reason: ['الفترة المحاسبية مقفلة', 'Accounting period is closed'], status: 'failed' },
    ],
    rowActions: [{ label: ['إعادة المحاولة', 'Retry'], icon: 'refresh', confirm: ['إعادة محاولة إنشاء القيد؟', 'Retry creating the entry?'], apply: () => null }],
    empty: ['ممتاز! لا توجد فواتير فشلت في إنشاء القيود المحاسبية', 'No invoices have failed entries'],
  }],
});

export const unpostLogs: PageFactory = () => {
  const rows: Row[] = Array.from({ length: 12 }, (_, i) => ({
    id: i + 1, number: `JV-2026-${1027 - i * 3}`, date: day(i * 2), user: i % 3 ? 'admin' : 'm.hassan', branch: branchOf(i), branchKey: branchOf(i)[1],
    reason: ['تصحيح خطأ في الحساب', 'Wrong account corrected'] as L, amount: 3200 + i * 870, entryId: 1027 - i * 3,
  }));
  return {
    title: ['سجلات إلغاء الترحيل', 'Unposting log'],
    desc: ['مراجعة وتتبع عمليات إلغاء ترحيل القيود المحاسبية', 'Review and trace unposting operations'],
    crumbs: crumbs(C_JOURNAL, here('سجلات إلغاء الترحيل', 'Unposting log')),
    actions: [{ label: ['عرض القيود المحاسبية', 'View journal entries'], icon: 'list', link: '/accounting/journal' }],
    stats: [
      { label: ['إجمالي العمليات', 'Total operations'], value: rows.length, icon: 'clipboard' },
      { label: ['اليوم', 'Today'], value: 1, icon: 'clock', tone: 'info' },
      { label: ['هذا الشهر', 'This month'], value: 4, icon: 'calendar', tone: 'warn' },
      { label: ['المستخدمين', 'Users'], value: 2, icon: 'users', tone: 'violet' },
    ],
    applyLabel: ['بحث', 'Search'],
    filters: [fromField(), toField(), { key: 'q', label: ['المستخدم', 'User'], type: 'search' }, branchField()],
    sections: [{
      title: ['السجلات', 'Records'],
      columns: [
        { key: 'number', label: ['رقم القيد', 'Entry no.'], type: 'num', link: (r) => `/accounting/journal/${r['entryId']}` },
        { key: 'date', label: ['تاريخ الإلغاء', 'Date'], type: 'date' }, { key: 'user', label: ['المستخدم', 'User'] }, { key: 'branch', label: ['الفرع', 'Branch'] },
        { key: 'reason', label: ['السبب', 'Reason'] }, { key: 'amount', label: ['المبلغ', 'Amount'], type: 'money' },
      ],
      rows, empty: ['لا توجد سجلات إلغاء ترحيل', 'No unposting records'],
    }],
  };
};

const entryById = (id?: string) => journalEntries(40).find((r) => String(r.id) === id) ?? journalEntries()[0];
const lineColumns: Column[] = [
  { key: 'account', label: ['الحساب', 'Account'] }, { key: 'note', label: ['البيان', 'Memo'] },
  { key: 'debit', label: ['مدين', 'Debit'], type: 'money', total: true }, { key: 'credit', label: ['دائن', 'Credit'], type: 'money', total: true },
  { key: 'branch', label: ['الفرع', 'Branch'] },
];
const basics = (e: Row) => ({
  title: ['معلومات القيد الأساسية', 'Entry details'] as L,
  items: [
    { label: ['تاريخ القيد', 'Entry date'] as L, value: e['date'] as string, type: 'num' as const },
    { label: ['رقم المرجع', 'Reference'] as L, value: e['number'] as string, type: 'num' as const },
    { label: ['الفرع', 'Branch'] as L, value: e['branch'] as L },
    { label: ['الحالة', 'Status'] as L, value: e['status'] as string, type: 'status' as const },
    { label: ['المصدر', 'Source'] as L, value: e['source'] as L },
    { label: ['نوع القيد', 'Entry type'] as L, value: e['kind'] as L },
    { label: ['الشرح', 'Description'] as L, value: e['description'] as L },
    { label: ['التوازن', 'Balance'] as L, value: 'balanced', type: 'status' as const },
  ],
});

export const journalDetail: PageFactory = (id) => {
  const e = entryById(id);
  const posted = e['status'] !== 'draft';
  return {
    title: [`تفاصيل القيد #${e.id}`, `Entry #${e.id}`],
    crumbs: crumbs(C_JOURNAL, here(`تفاصيل القيد #${e.id}`, `Entry #${e.id}`)),
    actions: [
      ...(posted
        ? [{ label: ['إنشاء قيد عكسي', 'Create reversing entry'] as L, icon: 'reverse' as const, link: `/accounting/journal/${e.id}/reverse` }]
        : [{ label: ['ترحيل', 'Post'] as L, icon: 'check' as const, kind: 'primary' as const, confirm: ['ترحيل هذا القيد؟', 'Post this entry?'] as L },
           { label: ['تعديل', 'Edit'] as L, icon: 'edit' as const, link: `/accounting/journal/${e.id}/edit` },
           { label: ['إلغاء القيد', 'Cancel entry'] as L, icon: 'ban' as const, kind: 'danger' as const, link: `/accounting/journal/${e.id}/cancel` }]),
      PDF, back('/accounting/journal', ['عودة', 'Back']),
    ],
    info: [basics(e)],
    sections: [
      { title: ['سطور القيد', 'Entry lines'], columns: lineColumns, rows: entryLines(Number(e['debit'])) },
      { title: ['القيود العكسية', 'Reversing entries'], empty: ['لا توجد قيود عكسية', 'No reversing entries'], rows: [], columns: [{ key: 'number', label: ['رقم القيد العكسي', 'Reversing entry'], type: 'num' }, { key: 'date', label: ['التاريخ', 'Date'], type: 'date' }, { key: 'amount', label: ['المبلغ', 'Amount'], type: 'money' }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }] },
      {
        title: ['المستندات المرفقة', 'Attachments'],
        columns: [{ key: 'name', label: ['اسم المستند', 'Document'] }, { key: 'uploaded', label: ['تاريخ الرفع', 'Uploaded'], type: 'date' }, { key: 'docId', label: ['ID', 'ID'], type: 'num' }, { key: 'size', label: ['الحجم', 'Size'], type: 'num' }],
        rows: [{ id: 1, name: ['إيصال التحويل.pdf', 'transfer-receipt.pdf'], uploaded: String(e['date']), docId: 88, size: '214 KB' }],
        rowActions: [{ label: ['تحميل', 'Download'], icon: 'download' }],
      },
      {
        title: ['القيود العكسية', 'Reversing entries'], empty: ['لا توجد قيود عكسية', 'No reversing entries'],
        columns: [{ key: 'number', label: ['رقم القيد العكسي', 'Reversing entry'], type: 'num' }, { key: 'date', label: ['التاريخ', 'Date'], type: 'date' }, { key: 'amount', label: ['المبلغ', 'Amount'], type: 'money' }, { key: 'status', label: ['الحالة', 'Status'], type: 'status' }],
        rows: e['status'] === 'reversed' ? [{ id: 1, number: `JV-2026-${Number(e.id) + 1}`, date: String(e['date']), amount: Number(e['debit']), status: 'posted' }] : [],
        rowActions: [{ label: ['عرض', 'View'], icon: 'eye', link: () => `/accounting/journal/${Number(e.id) + 1}` }],
      },
    ],
  };
};

export const journalReverse: PageFactory = (id) => {
  const e = entryById(id);
  return {
    title: ['إنشاء قيد عكسي للقيد المحاسبي', 'Create a reversing entry'],
    crumbs: crumbs(C_JOURNAL, { label: [`تفاصيل القيد #${e.id}`, `Entry #${e.id}`], link: `/accounting/journal/${e.id}` }, here('قيد عكسي', 'Reversal')),
    notices: [{ kind: 'warn', title: ['إنشاء قيد عكسي سيقوم بـ:', 'A reversing entry will:'], lines: [
      ['إنشاء قيد جديد يعكس المدين والدائن للقيد الأصلي', 'Create a new entry that swaps the debits and credits'],
      ['الإبقاء على القيد الأصلي دون حذف', 'Keep the original entry'],
      ['جميع العمليات محمية ومسجلة لأغراض المراجعة والأمان', 'Record the operation for audit'],
    ] }],
    info: [basics(e)],
    sections: [{ title: ['سطور القيد', 'Entry lines'], columns: lineColumns, rows: entryLines(Number(e['debit'])) }],
    form: {
      blocks: [{ fields: [
        { key: 'reason', label: ['سبب إنشاء القيد العكسي', 'Reason for reversal'], type: 'textarea', required: true },
        { key: 'confirm', label: ['أؤكد إنشاء القيد العكسي', 'I confirm creating the reversing entry'], type: 'checkbox', required: true, wide: true },
      ] }],
      submit: { label: ['إنشاء قيد عكسي', 'Create reversing entry'], icon: 'reverse', link: `/accounting/journal/${e.id}` },
    },
    actions: [{ label: ['إلغاء العملية', 'Cancel'], link: `/accounting/journal/${e.id}` }],
  };
};

export const journalCancel: PageFactory = (id) => {
  const e = entryById(id);
  return {
    title: ['إلغاء القيد المحاسبي', 'Cancel journal entry'],
    crumbs: crumbs(C_JOURNAL, here('إلغاء القيد', 'Cancel entry')),
    actions: [{ label: ['لا، العودة للقيد', 'No, back to the entry'], link: `/accounting/journal/${e.id}` }],
    notices: [
      { kind: 'danger', title: ['عواقب إلغاء القيد:', 'What cancelling does:'], lines: [['لا يمكن التراجع عن هذا الإجراء', 'This cannot be undone'], ['سيتم إزالة تأثير القيد من الحسابات', 'The entry is removed from account balances']] },
      { kind: 'warn', title: ['تحذير: هذا القيد مرتبط ببيانات أخرى', 'This entry is linked to other records'], lines: [
        ['يجب اختيار إحدى الطرق التالية:', 'Choose one of the following:'],
        ['في حالة الحذف القسري: سيتم إزالة المراجع من البيانات المرتبطة', 'Forced deletion removes references from linked records'],
      ] },
    ],
    info: [{ title: ['تفاصيل القيد المراد إلغاؤه', 'Entry to be cancelled'], items: basics(e).items }],
    sections: [{ title: [`سطور القيد`, 'Entry lines'], columns: lineColumns, rows: entryLines(Number(e['debit'])) }],
    form: {
      blocks: [{ fields: [{ key: 'method', label: ['طريقة الإلغاء', 'Cancellation method'], type: 'select', value: 'normal', options: opts(['normal', 'نعم، إلغاء القيد نهائياً', 'Cancel the entry permanently'], ['force', 'حذف قسري (مع إزالة المراجع)', 'Forced deletion (remove references)']) }] }],
      submit: { label: ['تأكيد الإلغاء', 'Confirm cancellation'], icon: 'trash', kind: 'danger', link: '/accounting/journal', confirm: ['لا يمكن التراجع. هل تريد المتابعة؟', 'This cannot be undone. Continue?'], toast: ['تم الإلغاء في البيانات التجريبية', 'Cancelled in the mock data'] },
    },
  };
};

export const autoHelp: PageFactory = () => ({
  title: ['دليل نظام القيود التلقائية', 'Automatic entries guide'],
  desc: ['شرح مفصل لكيفية عمل نظام إنشاء القيود المحاسبية التلقائية', 'How automatic journal entry creation works'],
  crumbs: crumbs(C_JOURNAL, { label: ['القيود التلقائية', 'Automatic entries'], link: '/accounting/journal/auto' }, here('الدليل', 'Guide')),
  actions: [
    { label: ['إعدادات القيود التلقائية', 'Automatic entry settings'], icon: 'settings', link: '/settings/auto-journal' },
    { label: ["عرض القيود المنشأة", "View created entries"], icon: "list", kind: "primary", link: "/accounting/journal/auto" },
  ],
  notices: [
    { kind: 'info', title: ['نظرة عامة على النظام', 'Overview'], lines: [['سرعة في الإنجاز: إنشاء القيود تلقائياً دون تدخل يدوي', 'Speed: entries are created without manual work'], ['دقة عالية: تقليل الأخطاء البشرية في القيود', 'Accuracy: fewer human errors'], ['قابلية التخصيص: إعدادات مرنة حسب احتياجات الشركة', 'Customisable to the company’s needs']] },
    { kind: 'ok', title: ['خطوات تشغيل النظام', 'Setup steps'], lines: [['إعداد الحسابات الافتراضية', 'Set the default accounts'], ['تفعيل النظام', 'Enable the system'], ['اعتماد الفواتير', 'Approve invoices'], ['مراجعة القيود', 'Review the entries'], ['الترحيل النهائي', 'Final posting']] },
    { kind: 'info', title: ['أنواع القيود التي يتم إنشاؤها', 'Entry types created'], lines: [['قيد الفاتورة', 'Invoice entry'], ['قيد الدفع', 'Payment entry'], ['قيد تأكيد الدفع', 'Payment confirmation entry']] },
    { kind: 'warn', title: ['تحذيرات مهمة', 'Warnings'], lines: [['لا تُنشأ القيود إذا لم تُحدد الحسابات الافتراضية.', 'No entry is created without default accounts.']] },
    { kind: 'ok', title: ['نصائح للاستخدام الأمثل', 'Tips'], lines: [['راجع القيود دورياً قبل الترحيل النهائي.', 'Review entries regularly before final posting.']] },
  ],
});

