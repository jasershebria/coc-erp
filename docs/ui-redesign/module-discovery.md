# اكتشاف الموديول الأول — قائمة المحاسبية

المصدر: التطبيق الشغال على `http://localhost:8000` (تصفح فعلي بطلبات قراءة فقط) مع قوالب Django في `accounts/templates/accounts/`.

## ملاحظات على التطبيق الحالي
- الواجهة عربية RTL بقائمة علوية أفقية وشريط علوي أزرق (اختيار الشركة، شاشة التوقيعات، الإشعارات، المستخدم). التصميم الجديد يحولها إلى قائمة جانبية.
- ترتيب الموديولات: الرئيسية، قائمة المحاسبية (أول موديول أعمال)، نظام المدفوعات، نظام الإيرادات، الرسائل، الودائع، المخازن، الأصول الثابتة، الإعدادات.
- قاعدة البيانات شبه فارغة، لذلك أعمدة وحقول بعض الصفحات (التفاصيل والتعديل والجداول الفارغة) أُخذت من القوالب وليس من صفحة معروضة ببيانات.
- `/ميزان-مراجعة/` يحوّل إلى `/تقارير/`، فصفحة ميزان المراجعة المفصل أُعيد بناؤها من القالب `trial_balance.html`.
- قائمة الإعدادات بها قائمة فرعية مكررة باسم «الإعدادات»، وتم الإبقاء عليها كما هي.

## صفحات الموديول ومقابلها في Angular
| الرابط الأصلي | مسار Angular | النوع |
|---|---|---|
| `/قيود-يومية/جديد/` | `/accounting/journal/new` | نموذج بسطور |
| `/قيود-يومية/` | `/accounting/journal` | قائمة |
| `/قيود-غير-مرحلة/` | `/accounting/journal/unposted` | قائمة بإجراءات جماعية |
| `/auto-journal-entries/` | `/accounting/journal/auto` | قائمة |
| `/auto-journal-help/` | `/accounting/journal/auto/help` | مساعدة |
| `/payables/retry-failed-journals/` | `/accounting/journal/failed` | قائمة |
| `/سجلات-إلغاء-الترحيل/` | `/accounting/journal/unpost-logs` | قائمة |
| `(تفاصيل / تعديل / عكس / إلغاء القيد)` | `/accounting/journal/:id, /edit, /reverse, /cancel` | تفاصيل ونماذج |
| `/شجرة-الحسابات/?view=tree` | `/accounting/accounts/tree` | شجرة |
| `/شجرة-الحسابات/?view=list` | `/accounting/accounts` | قائمة |
| `/حسابات/جديد/` | `/accounting/accounts/new` | نموذج |
| `/حسابات/مستوى-3/جديد/` | `/accounting/accounts/new-level3` | نموذج |
| `/حسابات/رفع-شجرة/` | `/accounting/accounts/upload` | رفع ملف |
| `(تعديل / حذف / كشف / قيود الحساب)` | `/accounting/accounts/:id/edit, /delete, /statement, /entries` | نماذج وتقارير |
| `/تقارير/` | `/accounting/reports` | لوحة تقارير |
| `/لوحة-المعلومات-التنفيذية/` | `/accounting/reports/executive` | لوحة |
| `/تقارير/الاتجاه-الشهري/` | `/accounting/reports/monthly-trends` | تقرير برسم بياني |
| `/تقارير/العمليات-الشامل/` | `/accounting/reports/activity` | تقرير |
| `/ميزان-مراجعة/` | `/accounting/reports/trial-balance` | تقرير |
| `/ميزان-مراجعة-بسيط/` | `/accounting/reports/trial-balance-simple` | تقرير |
| `/تقرير-الاعتمادات/ + تفاصيل الحساب` | `/accounting/reports/credits, reports/credits/:id` | تقرير |
| `/تقرير-مجمع-مستوى1/` | `/accounting/reports/summary-level1` | تقرير |
| `/تقرير-تفصيلي-هرمي/` | `/accounting/reports/hierarchical` | تقرير |
| `/كشف-حساب/` | `/accounting/reports/account-statement` | اختيار حساب |
| `/تقارير/الأرباح-والخسائر/` | `/accounting/reports/profit-loss` | تقرير |
| `/تقارير/التدفقات-النقدية/` | `/accounting/reports/cash-flow` | تقرير |
| `/تقارير/مقارنة-الفترات/` | `/accounting/reports/period-comparison` | تقرير |
| `/تقارير/الميزانية-العمومية/` | `/accounting/reports/balance-sheet` | تقرير |
| `/تقارير/الإيرادات-والمصروفات-حسب-الفرع/ + التفصيلي` | `/accounting/reports/branch-profit-loss, reports/branch/:id` | تقرير |
| `/payables/reports/supplier-deductions/` | `/accounting/reports/supplier-deductions` | تقرير |
| `/الحركة-المالية/` | `/accounting/monthly` | تبويبات شهرية |
| `/periods/` | `/accounting/periods` | لوحة |
| `/periods/list/` | `/accounting/periods/list` | قائمة |
| `/periods/add/ + تفاصيل وتعديل` | `/accounting/periods/new, periods/:id, /edit` | نماذج وتفاصيل |
| `/periods/reports/` | `/accounting/periods/reports` | بطاقات تقارير |
| `/periods/actions/` | `/accounting/periods/actions` | إجراءات |
| `/fiscal-years/ (+ add, تفاصيل, تعديل, معاينة, إقفال)` | `/accounting/fiscal-years, /new, /:id, /edit, /closing-preview, /closing` | قائمة ونماذج |
| `/موازنة-تقديرية/` | `/accounting/budgets` | قائمة |
| `/موازنة-تقديرية/جديد/` | `/accounting/budgets/new` | نموذج بسطور |
| `(تفاصيل / تعديل / حذف الموازنة)` | `/accounting/budgets/:id, /edit, /delete` | تفاصيل ونماذج |
| `/مقارنة-الفعلي-بالموازنة/` | `/accounting/budgets/comparison` | تقرير |

