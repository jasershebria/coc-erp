import { Crumb } from '../../shared/components/ui';
import { L } from '../../core/i18n';
import { RowAction, Row } from '../accounting/models/page.models';

const HOME: Crumb = { label: ['الرئيسية', 'Home'], link: '/' };
const PAY: Crumb = { label: ['نظام المدفوعات', 'Payments'], link: '/payables' };
export const trail = (...c: Crumb[]): Crumb[] => [HOME, PAY, ...c];
export const C_INVOICES: Crumb = { label: ['الفواتير', 'Invoices'], link: '/payables/invoices' };
export const C_PAYMENTS: Crumb = { label: ['المدفوعات', 'Payments'], link: '/payables/payments' };
export const C_SUPPLIERS: Crumb = { label: ['الموردين', 'Suppliers'], link: '/payables/suppliers' };
export const C_BANKS: Crumb = { label: ['البنوك', 'Banks'], link: '/payables/banks' };
export const C_BOOKS: Crumb = { label: ['دفاتر الشيكات', 'Checkbooks'], link: '/payables/checkbooks' };
export const C_ADVANCES: Crumb = { label: ['السلف', 'Advances'], link: '/payables/advances' };

/** Remove-with-confirmation row action used by the master lists. */
export const remove = (message: L, label: L = ['حذف', 'Delete']): RowAction => ({ label, icon: 'trash', danger: true, confirm: message, apply: (): Row | null => null });
export const toggle: RowAction = { label: ['تفعيل / إيقاف', 'Enable / disable'], icon: 'ban', apply: (r) => ({ ...r, status: r['status'] === 'active' ? 'inactive' : 'active' }) };
