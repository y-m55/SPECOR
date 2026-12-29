# إعداد بيئة التطوير المحلية

## المتطلبات المحلية

- Python 3.11 وبيئة `backend\.venv`.
- Node.js/npm وحزم الواجهة في `frontend\node_modules`.
- PostgreSQL 18، وقاعدة `specor` ودور `specor_user`.

لا تستخدم `docs/database/schema.sql` مع Django migrations. ملفات migrations هي مصدر إنشاء وتحديث الجداول.

## الإعداد والتشغيل في PowerShell

إذا لم تكن قاعدة البيانات والدور موجودين، أنشئهما من pgAdmin Query Tool بعد الاتصال بمستخدم PostgreSQL إداري. اختر كلمة مرور قوية ولا تحفظها في Git:

```sql
CREATE ROLE specor_user WITH LOGIN PASSWORD 'ضع_كلمة_مرور_قوية_هنا';
CREATE DATABASE specor OWNER specor_user;
```

أنشئ ملف `C:\SPECOR\.env` (لا ترفعه إلى Git) مع إعداد قاعدة البيانات:

```env
DJANGO_SECRET_KEY=ضع_قيمة_سرية_طويلة_هنا
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=postgresql://specor_user:كلمة_المرور@localhost:5432/specor
FRONTEND_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
```

إذا احتوت كلمة المرور رموزاً خاصة، استخدم URL encoding في `DATABASE_URL`. لا ترسلها أو تحفظها في ملفات Git.

جهّز القاعدة وأدخل منتجات العرض الأولية:

```powershell
cd C:\SPECOR\backend
.\.venv\Scripts\python.exe manage.py check
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py seed_catalog
```

أنشئ حساب إدارة محلياً عند الحاجة:

```powershell
.\.venv\Scripts\python.exe manage.py createsuperuser
```

بعد إعداد PostgreSQL وملف `.env`، شغّل الخادم الخلفي والواجهة بأمر واحد من مجلد المشروع:

```powershell
cd C:\SPECOR
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\start-dev.ps1
```

يفتح الأمر نافذتين لمتابعة سجلات Django وVite، ويجهز قاعدة البيانات والكتالوج عبر سكربت الخلفية. ينتظر جاهزية الخلفية قبل تشغيل الواجهة، ويعيد استخدام أي خدمة متاحة مسبقاً. افتح `http://127.0.0.1:5173/`.

Vite يمرر `/api` إلى Django. روابط التحقق:

- الصحة واتصال PostgreSQL: `http://127.0.0.1:8000/api/health/`
- CSRF/session bootstrap: `http://127.0.0.1:8000/api/auth/csrf/`
- الحساب والتسجيل والدخول: `/api/auth/register/`, `/api/auth/login/`, `/api/auth/logout/`, `/api/auth/me/`
- المنتجات: `http://127.0.0.1:8000/api/catalog/products/`
- التصنيفات: `http://127.0.0.1:8000/api/catalog/categories/`
- السلة (تتطلب تسجيل الدخول): `/api/cart/`، وعناصرها `/api/cart/items/<id>/`
- الطلبات (تتطلب تسجيل الدخول): `GET /api/orders/` و`POST /api/orders/checkout/`
- توثيق API: `http://127.0.0.1:8000/api/docs/`
- إدارة Django: `http://127.0.0.1:8000/admin/`
- لوحة المتجر للمشرفين: `<VITE_ORIGIN>/store-admin` بعد تسجيل الدخول بحساب موظف.
- صفحات الفئات: `<VITE_ORIGIN>/category/phones`، ويمكن استخدام slug أي فئة نشطة.
- ملخص لوحة المشرف (يتطلب حساب موظف): `GET /api/admin/summary/`.

تُفتح لوحة الإدارة من حساب المتجر، وتعرض إحصائيات المخزون والطلبات وروابط إدارة المنتجات
والفئات والعلامات التجارية والنسخ والمخزون والطلبات. صفحات إدارة Django تمر عبر Vite
على المسارات `/admin/` و`/static/`، وتتطلب جلسة موظف مخوّلة. أنشئ حساب المشرف باستخدام
`createsuperuser` أعلاه؛ لا تجعل حسابات العملاء `is_staff`.

في صفحة إضافة/تعديل المنتج، أضف صورة من الجهاز من قسم «صور المنتج». تقبل الصور JPG وPNG
وWebP حتى 8 MB، وتُحفظ محلياً في `backend\media\products` وتُعرض عبر `/media/`.
المجلد مستثنى من Git؛ عند النشر، جهّز تخزيناً آمناً للوسائط بدلاً من الاعتماد على خادم التطوير.

يمرر endpoint المنتجات معاملات `search`, `category`, `brand`, `min_price`, `max_price` و`page`.
التسجيل والدخول وتعديل السلة وإتمام الطلب محمية بجلسات Django وCSRF. الدفع المتاح حالياً
هو الدفع عند الاستلام فقط؛ لا ترسل معلومات بطاقة إلى هذا المشروع قبل إعداد مزود دفع معتمد.

بوابة الدفع ومزود الذكاء الاصطناعي غير موصولين بعد؛ لا تضع مفاتيح مزودين قبل اختيار الخدمة المناسبة.