## تفاصيل كل صفحة
الأعمدة والفلاتر والحقول والأزرار والحالات لكل صفحة معرّفة في ملفات الصفحات، وهي المرجع الدقيق:
`src/app/features/accounting/pages/*.pages.ts` و `components/*` داخل مشروع Angular.

## القائمة الجانبية الكاملة (كل الموديولات)
- الرئيسية / Home → `/`
- قائمة المحاسبية / Accounting
  - القيود المحاسبية / Journal entries
    - إدخال قيد جديد / New journal entry → `/accounting/journal/new`
    - قيود اليومية / Journal → `/accounting/journal`
    - قيود غير مرحلة / Unposted entries → `/accounting/journal/unposted`
    - القيود التلقائية / Automatic entries → `/accounting/journal/auto`
    - القيود الفاشلة / Failed entries → `/accounting/journal/failed`
    - سجلات إلغاء الترحيل / Unposting log → `/accounting/journal/unpost-logs`
  - إدارة الحسابات / Account management
    - شجرة الحسابات / Chart of accounts → `/accounting/accounts/tree`
    - إضافة حساب جديد / New account → `/accounting/accounts/new`
    - حساب مستوى 3 / Level-3 account → `/accounting/accounts/new-level3`
    - قائمة الحسابات / Accounts list → `/accounting/accounts`
  - التقارير المحاسبية / Accounting reports
    - لوحة التحكم / Dashboard → `/accounting/reports`
    - ميزان المراجعة المفصل / Detailed trial balance → `/accounting/reports/trial-balance`
    - ميزان المراجعة البسيط / Simple trial balance → `/accounting/reports/trial-balance-simple`
    - تقرير الاعتمادات / Appropriations report → `/accounting/reports/credits`
    - تقرير مستوى أول / Level-1 summary → `/accounting/reports/summary-level1`
    - تقرير تفصيلي هرمي / Hierarchical report → `/accounting/reports/hierarchical`
    - كشف حساب مفصل / Account statement → `/accounting/reports/account-statement`
    - الأرباح والخسائر / Profit and loss → `/accounting/reports/profit-loss`
    - التدفقات النقدية / Cash flow → `/accounting/reports/cash-flow`
    - مقارنة الفترات / Period comparison → `/accounting/reports/period-comparison`
    - الميزانية العمومية / Balance sheet → `/accounting/reports/balance-sheet`
    - الإيرادات والمصروفات حسب الفرع / Revenue and expenses by branch → `/accounting/reports/branch-profit-loss`
    - استقطاعات الموردين / Supplier deductions → `/accounting/reports/supplier-deductions`
  - الحركة المالية الشهرية / Monthly financial activity → `/accounting/monthly`
  - الفترات المحاسبية / Accounting periods
    - لوحة تحكم الفترات / Periods dashboard → `/accounting/periods`
    - قائمة الفترات المحاسبية / Periods list → `/accounting/periods/list`
    - إضافة فترة محاسبية جديدة / New period → `/accounting/periods/new`
    - تقارير الفترات / Period reports → `/accounting/periods/reports`
    - إقفال السنوات المالية / Fiscal year closing → `/accounting/fiscal-years`
  - الموازنات التقديرية / Budgets
    - إنشاء موازنة جديدة / New budget → `/accounting/budgets/new`
    - قائمة الموازنات / Budget list → `/accounting/budgets`
    - مقارن فعلي-موازنة / Actual vs budget → `/accounting/budgets/comparison`
