# دليل تشغيل SPECOR باستخدام Docker

يدعم المشروع Docker Desktop على Windows 10/11 مع WSL 2 وDocker Compose v2 أو أحدث. يتكوّن التشغيل من PostgreSQL وDjango/Gunicorn وNginx/React. إعداد التطوير منفصل في `docker-compose.dev.yml`.

## إعداد الأسرار أول مرة

انسخ النموذج إلى ملف محلي غير مرفوع إلى Git، ثم استبدل القيمتين النائبتين بكلمتي مرور عشوائيتين مختلفتين:

```powershell
Copy-Item .env.docker.example .env.docker
```

يجب أن تكون كلمة مرور PostgreSQL آمنة للاستخدام في URL (أحرف وأرقام فقط، أو URL-encoded)، وأن يكون `DJANGO_SECRET_KEY` سراً عشوائياً طويلاً. لا تلصق الأسرار في التذاكر أو السجلات. ملف `.env.docker` مستثنى من Git وDocker build context؛ لا تُضف الأسرار إلى ملفات Compose أو Dockerfiles.

## التشغيل المحلي لأول مرة

```powershell
docker compose --env-file .env.docker config --quiet
docker compose --env-file .env.docker up -d --build
docker compose --env-file .env.docker ps
```

يفتح الموقع على `http://localhost:8080` افتراضياً، والـ API على `http://localhost:8080/api/` وفحص صحة التطبيق على `http://localhost:8080/api/health/`. غيّر `SPECOR_HTTP_PORT` في `.env.docker` عند الحاجة. لا تُنشر منافذ PostgreSQL أو Django على المضيف.

عند بدء Backend، ينفذ Django migrations ثم `collectstatic` قبل تشغيل Gunicorn. يشارك Nginx ملفات `/static/` و`/media/` للقراءة فقط. في التشغيل المحلي، يبقى مجلد الصور الحالي `backend/media/` كما هو ويُستخدم مباشرةً حتى لا تضيع الملفات الموجودة.

## إيقاف وتشغيل الخدمات

```powershell
docker compose --env-file .env.docker stop
docker compose --env-file .env.docker start
```

لإيقاف الحاويات والشبكة مع الإبقاء على البيانات:

```powershell
docker compose --env-file .env.docker down
```

لا تستخدم `down -v` أو تحذف Volumes؛ قاعدة البيانات تحفظ في Volume دائم. إعادة بناء صورة بعينها:

```powershell
docker compose --env-file .env.docker build backend
docker compose --env-file .env.docker up -d --no-deps backend
```

## بيئة التطوير وHot Reload

```powershell
docker compose --env-file .env.docker -f docker-compose.dev.yml config --quiet
docker compose --env-file .env.docker -f docker-compose.dev.yml up -d --build
```

افتح `http://localhost:5173`. ملفات `frontend/` مربوطة مباشرة إلى Vite وتُحدّث الصفحة تلقائياً، وملفات `backend/` مربوطة إلى Django `runserver` الذي يعيد التحميل عند التغيير. قاعدة التطوير منفصلة في Volume باسم `specor_dev_postgres` ولا تشارك قاعدة تشغيل الموقع. عند تغيير dependencies الخاصة بالواجهة:

```powershell
docker compose --env-file .env.docker -f docker-compose.dev.yml exec frontend npm ci
```

## السجلات والحالة والفحوص

```powershell
docker compose --env-file .env.docker ps
docker compose --env-file .env.docker logs --tail 100 backend
docker compose --env-file .env.docker logs --tail 100 frontend
docker compose --env-file .env.docker logs --tail 100 db
docker compose --env-file .env.docker exec backend python manage.py showmigrations --plan
```

لا تشارك السجلات قبل مراجعتها للتأكد من خلوها من بيانات حساسة. فحص صحة الخدمة لا يثبت وحده اكتمال تدفقات المتجر؛ اختبر صفحات الويب وواجهات API المطلوبة في بيئة Staging.

## PostgreSQL

```powershell
docker compose --env-file .env.docker exec db psql -U specor_user -d specor
```

بيانات الاعتماد تؤخذ من `.env.docker` ولا تُطبع في هذا الدليل. لا تغيّر اسم أو كلمة مرور قاعدة مستخدمة من دون خطة ترحيل؛ تغيير `POSTGRES_PASSWORD` وحده لا يغيّر بيانات اعتماد Volume PostgreSQL مهيأ مسبقاً.

## النسخ الاحتياطي والاستعادة

ينشئ النسخ الاحتياطي بصيغة PostgreSQL المخصصة ثم ينسخه من الحاوية إلى ملف محلي:

