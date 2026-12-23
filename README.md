# SPECOR — Shop Smarter. Choose Better.

هيكل مشروع لمنصة تجارة إلكترونية تقنية ثنائية اللغة، مبنية على Django REST Framework وReact/TypeScript وPostgreSQL.

## محتويات المشروع

- `backend/`: واجهة API، الحسابات، الكتالوج، المخزون، الطلبات، الدفع، والمساعد الذكي.
- `frontend/`: واجهات المتجر ولوحة الإدارة وتجربة عربية/إنجليزية متجاوبة.
- `docs/database/`: مخطط draw.io، شرح الجداول والحقول، ومرجع SQL كامل.
- `infrastructure/`: ملفات تشغيل الخدمات محلياً أو في بيئات النشر.
- `scripts/`: أوامر مساعدة للاستيراد والصيانة.
- `tests/`: اختبارات التكامل والسيناريوهات العابرة للتطبيقات.

## قاعدة البيانات

ابدأ بقراءة `docs/database/SPECOR_DATABASE_REFERENCE.md`، ثم افتح `docs/database/SPECOR_DATABASE.drawio`.
الملف `docs/database/schema.sql` هو مرجع DDL كامل لـ PostgreSQL. في تشغيل Django الفعلي،
اجعل migrations هي مصدر إنشاء وتحديث المخطط؛ لا تنفذ ملف SQL ثم تطبق migrations على القاعدة نفسها.

## الحالة

تم إنشاء هيكل المجلدات والوثائق ومخطط قاعدة البيانات. مجلدات التطبيق جاهزة لإضافة الكود،
لكن تطبيقات Django وواجهة React وخدمات الدفع والذكاء الاصطناعي لم تُنفذ بعد.