- نظام المدفوعات / Payments
  - لوحة التحكم / Dashboard → `/payables`
  - إدارة الفواتير / Invoices
    - فاتورة جديدة / New invoice → `/payables/invoices/category-select`
    - قائمة الفواتير / Invoice list → `/payables/invoices`
    - بورتال الضرائب (ETA) / Tax portal (ETA) → `/payables/eta/sync`
  - إدارة المدفوعات / Payment management
    - قائمة المدفوعات / Payments list → `/payables/payments`
    - إدارة المدفوعات البنكية / Bank payments → `/payables/payment-bank-management`
    - البنوك / Banks → `/payables/banks`
    - دفاتر الشيكات / Checkbooks → `/payables/checkbooks`
  - إدارة الموردين / Suppliers
    - قائمة الموردين / Supplier list → `/payables/suppliers`
    - إدارة الضرائب / Taxes → `/payables/taxes`
  - إدارة فئات الفواتير / Invoice categories
    - قائمة فئات الفواتير / Category list → `/payables/invoice-categories`
  - السلف والدفعات المقدمة / Advances and prepayments
    - شاشة قائمة السلف / Advances list → `/payables/advances`
    - إدارة مصروفات السلف / Advance expenses → `/payables/advance-expenses`
    - تسجيل فاتورة استعاضة / Record replenishment invoice → `/payables/offset-invoices/create`
    - قائمة فواتير الاستعاضة / Replenishment invoices → `/payables/offset-invoices`
    - تقارير السلف / Advance reports
      - تقرير حالة السلف / Advance status → `/payables/reports/advance-status`
      - تقرير أرصدة السلف / Advance balances → `/payables/reports/advance-balance`
      - تقرير حركة السلف / Advance movement → `/payables/reports/advance-movement`
      - تقرير فواتير الاستعاضة / Replenishment invoice report → `/payables/reports/offset-invoice`
- نظام الإيرادات / Revenues
  - لوحة التحكم / Dashboard → `/revenues/dashboard`
  - إدارة قيود الإيرادات / Revenue entries
    - قيد إيرادات جديد / New revenue entry → `/revenues/entries/add`
    - قائمة قيود الإيرادات / Revenue entry list → `/revenues/entries`
  - تقارير الإيرادات / Revenue reports
    - لوحة تحكم التقارير / Reports dashboard → `/revenues/reports`
    - تقرير ملخص الإيرادات / Revenue summary → `/revenues/reports/summary`
    - تقرير تفصيلي للإيرادات / Detailed revenue report → `/revenues/reports/detailed`
    - الإيرادات حسب الفرع / Revenue by branch → `/revenues/reports/by-branch`
    - الإيرادات حسب الحساب / Revenue by account → `/revenues/reports/by-account`
  - مزامنة Oracle / Oracle sync
    - مزامنة الحافظات / Portfolio sync → `/revenues/oracle-sync`
    - ربط الحسابات / Account mapping → `/revenues/account-mapping`
