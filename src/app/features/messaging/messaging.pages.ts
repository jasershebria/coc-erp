import { L } from '../../core/i18n';
import { PageFactory } from '../accounting/models/config';
import { Row } from '../accounting/models/page.models';
import { day } from '../../shared/mock-data/accounting';
import { pick } from '../../shared/mock-data/payables';
import { add, col, del, fld, formPage, moduleTrail, req, sel, setStatus, stat, tri, choose, view, check } from '../../shared/kit';
import { back, here, searchField, statusField } from '../accounting/pages/common';

const trail = moduleTrail('الرسائل', 'Messages', '/messaging');
const PEOPLE: L[] = [['محمد حسن', 'Mohamed Hassan'], ['سارة علي', 'Sara Ali'], ['أحمد فؤاد', 'Ahmed Fouad'], ['منى سمير', 'Mona Samir']];
const SUBJECTS: L[] = [['اعتماد قيد اشتراكات ديسمبر', 'Approve December membership entry'], ['فاتورة الصيانة تحتاج مراجعة', 'Maintenance invoice needs review'], ['تقرير الودائع الشهري', 'Monthly deposits report'], ['جرد مخزن المقر', 'Head office stock count']];
const messages = (): Row[] => Array.from({ length: 12 }, (_, i) => ({
  id: i + 1, person: PEOPLE[i % 4], subject: SUBJECTS[i % 4], date: day(i), priority: ['normal', 'urgent', 'normal', 'high'][i % 4], status: i < 4 ? 'unread' : 'read',
}));
export const threads = () => PEOPLE.map((name, i) => ({ id: i + 1, name }));

const open = (r: Row) => `/messaging/message/${r.id}`;
const box = (sent: boolean): ReturnType<PageFactory> => ({
  title: sent ? ['الرسائل المرسلة', 'Sent messages'] : ['صندوق الوارد', 'Inbox'], crumbs: trail(sent ? here('المرسلة', 'Sent') : here('الوارد', 'Inbox')),
  actions: [add('رسالة جديدة', 'Compose', '/messaging/compose')],
  stats: sent ? undefined : [stat('الرسائل', 'Messages', 12, 'inbox'), stat('غير مقروءة', 'Unread', 4, 'mail', 'warn'), stat('طلبات موافقة', 'Approvals', 3, 'checkCircle', 'violet')],
  filters: [searchField(['بحث', 'Search'], ['الموضوع أو الاسم...', 'Subject or name...']), statusField(['الأولوية', 'Priority'], [['urgent', 'عاجلة', 'Urgent'], ['high', 'مهمة', 'High'], ['normal', 'عادية', 'Normal']], ['كل الأولويات', 'All'], 'priority')],
  sections: [{
    rows: messages(), selectable: true, empty: ['لا توجد رسائل', 'No messages'],
    bulk: [{ label: ['أرشفة', 'Archive'], apply: () => null }, { label: ['تمييز كمقروءة', 'Mark read'], apply: (r) => ({ ...r, status: 'read' }) }],
    columns: [col('person', sent ? 'إلى' : 'من', sent ? 'To' : 'From'), col('subject', 'الموضوع', 'Subject', undefined, open), col('priority', 'الأولوية', 'Priority', 'status'), col('date', 'التاريخ', 'Date', 'date'), col('status', 'الحالة', 'Status', 'status')],
    rowActions: [view(open), { label: ['رد', 'Reply'], icon: 'reverse', link: (r) => `/messaging/reply/${r.id}` }, { label: ['تمييز بنجمة', 'Star'], icon: 'star' }, del(['حذف الرسالة؟', 'Delete the message?'])],
  }],
});
export const inbox: PageFactory = () => box(false);
export const sent: PageFactory = () => box(true);

export const message: PageFactory = (id) => {
  const m = pick(messages(), id);
  return {
    title: m['subject'] as L, crumbs: trail(here('رسالة', 'Message')),
    actions: [{ label: ['رد', 'Reply'], icon: 'reverse', kind: 'primary', link: `/messaging/reply/${m.id}` }, { label: ['حذف', 'Delete'], icon: 'trash', kind: 'danger', confirm: ['حذف الرسالة؟', 'Delete?'], link: '/messaging' }, back('/messaging')],
    info: [
      { title: ['تفاصيل الرسالة', 'Message'], items: [{ label: ['من', 'From'], value: m['person'] as L }, { label: ['التاريخ', 'Date'], value: String(m['date']), type: 'num' }, { label: ['الأولوية', 'Priority'], value: String(m['priority']), type: 'status' }] },
      { title: ['نص الرسالة', 'Body'], items: [{ label: ['المحتوى', 'Content'], value: ['برجاء المراجعة والإفادة في أقرب وقت. مرفق التفاصيل للاطلاع.', 'Please review and reply soon. Details are attached.'] }] },
    ],
  };
};

