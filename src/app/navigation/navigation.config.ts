import { L } from '../core/i18n';
import { IconName } from '../shared/components/icon';

export interface NavNode {
  label: L;
  icon?: IconName;
  path?: string;
  fragment?: string;
  /** Non-clickable sub-heading inside a submenu (exists in the original menu). */
  heading?: boolean;
  children?: NavNode[];
}

/** Mirrors the existing application's menu, in its original order and hierarchy. */
export const NAVIGATION: NavNode[] = [
  { label: ["الرئيسية", "Home"], icon: "home", path: "/" },
  { label: ["قائمة المحاسبية", "Accounting"], icon: "calculator", children: [
    { label: ["القيود المحاسبية", "Journal entries"], icon: "journal", children: [
      { label: ["إدخال قيد جديد", "New journal entry"], icon: "plusCircle", path: "/accounting/journal/new" },
      { label: ["قيود اليومية", "Journal"], icon: "list", path: "/accounting/journal" },
      { label: ["قيود غير مرحلة", "Unposted entries"], icon: "clock", path: "/accounting/journal/unposted" },
      { label: ["القيود التلقائية", "Automatic entries"], icon: "journal", path: "/accounting/journal/auto" },
      { label: ["القيود الفاشلة", "Failed entries"], icon: "alert", path: "/accounting/journal/failed" },
      { label: ["سجلات إلغاء الترحيل", "Unposting log"], icon: "clipboard", path: "/accounting/journal/unpost-logs" },
    ] },
    { label: ["إدارة الحسابات", "Account management"], icon: "bank", children: [
      { label: ["شجرة الحسابات", "Chart of accounts"], icon: "tree", path: "/accounting/accounts/tree" },
      { label: ["إضافة حساب جديد", "New account"], icon: "plusCircle", path: "/accounting/accounts/new" },
      { label: ["حساب مستوى 3", "Level-3 account"], icon: "plusSquare", path: "/accounting/accounts/new-level3" },
      { label: ["قائمة الحسابات", "Accounts list"], icon: "list", path: "/accounting/accounts" },
    ] },
    { label: ["التقارير المحاسبية", "Accounting reports"], icon: "chart", children: [
      { label: ["لوحة التحكم", "Dashboard"], icon: "gauge", path: "/accounting/reports" },
      { label: ["ميزان المراجعة المفصل", "Detailed trial balance"], icon: "calculator", path: "/accounting/reports/trial-balance" },
      { label: ["ميزان المراجعة البسيط", "Simple trial balance"], icon: "table", path: "/accounting/reports/trial-balance-simple" },
      { label: ["تقرير الاعتمادات", "Appropriations report"], icon: "trend", path: "/accounting/reports/credits" },
      { label: ["تقرير مستوى أول", "Level-1 summary"], icon: "bars", path: "/accounting/reports/summary-level1" },
      { label: ["تقرير تفصيلي هرمي", "Hierarchical report"], icon: "tree", path: "/accounting/reports/hierarchical" },
      { label: ["كشف حساب مفصل", "Account statement"], icon: "file", path: "/accounting/reports/account-statement" },
      { label: ["الأرباح والخسائر", "Profit and loss"], icon: "trend", path: "/accounting/reports/profit-loss" },
      { label: ["التدفقات النقدية", "Cash flow"], icon: "cash", path: "/accounting/reports/cash-flow" },
      { label: ["مقارنة الفترات", "Period comparison"], icon: "bars", path: "/accounting/reports/period-comparison" },
      { label: ["الميزانية العمومية", "Balance sheet"], icon: "clipboard", path: "/accounting/reports/balance-sheet" },
      { label: ["الإيرادات والمصروفات حسب الفرع", "Revenue and expenses by branch"], icon: "building", path: "/accounting/reports/branch-profit-loss" },
      { label: ["استقطاعات الموردين", "Supplier deductions"], icon: "file", path: "/accounting/reports/supplier-deductions" },
    ] },
    { label: ["الحركة المالية الشهرية", "Monthly financial activity"], icon: "calendar", path: "/accounting/monthly" },
    { label: ["الفترات المحاسبية", "Accounting periods"], icon: "calendar", children: [
      { label: ["لوحة تحكم الفترات", "Periods dashboard"], icon: "gauge", path: "/accounting/periods" },
      { label: ["قائمة الفترات المحاسبية", "Periods list"], icon: "list", path: "/accounting/periods/list" },
      { label: ["إضافة فترة محاسبية جديدة", "New period"], icon: "plusCircle", path: "/accounting/periods/new" },
      { label: ["تقارير الفترات", "Period reports"], icon: "chart", path: "/accounting/periods/reports" },
      { label: ["إقفال السنوات المالية", "Fiscal year closing"], icon: "lock", path: "/accounting/fiscal-years" },
    ] },
    { label: ["الموازنات التقديرية", "Budgets"], icon: "cash", children: [
      { label: ["إنشاء موازنة جديدة", "New budget"], icon: "plusCircle", path: "/accounting/budgets/new" },
      { label: ["قائمة الموازنات", "Budget list"], icon: "list", path: "/accounting/budgets" },
      { label: ["مقارن فعلي-موازنة", "Actual vs budget"], icon: "trend", path: "/accounting/budgets/comparison" },
    ] },
  ] },
  { label: ["نظام المدفوعات", "Payments"], icon: "card", children: [
    { label: ["لوحة التحكم", "Dashboard"], icon: "gauge", path: "/payables" },
    { label: ["إدارة الفواتير", "Invoices"], icon: "receipt", children: [
      { label: ["فاتورة جديدة", "New invoice"], icon: "plusCircle", path: "/payables/invoices/category-select" },
      { label: ["قائمة الفواتير", "Invoice list"], icon: "list", path: "/payables/invoices" },
      { label: ["بورتال الضرائب (ETA)", "Tax portal (ETA)"], icon: "cloud", path: "/payables/eta/sync" },
    ] },
    { label: ["إدارة المدفوعات", "Payment management"], icon: "card", children: [
      { label: ["قائمة المدفوعات", "Payments list"], icon: "list", path: "/payables/payments" },
      { label: ["إدارة المدفوعات البنكية", "Bank payments"], icon: "bank", path: "/payables/payment-bank-management" },
      { label: ["البنوك", "Banks"], icon: "bank", path: "/payables/banks" },
      { label: ["دفاتر الشيكات", "Checkbooks"], icon: "journal", path: "/payables/checkbooks" },
    ] },
    { label: ["إدارة الموردين", "Suppliers"], icon: "users", children: [
      { label: ["قائمة الموردين", "Supplier list"], icon: "list", path: "/payables/suppliers" },
      { label: ["إدارة الضرائب", "Taxes"], icon: "percent", path: "/payables/taxes" },
    ] },
    { label: ["إدارة فئات الفواتير", "Invoice categories"], icon: "layers", children: [
      { label: ["قائمة فئات الفواتير", "Category list"], icon: "list", path: "/payables/invoice-categories" },
    ] },
    { label: ["السلف والدفعات المقدمة", "Advances and prepayments"], icon: "coins", children: [
      { label: ["شاشة قائمة السلف", "Advances list"], icon: "list", path: "/payables/advances" },
      { label: ["إدارة مصروفات السلف", "Advance expenses"], icon: "receipt", path: "/payables/advance-expenses" },
      { label: ["تسجيل فاتورة استعاضة", "Record replenishment invoice"], icon: "swap", path: "/payables/offset-invoices/create" },
      { label: ["قائمة فواتير الاستعاضة", "Replenishment invoices"], icon: "listCheck", path: "/payables/offset-invoices" },
      { label: ["تقارير السلف", "Advance reports"], icon: "chart", children: [
        { label: ["تقرير حالة السلف", "Advance status"], icon: "clipboard", path: "/payables/reports/advance-status" },
        { label: ["تقرير أرصدة السلف", "Advance balances"], icon: "wallet", path: "/payables/reports/advance-balance" },
        { label: ["تقرير حركة السلف", "Advance movement"], icon: "swap", path: "/payables/reports/advance-movement" },
        { label: ["تقرير فواتير الاستعاضة", "Replenishment invoice report"], icon: "file", path: "/payables/reports/offset-invoice" },
      ] },
    ] },
  ] },
  { label: ["نظام الإيرادات", "Revenues"], icon: "coins", children: [
    { label: ["لوحة التحكم", "Dashboard"], icon: "gauge", path: "/revenues/dashboard" },
    { label: ["إدارة قيود الإيرادات", "Revenue entries"], icon: "journal", children: [
      { label: ["قيد إيرادات جديد", "New revenue entry"], icon: "plusCircle", path: "/revenues/entries/add" },
      { label: ["قائمة قيود الإيرادات", "Revenue entry list"], icon: "list", path: "/revenues/entries" },
    ] },
    { label: ["تقارير الإيرادات", "Revenue reports"], icon: "chart", children: [
      { label: ["لوحة تحكم التقارير", "Reports dashboard"], icon: "gauge", path: "/revenues/reports" },
      { label: ["تقرير ملخص الإيرادات", "Revenue summary"], icon: "pie", path: "/revenues/reports/summary" },
      { label: ["تقرير تفصيلي للإيرادات", "Detailed revenue report"], icon: "list", path: "/revenues/reports/detailed" },
      { label: ["الإيرادات حسب الفرع", "Revenue by branch"], icon: "building", path: "/revenues/reports/by-branch" },
      { label: ["الإيرادات حسب الحساب", "Revenue by account"], icon: "tree", path: "/revenues/reports/by-account" },
    ] },
    { label: ["مزامنة Oracle", "Oracle sync"], icon: "database", children: [
      { label: ["مزامنة الحافظات", "Portfolio sync"], icon: "refresh", path: "/revenues/oracle-sync" },
      { label: ["ربط الحسابات", "Account mapping"], icon: "link", path: "/revenues/account-mapping" },
    ] },
  ] },
  { label: ["الرسائل", "Messages"], icon: "mail", children: [
    { label: ["صندوق الوارد", "Inbox"], icon: "inbox", path: "/messaging" },
    { label: ["الرسائل المرسلة", "Sent"], icon: "send", path: "/messaging/sent" },
    { label: ["رسالة جديدة", "Compose"], icon: "edit", path: "/messaging/compose" },
    { label: ["طلبات الموافقة", "Approval requests"], icon: "checkCircle", path: "/messaging/approvals" },
    { label: ["المحادثات", "Conversations"], icon: "chat", path: "/messaging/conversations" },
  ] },
  { label: ["الودائع", "Deposits"], icon: "bank", children: [
    { label: ["لوحة التحكم", "Dashboard"], icon: "gauge", path: "/deposits" },
    { label: ["إدارة البنوك", "Banks"], icon: "building", children: [
      { label: ["قائمة البنوك", "Bank list"], icon: "list", path: "/deposits/banks" },
      { label: ["إضافة بنك جديد", "New bank"], icon: "plusCircle", path: "/deposits/banks/add" },
    ] },
    { label: ["الودائع والشهادات", "Deposits and certificates"], icon: "file", children: [
      { label: ["قائمة الودائع والشهادات", "Certificate list"], icon: "list", path: "/deposits/certificates" },
      { label: ["إضافة وديعة/شهادة", "New deposit/certificate"], icon: "plusCircle", path: "/deposits/certificates/add" },
    ] },
    { label: ["المعاملات البنكية", "Bank transactions"], icon: "swap", children: [
      { label: ["قائمة المعاملات", "Transaction list"], icon: "list", path: "/deposits/transactions" },
      { label: ["إضافة معاملة بنكية", "New bank transaction"], icon: "plusCircle", path: "/deposits/transactions/add" },
      { label: ["أنواع المعاملات البنكية", "Transaction types"], icon: "listCheck", path: "/deposits/transaction-types" },
      { label: ["إضافة نوع معاملة", "New transaction type"], icon: "plusCircle", path: "/deposits/transaction-types/add" },
    ] },
    { label: ["التقارير", "Reports"], icon: "chart", children: [
      { label: ["لوحة تحكم التقارير", "Reports dashboard"], icon: "gauge", path: "/deposits/reports" },
      { label: ["تقرير الاستحقاقات", "Maturity report"], icon: "calendar", path: "/deposits/reports/maturity" },
      { label: ["تقرير الفوائد", "Interest report"], icon: "percent", path: "/deposits/reports/interest" },
      { label: ["ملخص البنوك", "Bank summary"], icon: "bars", path: "/deposits/reports/bank-summary" },
    ] },
  ] },
  { label: ["المخازن", "Inventory"], icon: "box", children: [
    { label: ["لوحة تحكم المخازن", "Inventory dashboard"], icon: "gauge", path: "/inventory" },
    { label: ["إدارة المنتجات", "Products"], icon: "box", children: [
      { label: ["قائمة المنتجات", "Product list"], icon: "list", path: "/inventory/products" },
      { label: ["إضافة منتج", "New product"], icon: "plusSquare", path: "/inventory/products/add" },
      { label: ["تصنيفات المنتجات", "Product categories"], icon: "tags", path: "/inventory/categories" },
      { label: ["إضافة تصنيف", "New category"], icon: "tags", path: "/inventory/categories/add" },
    ] },
    { label: ["إدارة المخازن", "Warehouses"], icon: "building", children: [
      { label: ["قائمة المخازن", "Warehouse list"], icon: "list", path: "/inventory/warehouses" },
      { label: ["إضافة مخزن", "New warehouse"], icon: "plusSquare", path: "/inventory/warehouses/add" },
    ] },
    { label: ["حركات المخزون", "Stock moves"], icon: "swap", children: [
      { label: ["قائمة الحركات", "Move list"], icon: "list", path: "/inventory/stock-moves" },
      { label: ["حركة جديدة", "New move"], icon: "plusSquare", path: "/inventory/stock-moves/add" },
      { label: ["أرصدة المخزون", "Stock levels"], icon: "bars", path: "/inventory/stock-levels" },
    ] },
    { label: ["تقارير المخازن", "Inventory reports"], icon: "chart", children: [
      { label: ["لوحة التقارير", "Reports dashboard"], icon: "gauge", path: "/inventory/reports" },
      { label: ["تقييم المخزون", "Stock valuation"], icon: "cash", path: "/inventory/reports/stock-valuation" },
      { label: ["حركة المخزون", "Stock movement"], icon: "trend", path: "/inventory/reports/stock-movement" },
      { label: ["نقص المخزون", "Low stock"], icon: "alert", path: "/inventory/reports/low-stock" },
      { label: ["انتهاء الصلاحية", "Expiry"], icon: "calendar", path: "/inventory/reports/expiry" },
    ] },
  ] },
  { label: ["الأصول الثابتة", "Fixed assets"], icon: "building", children: [
    { label: ["لوحة تحكم الأصول", "Assets dashboard"], icon: "gauge", path: "/assets" },
    { label: ["إدارة الأصول", "Asset management"], icon: "building", children: [
      { label: ["قائمة الأصول", "Asset list"], icon: "list", path: "/assets/assets" },
      { label: ["إضافة أصل جديد", "New asset"], icon: "plusCircle", path: "/assets/simple" },
      { label: ["الأصول المعلقة", "Pending assets"], icon: "clock", path: "/assets/pending" },
    ] },
    { label: ["فئات الأصول", "Asset categories"], icon: "layers", children: [
      { label: ["قائمة الفئات", "Category list"], icon: "list", path: "/assets/categories" },
      { label: ["إضافة فئة جديدة", "New category"], icon: "plusCircle", path: "/assets/categories/add" },
    ] },
    { label: ["مجموعات الأصول", "Asset groups"], icon: "boxes", children: [
      { label: ["قائمة المجموعات", "Group list"], icon: "list", path: "/assets/groups" },
      { label: ["إضافة مجموعة جديدة", "New group"], icon: "plusCircle", path: "/assets/groups/add" },
    ] },
    { label: ["إدارة الإهلاك", "Depreciation"], icon: "down", children: [
      { label: ["لوحة تحكم الإهلاك", "Depreciation dashboard"], icon: "gauge", path: "/assets/depreciation" },
      { label: ["طرق الإهلاك", "Depreciation methods"], icon: "settings", path: "/assets/depreciation/methods" },
      { label: ["حساب الإهلاك الشهري", "Monthly calculation"], icon: "calculator", path: "/assets/depreciation/calculate" },
      { label: ["جدولة الإهلاك اليدوية", "Manual schedule"], icon: "settings", path: "/assets/manual-depreciation/schedule" },
    ] },
    { label: ["تحويل الأصول", "Asset transfers"], icon: "swap", children: [
      { label: ["قائمة التحويلات", "Transfer list"], icon: "list", path: "/assets/transfers" },
      { label: ["إضافة تحويل جديد", "New transfer"], icon: "plusCircle", path: "/assets/transfers/add" },
    ] },
    { label: ["استبعاد الأصول", "Asset retirement"], icon: "trash", children: [
      { label: ["قائمة الاستبعاد", "Retirement list"], icon: "list", path: "/assets/retirements" },
      { label: ["إضافة استبعاد جديد", "New retirement"], icon: "plusCircle", path: "/assets/retirements/add" },
    ] },
    { label: ["الأصول الموجودة مسبقاً", "Pre-existing assets"], icon: "clock", children: [
      { label: ["لوحة التحكم", "Dashboard"], icon: "gauge", path: "/assets/manual-depreciation/dashboard" },
      { label: ["قائمة الأصول", "Asset list"], icon: "list", path: "/assets/manual-depreciation" },
      { label: ["دليل الاستخدام", "User guide"], icon: "book", path: "/assets/manual-depreciation/guide" },
    ] },
    { label: ["تقارير الأصول", "Asset reports"], icon: "chart", children: [
      { label: ["لوحة تحكم التقارير", "Reports dashboard"], icon: "gauge", path: "/assets/reports" },
      { label: ["تقرير الأصول", "Asset report"], icon: "file", path: "/assets/reports/assets" },
      { label: ["تقرير الإهلاك", "Depreciation report"], icon: "down", path: "/assets/reports/depreciation" },
    ] },
  ] },
  { label: ["الإعدادات", "Settings"], icon: "settings", children: [
    { label: ["إدارة الشركات والفروع", "Companies and branches"], icon: "building", children: [
      { label: ["إدارة الشركات", "Companies"], icon: "building", path: "/settings/companies" },
      { label: ["إدارة الفروع", "Branches"], icon: "tree", path: "/settings/branches" },
      { label: ["إضافة فرع جديد", "New branch"], icon: "plusCircle", path: "/settings/branches", fragment: "add-branch" },
    ] },
    { label: ["إدارة المستخدمين والصلاحيات", "Users and permissions"], icon: "shield", children: [
      { label: ["إدارة المستخدمين", "Users"], icon: "users", path: "/settings/users" },
      { label: ["إدارة الأدوار والصلاحيات", "Roles and permissions"], icon: "user", path: "/settings/roles" },
      { label: ["لوحة الإدارة المتقدمة", "Advanced admin panel"], icon: "settings", path: "/settings/admin" },
    ] },
    { label: ["إدارة فئات الفواتير", "Invoice categories"], icon: "layers", children: [
      { label: ["قائمة فئات الفواتير", "Category list"], icon: "list", path: "/payables/invoice-categories" },
    ] },
    { label: ["إعدادات المدفوعات", "Payment settings"], icon: "card", children: [
      { label: ["إدارة الضرائب", "Taxes"], icon: "percent", path: "/payables/taxes" },
      { label: ["إدارة المدفوعات البنكية", "Bank payments"], icon: "bank", path: "/payables/payment-bank-management" },
      { label: ["إعدادات حسابات الإقفال", "Closing account settings"], icon: "calculator", path: "/settings/closing-accounts" },
      { label: ["إدارة مصروفات السلف", "Advance expense management"], icon: "receipt", path: "/payables/advance-expense-management" },
      { label: ["إدارة الموردين", "Suppliers"], icon: "users", path: "/payables/suppliers" },
      { label: ["إعدادات السلف", "Advance settings"], icon: "coins", path: "/payables/advance-settings" },
      { label: ["إعدادات القيود التلقائية", "Automatic entry settings"], heading: true },
      { label: ["الإعدادات العامة", "General settings"], icon: "settings", path: "/settings/auto-journal" },
      { label: ["حسابات الدفع", "Payment accounts"], icon: "card", path: "/payables/settings/payment-accounts" },
      { label: ["القيود الفاشلة", "Failed entries"], icon: "alert", path: "/accounting/journal/failed" },
      { label: ["إعدادات النظام", "System settings"], heading: true },
      { label: ["الإعدادات العامة للنظام", "General system settings"], icon: "sliders", path: "/settings/system" },
      { label: ["دليل الاستخدام الشامل", "Complete user guide"], icon: "book", path: "/settings/user-guide" },
      { label: ["مركز التوثيق الإداري", "Admin documentation"], icon: "book", path: "/settings/admin-docs" },
    ] },
    { label: ["الإقفال", "Closing"], icon: "file", children: [
      { label: ["إدارة الإقفال والسنوات", "Closing and years"], heading: true },
      { label: ["إدارة السنوات المالية", "Fiscal year management"], icon: "calendar", path: "/settings/fiscal-year-management" },
      { label: ["إقفال نهاية السنة", "Year-end closing"], icon: "calendar", path: "/settings/year-end-closing" },
      { label: ["التقارير التاريخية", "Historical reports"], icon: "archive", path: "/settings/historical-reports" },
      { label: ["إجراءات الفترات", "Period actions"], icon: "settings", path: "/accounting/periods/actions" },
    ] },
    { label: ["لوحة الإدارة", "Admin panel"], icon: "settings", path: "/settings/admin" },
    { label: ["مركز التوثيق الإداري", "Admin documentation"], icon: "book", path: "/settings/admin-docs" },
    { label: ["سجل العمليات الكامل", "Full audit log"], icon: "clipboard", path: "/settings/audit-logs/database" },
    { label: ["إعدادات التوقيعات", "Signature settings"], icon: "pen", path: "/settings/signatures" },
    { label: ["إعدادات بورتال الضرائب ETA", "ETA tax portal settings"], heading: true },
    { label: ["إعدادات بورتال ETA", "ETA portal settings"], icon: "cloud", path: "/payables/eta/settings" },
    { label: ["الإعدادات", "Settings"], icon: "settings", children: [
      { label: ["إعدادات المدفوعات", "Payment settings"], icon: "card", children: [
        { label: ["إدارة الضرائب", "Taxes"], icon: "percent", path: "/payables/taxes" },
        { label: ["إدارة المدفوعات البنكية", "Bank payments"], icon: "bank", path: "/payables/payment-bank-management" },
        { label: ["إعدادات حسابات الإقفال", "Closing account settings"], icon: "calculator", path: "/settings/closing-accounts" },
        { label: ["إدارة مصروفات السلف", "Advance expense management"], icon: "receipt", path: "/payables/advance-expense-management" },
        { label: ["إدارة الموردين", "Suppliers"], icon: "users", path: "/payables/suppliers" },
        { label: ["إعدادات السلف", "Advance settings"], icon: "coins", path: "/payables/advance-settings" },
      ] },
      { label: ["إعدادات القيود التلقائية", "Automatic entry settings"], icon: "settings", children: [
        { label: ["الإعدادات العامة", "General settings"], icon: "settings", path: "/settings/auto-journal" },
        { label: ["حسابات الدفع", "Payment accounts"], icon: "card", path: "/payables/settings/payment-accounts" },
        { label: ["القيود الفاشلة", "Failed entries"], icon: "alert", path: "/accounting/journal/failed" },
      ] },
      { label: ["إعدادات النظام", "System settings"], icon: "sliders", children: [
        { label: ["إدارة المستخدمين", "Users"], icon: "user", path: "/settings/users" },
        { label: ["إدارة الأدوار والصلاحيات", "Roles and permissions"], icon: "shield", path: "/settings/roles" },
        { label: ["فحص الصلاحيات", "Permission check"], icon: "shield", path: "/settings/check-permissions" },
        { label: ["سجل التدقيق", "Audit log"], icon: "file", path: "/settings/audit-logs" },
      ] },
      { label: ["الإقفال", "Closing"], icon: "file", children: [
        { label: ["إدارة السنوات المالية", "Fiscal year management"], icon: "calendar", path: "/settings/fiscal-year-management" },
        { label: ["إقفال نهاية السنة", "Year-end closing"], icon: "calendar", path: "/settings/year-end-closing" },
        { label: ["التقارير التاريخية", "Historical reports"], icon: "archive", path: "/settings/historical-reports" },
        { label: ["إجراءات الفترات", "Period actions"], icon: "settings", path: "/accounting/periods/actions" },
      ] },
      { label: ["الإعدادات العامة للنظام", "General system settings"], icon: "sliders", path: "/settings/system" },
      { label: ["لوحة الإدارة", "Admin panel"], icon: "settings", path: "/settings/admin" },
      { label: ["فحص الصلاحيات", "Permission check"], icon: "shield", path: "/settings/check-permissions" },
      { label: ["مركز التوثيق الإداري", "Admin documentation"], icon: "book", path: "/settings/admin-docs" },
      { label: ["دليل الاستخدام الشامل", "Complete user guide"], icon: "book", path: "/settings/user-guide" },
    ] },
  ] },
  { label: ["الموارد البشرية", "Human resources"], icon: "users", children: [
    { label: ["الموظفون", "Employees"], icon: "user", path: "/hr/employees" },
    { label: ["إضافة موظف", "New employee"], icon: "plusCircle", path: "/hr/employees/add" },
    { label: ["الأقسام", "Departments"], icon: "building", path: "/hr/departments" },
    { label: ["الهيكل الهرمي", "Organization chart"], icon: "tree", path: "/hr/organization" },
    { label: ["مكونات الراتب", "Salary components"], icon: "layers", path: "/hr/salary-components" },
    { label: ["فترات الرواتب", "Payroll periods"], icon: "calendar", path: "/hr/payroll-periods" },
  ] },
  { label: ["التحليلات المتقدمة", "Analytics"], icon: "chart", children: [
    { label: ["لوحة التحليلات", "Analytics dashboard"], icon: "gauge", path: "/analytics" },
    { label: ["تحليل الربحية", "Profitability analysis"], icon: "trend", path: "/analytics/profitability" },
  ] },
];