- الرسائل / Messages
  - صندوق الوارد / Inbox → `/messaging`
  - الرسائل المرسلة / Sent → `/messaging/sent`
  - رسالة جديدة / Compose → `/messaging/compose`
  - طلبات الموافقة / Approval requests → `/messaging/approvals`
  - المحادثات / Conversations → `/messaging/conversations`
- الودائع / Deposits
  - لوحة التحكم / Dashboard → `/deposits`
  - إدارة البنوك / Banks
    - قائمة البنوك / Bank list → `/deposits/banks`
    - إضافة بنك جديد / New bank → `/deposits/banks/add`
  - الودائع والشهادات / Deposits and certificates
    - قائمة الودائع والشهادات / Certificate list → `/deposits/certificates`
    - إضافة وديعة/شهادة / New deposit/certificate → `/deposits/certificates/add`
  - المعاملات البنكية / Bank transactions
    - قائمة المعاملات / Transaction list → `/deposits/transactions`
    - إضافة معاملة بنكية / New bank transaction → `/deposits/transactions/add`
    - أنواع المعاملات البنكية / Transaction types → `/deposits/transaction-types`
    - إضافة نوع معاملة / New transaction type → `/deposits/transaction-types/add`
  - التقارير / Reports
    - لوحة تحكم التقارير / Reports dashboard → `/deposits/reports`
    - تقرير الاستحقاقات / Maturity report → `/deposits/reports/maturity`
    - تقرير الفوائد / Interest report → `/deposits/reports/interest`
    - ملخص البنوك / Bank summary → `/deposits/reports/bank-summary`
- المخازن / Inventory
  - لوحة تحكم المخازن / Inventory dashboard → `/inventory`
  - إدارة المنتجات / Products
    - قائمة المنتجات / Product list → `/inventory/products`
    - إضافة منتج / New product → `/inventory/products/add`
    - تصنيفات المنتجات / Product categories → `/inventory/categories`
    - إضافة تصنيف / New category → `/inventory/categories/add`
  - إدارة المخازن / Warehouses
    - قائمة المخازن / Warehouse list → `/inventory/warehouses`
    - إضافة مخزن / New warehouse → `/inventory/warehouses/add`
  - حركات المخزون / Stock moves
    - قائمة الحركات / Move list → `/inventory/stock-moves`
    - حركة جديدة / New move → `/inventory/stock-moves/add`
    - أرصدة المخزون / Stock levels → `/inventory/stock-levels`
  - تقارير المخازن / Inventory reports
    - لوحة التقارير / Reports dashboard → `/inventory/reports`
    - تقييم المخزون / Stock valuation → `/inventory/reports/stock-valuation`
    - حركة المخزون / Stock movement → `/inventory/reports/stock-movement`
    - نقص المخزون / Low stock → `/inventory/reports/low-stock`
    - انتهاء الصلاحية / Expiry → `/inventory/reports/expiry`
- الأصول الثابتة / Fixed assets
  - لوحة تحكم الأصول / Assets dashboard → `/assets`
  - إدارة الأصول / Asset management
    - قائمة الأصول / Asset list → `/assets/assets`
    - إضافة أصل جديد / New asset → `/assets/simple`
    - الأصول المعلقة / Pending assets → `/assets/pending`
  - فئات الأصول / Asset categories
    - قائمة الفئات / Category list → `/assets/categories`
    - إضافة فئة جديدة / New category → `/assets/categories/add`
  - مجموعات الأصول / Asset groups
    - قائمة المجموعات / Group list → `/assets/groups`
    - إضافة مجموعة جديدة / New group → `/assets/groups/add`
  - إدارة الإهلاك / Depreciation
    - لوحة تحكم الإهلاك / Depreciation dashboard → `/assets/depreciation`
    - طرق الإهلاك / Depreciation methods → `/assets/depreciation/methods`
    - حساب الإهلاك الشهري / Monthly calculation → `/assets/depreciation/calculate`
    - جدولة الإهلاك اليدوية / Manual schedule → `/assets/manual-depreciation/schedule`
  - تحويل الأصول / Asset transfers
    - قائمة التحويلات / Transfer list → `/assets/transfers`
    - إضافة تحويل جديد / New transfer → `/assets/transfers/add`
  - استبعاد الأصول / Asset retirement
    - قائمة الاستبعاد / Retirement list → `/assets/retirements`
    - إضافة استبعاد جديد / New retirement → `/assets/retirements/add`
  - الأصول الموجودة مسبقاً / Pre-existing assets
    - لوحة التحكم / Dashboard → `/assets/manual-depreciation/dashboard`
    - قائمة الأصول / Asset list → `/assets/manual-depreciation`
    - دليل الاستخدام / User guide → `/assets/manual-depreciation/guide`
  - تقارير الأصول / Asset reports
    - لوحة تحكم التقارير / Reports dashboard → `/assets/reports`
    - تقرير الأصول / Asset report → `/assets/reports/assets`
    - تقرير الإهلاك / Depreciation report → `/assets/reports/depreciation`
