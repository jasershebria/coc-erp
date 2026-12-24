# نظام التصميم — COC ERP (مرجع: لوحة SmartBus)

## التخطيط
القائمة الجانبية 280px (تُطوى إلى 68px، ودرج تحت 900px)، والشريط العلوي 64px.

## الألوان (من تطبيق Django القديم)
الأساسي `#0078D4` مع تدرج إلى `#005A9E`، ثم نجاح أخضر، تحذير `#f59e0b`، خطأ أحمر، `#00a09d` للمعلومات، وبنفسجي. التعريف الكامل (فاتح وداكن) في `styles/_variables.scss`.

## الخطوط
Almarai للعربية (ملفات محلية في `public/fonts`) و Inter للإنجليزية.

## الحركة
تلاشٍ عند الانتقال بين الصفحات، ظهور متتابع للبطاقات والصفوف، ارتفاع بسيط عند المرور، وتتوقف مع إعداد تقليل الحركة. في `styles/_motion.scss`.

## الشكل
استدارة 14px للبطاقات و10px للعناصر، حدود خفيفة، ظل ناعم. أيقونات Lucide.

## المكونات
`PageHeader` (مسار تنقل وعنوان ووصف وأزرار)، `StatCards`، `DataTable` (فرز وترقيم وتحديد وقائمة إجراءات وإجماليات)، `Fields` (نماذج)، `StatusBadge`، `BarChart`، `EmptyState`، `Icon`، ونوافذ التأكيد ورسائل التنبيه في `MainLayout`.

أغلب الصفحات تُعرَّف كبيانات (`PageConfig`) وتعرضها `DataPage`. المكونات المخصصة: نموذج القيد، نموذج الموازنة، شجرة الحسابات، صفحات البطاقات.

## RTL / LTR
الخصائص المنطقية (`padding-inline`, `inset-inline-start`)، واتجاه الصفحة يتبدل مع اللغة. النصوص ثنائية `[عربي, إنجليزي]`.

## Home dashboard and charts

- Route `/` shows the dashboard (`features/home`): the six indicators and four charts of the existing Django home page, on mock data.
- Charts are local components (`shared/components/charts.ts`, no chart library): line, column, donut. Each has hover tooltips; series are named in a legend.
- Series colours: `--chart-1..4`, with separate light and dark steps.
- Scrollbars are thin and follow the theme (`color-scheme` per theme).
