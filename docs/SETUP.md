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

شغّل كل خدمة في نافذة PowerShell منفصلة:

```powershell
# Backend: C:\SPECOR\backend
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000

# Frontend: C:\SPECOR\frontend
npm run dev
```

Vite يمرر `/api` إلى Django. روابط التحقق:

- الصحة واتصال PostgreSQL: `http://127.0.0.1:8000/api/health/`
- المنتجات: `http://127.0.0.1:8000/api/catalog/products/`
- التصنيفات: `http://127.0.0.1:8000/api/catalog/categories/`
- توثيق API: `http://127.0.0.1:8000/api/docs/`
- إدارة Django: `http://127.0.0.1:8000/admin/`

يمرر endpoint المنتجات معاملات `search`, `category`, `brand`, `min_price`, `max_price` و`page`.

بوابة الدفع ومزود الذكاء الاصطناعي غير موصولين بعد؛ لا تضع مفاتيح مزودين قبل اختيار الخدمة المناسبة.