- الإعدادات / Settings
  - إدارة الشركات والفروع / Companies and branches
    - إدارة الشركات / Companies → `/settings/companies`
    - إدارة الفروع / Branches → `/settings/branches`
    - إضافة فرع جديد / New branch → `/settings/branches`
  - إدارة المستخدمين والصلاحيات / Users and permissions
    - إدارة المستخدمين / Users → `/settings/users`
    - إدارة الأدوار والصلاحيات / Roles and permissions → `/settings/roles`
    - لوحة الإدارة المتقدمة / Advanced admin panel → `/settings/admin`
  - إدارة فئات الفواتير / Invoice categories
    - قائمة فئات الفواتير / Category list → `/payables/invoice-categories`
  - إعدادات المدفوعات / Payment settings
    - إدارة الضرائب / Taxes → `/payables/taxes`
    - إدارة المدفوعات البنكية / Bank payments → `/payables/payment-bank-management`
    - إعدادات حسابات الإقفال / Closing account settings → `/settings/closing-accounts`
    - إدارة مصروفات السلف / Advance expense management → `/payables/advance-expense-management`
    - إدارة الموردين / Suppliers → `/payables/suppliers`
    - إعدادات السلف / Advance settings → `/payables/advance-settings`
    - إعدادات القيود التلقائية / Automatic entry settings _(عنوان فرعي)_
    - الإعدادات العامة / General settings → `/settings/auto-journal`
    - حسابات الدفع / Payment accounts → `/payables/settings/payment-accounts`
    - القيود الفاشلة / Failed entries → `/accounting/journal/failed`
    - إعدادات النظام / System settings _(عنوان فرعي)_
    - الإعدادات العامة للنظام / General system settings → `/settings/system`
    - دليل الاستخدام الشامل / Complete user guide → `/settings/user-guide`
    - مركز التوثيق الإداري / Admin documentation → `/settings/admin-docs`
  - الإقفال / Closing
    - إدارة الإقفال والسنوات / Closing and years _(عنوان فرعي)_
    - إدارة السنوات المالية / Fiscal year management → `/settings/fiscal-year-management`
    - إقفال نهاية السنة / Year-end closing → `/settings/year-end-closing`
    - التقارير التاريخية / Historical reports → `/settings/historical-reports`
    - إجراءات الفترات / Period actions → `/accounting/periods/actions`
  - لوحة الإدارة / Admin panel → `/settings/admin`
  - مركز التوثيق الإداري / Admin documentation → `/settings/admin-docs`
  - سجل العمليات الكامل / Full audit log → `/settings/audit-logs/database`
  - إعدادات التوقيعات / Signature settings → `/settings/signatures`
  - إعدادات بورتال الضرائب ETA / ETA tax portal settings _(عنوان فرعي)_
  - إعدادات بورتال ETA / ETA portal settings → `/payables/eta/settings`
  - الإعدادات / Settings
    - إعدادات المدفوعات / Payment settings
      - إدارة الضرائب / Taxes → `/payables/taxes`
      - إدارة المدفوعات البنكية / Bank payments → `/payables/payment-bank-management`
      - إعدادات حسابات الإقفال / Closing account settings → `/settings/closing-accounts`
      - إدارة مصروفات السلف / Advance expense management → `/payables/advance-expense-management`
      - إدارة الموردين / Suppliers → `/payables/suppliers`
      - إعدادات السلف / Advance settings → `/payables/advance-settings`
    - إعدادات القيود التلقائية / Automatic entry settings
      - الإعدادات العامة / General settings → `/settings/auto-journal`
      - حسابات الدفع / Payment accounts → `/payables/settings/payment-accounts`
      - القيود الفاشلة / Failed entries → `/accounting/journal/failed`
    - إعدادات النظام / System settings
      - إدارة المستخدمين / Users → `/settings/users`
      - إدارة الأدوار والصلاحيات / Roles and permissions → `/settings/roles`
      - فحص الصلاحيات / Permission check → `/settings/check-permissions`
      - سجل التدقيق / Audit log → `/settings/audit-logs`
    - الإقفال / Closing
      - إدارة السنوات المالية / Fiscal year management → `/settings/fiscal-year-management`
      - إقفال نهاية السنة / Year-end closing → `/settings/year-end-closing`
      - التقارير التاريخية / Historical reports → `/settings/historical-reports`
      - إجراءات الفترات / Period actions → `/accounting/periods/actions`
    - الإعدادات العامة للنظام / General system settings → `/settings/system`
    - لوحة الإدارة / Admin panel → `/settings/admin`
    - فحص الصلاحيات / Permission check → `/settings/check-permissions`
    - مركز التوثيق الإداري / Admin documentation → `/settings/admin-docs`
    - دليل الاستخدام الشامل / Complete user guide → `/settings/user-guide`

