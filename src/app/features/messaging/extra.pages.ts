import { PageFactory } from '../accounting/models/config';
import { choose, check, fld, formPage, moduleTrail, req, sel } from '../../shared/kit';
import { here } from '../accounting/pages/common';
import { L } from '../../core/i18n';

const trail = moduleTrail('الرسائل', 'Messages', '/messaging');
const PEOPLE: L[] = [['محمد حسن', 'Mohamed Hassan'], ['سارة علي', 'Sara Ali'], ['أحمد فؤاد', 'Ahmed Fouad'], ['منى سمير', 'Mona Samir']];
const APPROVALS = { label: ['الموافقات', 'Approvals'] as L, link: '/messaging/approvals' };

export const startConversation: PageFactory = () => formPage({
  title: ['بدء محادثة', 'Start a conversation'], crumbs: trail({ label: ['المحادثات', 'Conversations'], link: '/messaging/conversations' }, here('جديدة', 'New')), back: '/messaging/conversations', submit: ['إرسال', 'Send'],
  blocks: [[['المحادثة', 'Conversation'], [sel('with', 'بدء محادثة مع', 'With', choose(PEOPLE), { required: true }), req('message', 'رسالتك', 'Your message', 'textarea')]]],
});
export const approve: PageFactory = () => formPage({ title: ['الموافقة على طلب الموافقة', 'Approve request'], crumbs: trail(APPROVALS, here('موافقة', 'Approve')), back: '/messaging/approvals', submit: ['موافقة', 'Approve'], blocks: [[['القرار', 'Decision'], [fld('notes', 'ملاحظات (اختياري)', 'Notes (optional)', 'textarea')]]] });
export const reject: PageFactory = () => formPage({ title: ['رفض طلب الموافقة', 'Reject request'], crumbs: trail(APPROVALS, here('رفض', 'Reject')), back: '/messaging/approvals', submit: ['رفض الطلب', 'Reject'], blocks: [[['القرار', 'Decision'], [req('reason', 'سبب الرفض (مطلوب)', 'Reason (required)', 'textarea')]]] });
export const requestApproval: PageFactory = () => formPage({
  title: ['طلب موافقة', 'Request approval'], crumbs: trail(APPROVALS, here('طلب جديد', 'New request')), back: '/messaging/approvals', submit: ['إرسال الطلب', 'Send request'],
  blocks: [
    [['الطلب', 'Request'], [sel('approver', 'الموافق المطلوب', 'Approver', choose(PEOPLE), { required: true }), fld('notes', 'ملاحظات (اختياري)', 'Notes (optional)', 'textarea'), fld('due', 'الموعد النهائي (اختياري)', 'Deadline (optional)', 'date')]],
    [['موافقة متعددة المستويات', 'Multi-level approval'], [check('multi', 'موافقة متعددة المستويات', 'Multi-level', false), ...PEOPLE.map((name, i) => check(`level${i}`, `الموافقون: ${name[0]}`, `Approver: ${name[1]}`, false))]],
  ],
});