```powershell
docker compose --env-file .env.docker exec -T db pg_dump -Fc -U specor_user -d specor -f /tmp/specor-backup.dump
docker compose --env-file .env.docker cp db:/tmp/specor-backup.dump .\specor-backup.dump
```

اختبر الاستعادة في قاعدة جديدة منفصلة؛ لا تستعد فوق قاعدة العمل مباشرةً:

```powershell
docker compose --env-file .env.docker cp .\specor-backup.dump db:/tmp/specor-backup.dump
docker compose --env-file .env.docker exec db createdb -U specor_user specor_restore
docker compose --env-file .env.docker exec db pg_restore -U specor_user -d specor_restore /tmp/specor-backup.dump
```

احفظ النسخ الاحتياطية خارج مجلد المشروع في موقع مشفر ذي صلاحيات محدودة، واختبر الاستعادة دورياً. هذه الأوامر لا تحذف أو تستبدل قاعدة البيانات الأصلية.

## إعداد الإنتاج وTLS

`docker-compose.prod.yml` يفعّل إعادة توجيه HTTPS وSecure Cookies وHSTS، ويربط Nginx على loopback فقط. يجب إعداد Reverse Proxy موثوق ينهي TLS على المضيف نفسه، ويوجه إلى منفذ Nginx ويضبط `X-Forwarded-Proto: https` بنفسه. لا تعرض منفذ HTTP مباشرة للإنترنت ولا تعتبر Compose مسؤولاً عن إصدار أو تجديد شهادات TLS.

اضبط `DJANGO_ALLOWED_HOSTS` و`FRONTEND_ORIGIN` على أسماء النطاقات الفعلية وHTTPS، وراجع إعداد HSTS قبل إطلاق النطاق. ثم تحقق من الإعدادات وشغّل:

```powershell
docker compose --env-file .env.docker -f docker-compose.prod.yml config --quiet
docker compose --env-file .env.docker -f docker-compose.prod.yml up -d --build
docker compose --env-file .env.docker -f docker-compose.prod.yml ps
```

ملفات Media الإنتاجية وPostgreSQL وملفات Static محفوظة في Volumes منفصلة. لا تستخدم `docker compose down -v` في الإنتاج.

## Docker Hub

Compose يبني صوراً محلية بالاسمين `specor-backend:local` و`specor-frontend:local` افتراضياً. لا تحتوي الصور على `.env.docker` أو مجلد Media. قبل النشر اختر namespace ونسخة، وسجّل الدخول إلى Docker Hub:

```powershell
$namespace = "<DOCKERHUB_NAMESPACE>"
$version = "1.0.0"
docker tag specor-backend:local "$namespace/specor-backend:$version"
docker tag specor-frontend:local "$namespace/specor-frontend:$version"
docker login
```

بعد موافقة مالك المشروع فقط، يمكن نشرهما:

```powershell
docker push "$namespace/specor-backend:$version"
docker push "$namespace/specor-frontend:$version"
```

السحب من جهاز/خادم آخر:

```powershell
docker pull "$namespace/specor-backend:$version"
docker pull "$namespace/specor-frontend:$version"
```

لم يُنفذ Docker Hub Push. قبل النشر افحص الصور ووسومها، وتأكد من عدم وجود أسرار أو بيانات محلية فيها.

## حل المشاكل الشائعة

- **Compose يرفض الأسرار المطلوبة:** تحقق من وجود `.env.docker` ومن أن القيم النائبة قد استبدلت؛ لا تعرض الملف في المحادثات أو السجلات.
- **Backend غير Healthy:** اعرض سجلات Backend وPostgreSQL، وتحقق من صحة اتصال قاعدة البيانات، ثم راجع migrations.
- **المنفذ مستخدم:** غيّر `SPECOR_HTTP_PORT` (أو منفذ التطوير المناسب) في `.env.docker` ثم أعد إنشاء الحاوية دون حذف Volume.
- **ملف Static غير موجود:** تحقق من نجاح `collectstatic` في سجل Backend ومن أن Volume `specor_static` مشترك بين Backend وNginx.
- **صور Media لا تظهر:** تحقق من مسار الملف تحت `backend/media/` محلياً أو من Volume `specor_media` في الإنتاج، ومن صلاحية قراءة Nginx.
- **تعديل dependencies في التطوير:** نفّذ `npm ci` داخل خدمة `frontend` أو أعد بناء خدمة `backend` بعد تغيير `backend/requirements.txt`.
- **فقدان بيانات ظاهر:** أوقف أي عملية قد تكتب إلى الخدمة، ولا تحذف Volumes؛ افحص اسم Compose project والـ Volumes المتصلة قبل أي إجراء.