## الموديول الثاني والثالث: المدفوعات والإيرادات

المصدر: `payables/urls.py` و`revenues/urls.py` والقوالب والموديلز (قراءة فقط). البيانات كلها وهمية.

### المدفوعات (`/payables`)

| المجموعة | الصفحات |
|---|---|
| عام | لوحة التحكم |
| الفواتير | القائمة، اختيار الفئة، إضافة، تفاصيل، تعديل، مراجعة، مزامنة ETA، إعدادات ETA |
| فئات الفواتير | القائمة، إضافة، تعديل |
| المدفوعات | القائمة، إضافة، تفاصيل، المدفوعات البنكية، التوقيعات |
| البنوك والشيكات | البنوك (قائمة/إضافة/تفاصيل/تعديل)، دفاتر الشيكات (قائمة/إضافة/تعديل)، الشيكات التالفة |
| الموردين والضرائب | الموردين (قائمة/إضافة/تفاصيل/تعديل)، الضرائب (قائمة/إضافة) |
| السلف | القائمة، الإعدادات، المصروفات (قائمة/إضافة/تفاصيل/تعديل)، الاستعاضة (قائمة/إنشاء/تفاصيل)، 4 تقارير |

### الإيرادات (`/revenues`)

لوحة التحكم، القيود (قائمة/إضافة/تفاصيل/تعديل)، 5 صفحات تقارير، مزامنة Oracle، ربط الحسابات (قائمة/إضافة/تعديل).

### لم يُنقل

- استمارة الدفع ونسخ الـ PDF الخاصة بها (الزر تجريبي).
- تفاصيل وتعديل الشيك التالف.
- صفحات التشخيص (`payment-debug`، `all-payments-debug`، `test-delete`، إعادة محاولة القيود).
- إعدادات القيود التلقائية وحسابات الدفع وإعدادات الاستعاضة، وأدوار التوقيع ورفعه، وتقارير أعمار الديون والضرائب واستقطاعات الموردين.

---

## الرسائل والودائع والمخازن والأصول الثابتة والإعدادات

واجهة فقط ببيانات وهمية محلية، بدون أي اتصال بالـ backend. الصفحات مبنية بنفس المكونات المشتركة، والمساعدات المشتركة في `src/app/shared/kit.ts`.