export const compose: PageFactory = () => formPage({
  title: ['رسالة جديدة', 'Compose'], crumbs: trail(here('رسالة جديدة', 'Compose')), back: '/messaging', submit: ['إرسال', 'Send'],
  blocks: [
    [['الرسالة', 'Message'], [sel('to', 'المستلمون', 'Recipients', choose(PEOPLE), { required: true }), sel('priority', 'الأولوية', 'Priority', tri(['normal', 'عادية', 'Normal'], ['high', 'مهمة', 'High'], ['urgent', 'عاجلة', 'Urgent'])), req('subject', 'الموضوع', 'Subject'), req('body', 'نص الرسالة', 'Body', 'textarea'), fld('files', 'المرفقات', 'Attachments', 'file')]],
    [['طلب موافقة (لقسم الحسابات)', 'Approval request (accounts department)'], [check('needs', 'طلب موافقة (فقط لمستخدمي قسم الحسابات)', 'Request approval (accounts users only)', false), sel('approver', 'الموافق', 'Approver', choose(PEOPLE)), fld('deadline', 'الموعد النهائي', 'Deadline', 'date'), check('multi', 'موافقة متعددة المستويات', 'Multi-level approval', false), fld('levels', 'المستويات', 'Levels', 'number'), fld('comments', 'تعليقات', 'Comments', 'textarea')]],
  ],
});
export const reply: PageFactory = (id) => {
  const m = pick(messages(), id);
  return formPage({ title: ['رد على رسالة', 'Reply'], desc: m['subject'] as L, crumbs: trail(here('رد', 'Reply')), back: '/messaging', submit: ['إرسال الرد', 'Send reply'], blocks: [[['الرد', 'Reply'], [req('body', 'الرد', 'Reply', 'textarea'), fld('files', 'المرفقات', 'Attachments', 'file')]]] });
};

export const approvals: PageFactory = () => ({
  title: ['طلبات الموافقة', 'Approval requests'], crumbs: trail(here('الموافقات', 'Approvals')), actions: [add('طلب موافقة', 'Request approval', '/messaging/approvals/new')],
  filters: [searchField(), statusField(['الحالة', 'Status'], [['pending', 'قيد الانتظار', 'Pending'], ['approved', 'معتمد', 'Approved'], ['rejected', 'مرفوض', 'Rejected']])],
  sections: [{
    rows: messages().slice(0, 7).map((m, i) => ({ ...m, object: i % 2 ? `INV-2026-${560 - i}` : `JV-2026-${1040 - i}`, status: ['pending', 'pending', 'approved', 'pending', 'rejected', 'approved', 'approved'][i] })),
    columns: [col('person', 'مقدم الطلب', 'Requested by'), col('subject', 'الموضوع', 'Subject'), col('object', 'المستند', 'Document', 'num'), col('date', 'التاريخ', 'Date', 'date'), col('status', 'الحالة', 'Status', 'status')],
    rowActions: [{ label: ['موافقة', 'Approve'], icon: 'check', visible: (r) => r['status'] === 'pending', link: (r) => `/messaging/approvals/${r.id}/approve` }, { label: ['رفض', 'Reject'], icon: 'ban', visible: (r) => r['status'] === 'pending', link: (r) => `/messaging/approvals/${r.id}/reject` }, view(open)],
  }],
});

export const conversations: PageFactory = () => ({
  actions: [add('بدء محادثة', 'Start a conversation', '/messaging/conversations/new')],
  title: ['المحادثات', 'Conversations'], crumbs: trail(here('المحادثات', 'Conversations')), filters: [searchField()],
  sections: [{ rows: threads().map((t, i) => ({ id: t.id, person: t.name, last: SUBJECTS[i], count: 3 + i * 2, date: day(i) })),
    columns: [col('person', 'الطرف الآخر', 'With', undefined, (r) => `/messaging/conversations/${r.id}`), col('last', 'آخر رسالة', 'Last message'), col('count', 'عدد الرسائل', 'Messages', 'num'), col('date', 'التاريخ', 'Date', 'date')],
    rowActions: [view((r) => `/messaging/conversations/${r.id}`)] }],
});
