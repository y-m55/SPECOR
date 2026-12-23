# إعداد بيئة التطوير المحلية

## المتطلبات المتوفرة

- Python 3.11 مع بيئة افتراضية للمشروع في `backend/.venv`.
- Django REST Framework وبقية حزم backend مثبتة داخل البيئة الافتراضية.
- Node.js وnpm، وحزم React/TypeScript/Vite/Tailwind مثبتة داخل `frontend/node_modules`.
- PostgreSQL 18 مثبت ويعمل كخدمة محلية.

## تشغيل واجهة React

```powershell
cd C:\SPECOR\frontend
npm run dev
```

يبني المشروع للتحقق من TypeScript وVite باستخدام:

```powershell
npm run build
```

## استخدام بيئة Python

```powershell
cd C:\SPECOR\backend
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
```

حزم Django مثبتة، لكن ملفات مشروع Django مثل `manage.py` وإعدادات التشغيل وتطبيقات API لم تُنشأ بعد؛ لذلك لا يوجد أمر `runserver` جاهز حالياً.

## PostgreSQL والذكاء الاصطناعي

خدمة PostgreSQL المحلية متوفرة، لكن لم تُنشأ قاعدة بيانات أو بيانات اعتماد خاصة بـ SPECOR. اضبطها لاحقاً في `.env` المحلي بعد اختيار اسم المستخدم وكلمة المرور، ولا تضع الأسرار في Git.

تم تثبيت `httpx` لطلبات HTTP العامة. لم تُثبت حزمة مزود ذكاء اصطناعي محدد لأن اختيار المزود ومفاتيح الوصول لم يُحددا بعد.