| الموديول | المسار | المحتوى |
|---|---|---|
| الرسائل | `/messaging` | الوارد، المرسلة، رسالة جديدة، عرض، رد، طلبات الموافقة، المحادثات |
| الودائع | `/deposits` | لوحة التحكم، البنوك، الودائع والشهادات وجدول الفوائد، المعاملات، أنواع المعاملات، 3 تقارير |
| المخازن | `/inventory` | لوحة التحكم، التصنيفات، المنتجات وحركة المنتج، المخازن، حركات المخزون، الأرصدة، 4 تقارير |
| الأصول الثابتة | `/assets` | لوحة التحكم، الأصول، المعلقة، الفئات، المجموعات، الإهلاك، الأصول السابقة، التحويلات، الاستبعاد، تقريران |
| الإعدادات | `/settings` | الشركات، الفروع، المستخدمين، الأدوار، سجل العمليات، حسابات الإقفال، القيود التلقائية، النظام، التوقيعات، السنوات المالية، التقارير التاريخية، التوثيق |

### ملاحظات
- أُصلح رابطان في القائمة كانا يفتحان صفحة فارغة: `/payables/advance-expense-management` و `/payables/settings/payment-accounts`.
- كلمة المرور: صفحة "تغيير كلمة المرور" للعرض فقط ولا تحتوي على حقول.
- حقول صفحات الأدوار، إعدادات النظام، الشركة، وحسابات الإقفال تقريبية لأن قوالبها القديمة لا تعرض أسماء الحقول صراحة؛ تراجع قبل الربط.
- المحتوى النصي لدليل الاستخدام ومركز التوثيق لم يُنقل (قائمة عناوين فقط).
- أزرار التحميل والنجمة وإعادة توليد الجدول شكلية.

### التحقق
`ng build` ناجح، وفُتح 115 رابطاً (كل روابط القائمة وصفحات الموديولات الخمسة) بدون أخطاء console أو صفحات placeholder.

## مراجعة اكتمال النقل

تمت مقارنة قوالب Django القديمة بصفحات Angular على مستوى العناوين والأعمدة وأسماء الحقول، ثم فتح كل المسارات آليًا (بدون صفحات فارغة أو أخطاء JavaScript).
المقارنة نصية، ولا تضمن تطابق أنواع الحقول أو قواعد التحقق أو الحسابات.

### صفحات أضيفت بعد المراجعة
- المحاسبة: قوائم ومقارنة الموازنات، ملخص الفروع، إعادة الفتح والإقفال، الأرشيف، البيانات الشهرية وتقريرها.
- المدفوعات: استمارة الدفع، تنفيذ الدفع، تعليق/فك الفواتير، أعمار الديون، تقرير الضرائب، لوحة مصروفات السلف، مصروفات الفاتورة، إعدادات التسوية، دفاتر الشيكات، لوحة التقارير.
- الأصول والمخازن والرسائل والإعدادات: الصفحات الموجودة في ملفات `extra.pages.ts` و`docs.pages.ts`.
- الودائع: ربط أنواع المعاملات بالحسابات، ومعاينة جدول الفوائد.

### صفحات استنتجت (لا يوجد لها قالب قديم)
summary_report_by_branch، companies/users، reopen_confirm، historical_reports، archived_data/*، نموذج البيانات الشهرية والتحديث المجمع، invoice_hold، invoice_release، aging_report، tax_report، تصنيفات المخازن، تفاصيل وتعديل مصروفات السلف.

### لم يُنقل
- صفحات التجربة والتشخيص وقوالب PDF.

## الدفعة الأخيرة

- شؤون العاملين `/hr`: الموظفون، الأقسام، الهيكل الهرمي، مكونات الراتب، فترات الرواتب ومعالجتها وقسائمها. أضيفت للقائمة الجانبية.
- التحليلات `/analytics`: لوحة التحليلات، تحليل الربحية، تنبيه عدم اختيار شركة.
- تسجيل الدخول `/login`: واجهة فقط، أي بيانات مكتملة تفتح التطبيق. لا توجد حماية للمسارات.
- شاشة التوقيعات `/payables/signatures`: زر ثابت في الشريط العلوي، مؤشرات، تصفية، وتفاصيل التوقيعات لكل استمارة.
- خانات الإدخال أكبر، بحد أقصى ثلاثة أعمدة.
- استنتاج: إضافة وتعديل فترة الرواتب (لا يوجد لها قالب قديم)، وأرقام الرواتب والنسب المالية كلها تجريبية.
