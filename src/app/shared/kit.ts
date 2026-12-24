/** Short builders shared by the module page configs. */
import { L } from '../core/i18n';
import { Crumb } from './components/ui';
import { DocFactory, DocForm } from './components/doc-form';
import { DashboardConfig, DashboardPage } from './components/dashboard-page';
import { DataPage } from '../features/accounting/pages/data-page';
import { HubConfig, HubPage } from '../features/accounting/components/hub-page';
import { PageConfig, PageFactory } from '../features/accounting/models/config';
import { Action, Column, Field, Option, Row, RowAction, Stat } from '../features/accounting/models/page.models';
import { all } from './mock-data/accounting';
import { back, here } from '../features/accounting/pages/common';

export const page = (path: string, factory: PageFactory) => ({ path, component: DataPage, data: { page: factory } });
export const doc = (path: string, factory: DocFactory) => ({ path, component: DocForm, data: { doc: factory } });
export const hub = (path: string, factory: () => HubConfig) => ({ path, component: HubPage, data: { hub: factory } });
export const dash = (path: string, factory: () => DashboardConfig) => ({ path, pathMatch: 'full' as const, component: DashboardPage, data: { dashboard: factory } });

export const col = (key: string, ar: string, en: string, type?: Column['type'], link?: Column['link']): Column => ({ key, label: [ar, en], type, link });
export const sum$ = (key: string, ar: string, en: string): Column => ({ key, label: [ar, en], type: 'money', total: true });
export const fld = (key: string, ar: string, en: string, type: Field['type'] = 'text', more: Partial<Field> = {}): Field => ({ key, label: [ar, en], type, ...more });
export const req = (key: string, ar: string, en: string, type: Field['type'] = 'text', more: Partial<Field> = {}): Field => fld(key, ar, en, type, { required: true, ...more });
export const sel = (key: string, ar: string, en: string, options: Option[], more: Partial<Field> = {}): Field => fld(key, ar, en, 'select', { options, value: options[0]?.value ?? '', ...more });
export const check = (key: string, ar: string, en: string, value = true): Field => fld(key, ar, en, 'checkbox', { value });
export const choose = (items: (L | string)[], blank: L = ['-- اختر --', '-- Choose --']): Option[] =>
  [all(blank[0], blank[1]), ...items.map((x) => ({ value: typeof x === 'string' ? x : x[1], label: x }))];
export const tri = (...items: [string, string, string][]): Option[] => items.map(([value, ar, en]) => ({ value, label: [ar, en] }));
export const stat = (ar: string, en: string, value: string | number, icon: Stat['icon'], tone?: Stat['tone']): Stat => ({ label: [ar, en], value, icon, tone });

/** Pre-fill form fields from a row whose keys match the field keys. */
export const fill = (fields: Field[], row?: Row): Field[] =>
  row
    ? fields.map((f) => {
        const v: unknown = row[f.key];
        if (v === undefined) return f;
        return { ...f, value: f.type === 'checkbox' ? Boolean(v) : Array.isArray(v) ? String(v[f.type === 'select' ? 1 : 0]) : String(v) };
      })
    : fields;

export const moduleTrail = (ar: string, en: string, link: string) => (...c: Crumb[]): Crumb[] =>
  [{ label: ['الرئيسية', 'Home'], link: '/' }, { label: [ar, en], link }, ...c];

export const view = (link: (r: Row) => string): RowAction => ({ label: ['عرض', 'View'], icon: 'eye', link });
export const edit = (link: (r: Row) => string): RowAction => ({ label: ['تعديل', 'Edit'], icon: 'edit', link });
export const del = (message: L = ['تأكيد الحذف؟', 'Delete this record?']): RowAction => ({ label: ['حذف', 'Delete'], icon: 'trash', danger: true, confirm: message, apply: () => null });
export const toggle: RowAction = { label: ['تفعيل / إيقاف', 'Enable / disable'], icon: 'ban', apply: (r) => ({ ...r, status: r['status'] === 'active' ? 'inactive' : 'active' }) };
export const setStatus = (ar: string, en: string, icon: RowAction['icon'], from: string, to: string): RowAction =>
  ({ label: [ar, en], icon, visible: (r) => r['status'] === from, confirm: [`${ar}؟`, `${en}?`], apply: (r) => ({ ...r, status: to }) });

export const add = (ar: string, en: string, link: string): Action => ({ label: [ar, en], icon: 'plus', kind: 'primary', link });
export const doIt = (ar: string, en: string, icon: Action['icon'], primary = true): Action => ({ label: [ar, en], icon, kind: primary ? 'primary' : undefined, confirm: [`${ar}؟`, `${en}?`] });

export interface FormSpec { title: L; crumbs: Crumb[]; back: string; blocks: [L, Field[]][]; submit?: L; desc?: L; }
export const formPage = (s: FormSpec): PageConfig => ({
  title: s.title, desc: s.desc, crumbs: s.crumbs, actions: [back(s.back)],
  form: { blocks: s.blocks.map(([title, fields]) => ({ title, fields })), submit: { label: s.submit ?? ['حفظ', 'Save'], link: s.back }, reset: true },
});
/** "Add" or "Edit" crumb and title from whether a row is given. */
export const mode = (row: Row | undefined, addAr: string, addEn: string, editAr: string, editEn: string) =>
  ({ title: (row ? [editAr, editEn] : [addAr, addEn]) as L, crumb: row ? here('تعديل', 'Edit') : here('إضافة', 'New') });
