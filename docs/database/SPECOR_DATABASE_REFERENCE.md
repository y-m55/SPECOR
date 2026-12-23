# SPECOR — مرجع قاعدة البيانات

مرجع تفصيلي لمخطط PostgreSQL المقترح. أسماء الجداول والحقول أدناه إنجليزية لتتوافق مع Django، والشرح بالعربية.

## دليل الرموز والقرارات

- `PK`: مفتاح أساسي، و`FK`: مفتاح أجنبي.
- `UNIQUE`: قيمة لا تتكرر. `NULL`: قيمة اختيارية.
- `JSONB`: بيانات JSON قابلة للفهرسة في PostgreSQL.
- الأسعار تستخدم `NUMERIC(12,2)`، والتواريخ تستخدم `TIMESTAMPTZ`.
- استخدم Django migrations لإنشاء جداول المصادقة والجلسات والربط؛ أسماء بعض جداول الربط تتبع اسم تطبيق المستخدم المخصص.
- `auth_group` هو الدور (Role) في Django. لا تنشئ جدول Role موازياً.
- `django_session` يخزن جلسات Django ولا يملك علاقة FK مباشرة بالمستخدم؛ نظّف الجلسات المنتهية دورياً.
- لا تخزن كلمات مرور أو بيانات بطاقات الدفع كنص واضح. راعِ سياسة الاحتفاظ بسجل الدخول وعناوين IP.

## العلاقات الرئيسية

```text
categories 1:N products; categories 1:N categories (parent/child)
brands 1:N products; products 1:N product_variants; products 1:N product_images
product_variants 1:N cart_items, order_items, inventory_movements
users 1:N addresses, carts, orders, login_history, reviews
carts 1:N cart_items; orders 1:N order_items and payments
products 1:N reviews; order_items 0..1:1 reviews (optional verified purchase)
users N:M auth_group through accounts_user_groups
auth_group N:M auth_permission through auth_group_permissions
users N:M auth_permission through accounts_user_user_permissions
auth_permission N:1 django_content_type
```

## تفصيل الجداول والحقول

### الحسابات والجلسات والصلاحيات

#### `users`

**الغرض:** حسابات العملاء وموظفي الإدارة.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | المعرف الداخلي للمستخدم. |
| `email` | `VARCHAR UNIQUE` | البريد المستخدم لتسجيل الدخول، ويجب أن يكون فريداً. |
| `password` | `VARCHAR` | كلمة المرور بعد تشفيرها بواسطة Django؛ لا تحفظ كلمة المرور الأصلية. |
| `first_name` | `VARCHAR` | الاسم الأول. |
| `last_name` | `VARCHAR` | اسم العائلة. |
| `phone` | `VARCHAR NULL` | رقم التواصل، ويمكن تركه فارغاً. |
| `is_active` | `BOOLEAN` | تعطيل الحساب يمنع تسجيل الدخول دون حذف بياناته. |
| `is_staff` | `BOOLEAN` | يسمح بدخول لوحة إدارة Django. |
| `is_superuser` | `BOOLEAN` | صلاحيات Django الكاملة؛ لا تستخدمه للعمل اليومي. |
| `last_login` | `TIMESTAMPTZ NULL` | آخر وقت تسجيل دخول ناجح. |
| `date_joined` | `TIMESTAMPTZ` | تاريخ إنشاء الحساب. |

#### `addresses`

**الغرض:** عناوين يعيد المستخدم استخدامها عند الشراء.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | المعرف الداخلي للعنوان. |
| `user_id` | `BIGINT FK -> users.id` | مالك العنوان. |
| `label` | `VARCHAR` | اسم مختصر مثل البيت أو العمل. |
| `recipient_name` | `VARCHAR` | اسم مستلم الشحنة. |
| `phone` | `VARCHAR` | رقم هاتف المستلم. |
| `country` | `VARCHAR` | الدولة. |
| `city` | `VARCHAR` | المدينة. |
| `area` | `VARCHAR NULL` | المنطقة أو الحي. |
| `street_address` | `TEXT` | الشارع والعنوان التفصيلي. |
| `building_details` | `VARCHAR NULL` | رقم المبنى أو الشقة أو علامة قريبة. |
| `is_default` | `BOOLEAN` | هل هذا العنوان الافتراضي للمستخدم. |
| `created_at` | `TIMESTAMPTZ` | وقت إضافة العنوان. |

#### `login_history`

**الغرض:** أحداث الدخول والخروج الناجحة والفاشلة.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | المعرف الداخلي لسجل الدخول. |
| `user_id` | `BIGINT FK -> users.id NULL` | الحساب المرتبط إن تم التعرف عليه. |
| `attempted_email` | `VARCHAR` | البريد الذي حاول المستخدم الدخول به. |
| `event_type` | `VARCHAR` | login_success أو login_failed أو logout. |
| `ip_address` | `INET NULL` | عنوان الشبكة عند الحدث، وفق سياسة الخصوصية. |
| `user_agent` | `TEXT NULL` | معلومات المتصفح والجهاز. |
| `failure_reason` | `VARCHAR NULL` | سبب مختصر للفشل دون حفظ أسرار. |
| `created_at` | `TIMESTAMPTZ` | وقت تسجيل الحدث. |

#### `django_session`

**الغرض:** جلسات Django المخزنة بقاعدة البيانات.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `session_key` | `VARCHAR(40) PK` | معرف الجلسة. |
| `session_data` | `TEXT` | بيانات الجلسة الموقعة/المشفرة وفق إعداد Django. |
| `expire_date` | `TIMESTAMPTZ` | وقت انتهاء صلاحية الجلسة. |

#### `auth_group`

**الغرض:** مجموعات Django المستخدمة كأدوار.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | المعرف الداخلي للمجموعة/الدور. |
| `name` | `VARCHAR UNIQUE` | اسم الدور، مثل Catalog Manager. |

#### `django_content_type`

**الغرض:** سجل نماذج Django التي ترتبط بها الصلاحيات.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | المعرف الداخلي لنوع المحتوى. |
| `app_label` | `VARCHAR` | اسم تطبيق Django الذي يحتوي النموذج. |
| `model` | `VARCHAR` | اسم النموذج داخل التطبيق. |

#### `auth_permission`

**الغرض:** الصلاحيات المعرفة لكل نموذج.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | المعرف الداخلي للصلاحية. |
| `name` | `VARCHAR` | اسم وصفي للصلاحية. |
| `content_type_id` | `BIGINT FK -> django_content_type.id` | النموذج الذي تخصه الصلاحية. |
| `codename` | `VARCHAR` | رمز الصلاحية، مثل change_product. |

#### `auth_group_permissions`

**الغرض:** ربط الأدوار بالصلاحيات.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | مفتاح Django الأساسي لسجل الربط. |
| `group_id` | `BIGINT FK -> auth_group.id` | الدور الذي تُمنح له الصلاحية. |
| `permission_id` | `BIGINT FK -> auth_permission.id` | الصلاحية الممنوحة للدور. |
| قيد فريد | `UNIQUE(group_id, permission_id)` | يمنع تكرار الصلاحية نفسها للدور. |

#### `accounts_user_groups`

**الغرض:** ربط المستخدمين بالأدوار.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | مفتاح Django الأساسي لسجل الربط. |
| `user_id` | `BIGINT FK -> users.id` | المستخدم المضاف إلى الدور. |
| `group_id` | `BIGINT FK -> auth_group.id` | الدور الممنوح للمستخدم. |
| قيد فريد | `UNIQUE(user_id, group_id)` | يمنع ربط المستخدم بالدور نفسه أكثر من مرة. |

#### `accounts_user_user_permissions`

**الغرض:** صلاحيات تمنح لمستخدم فردي.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | مفتاح Django الأساسي لسجل الربط. |
| `user_id` | `BIGINT FK -> users.id` | المستخدم الذي يأخذ صلاحية مباشرة. |
| `permission_id` | `BIGINT FK -> auth_permission.id` | الصلاحية الفردية الممنوحة. |
| قيد فريد | `UNIQUE(user_id, permission_id)` | يمنع تكرار الصلاحية للمستخدم نفسه. |

### الكتالوج والمخزون

#### `categories`

**الغرض:** تصنيف هرمي للكتالوج بلغتين.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | المعرف الداخلي للتصنيف. |
| `parent_id` | `BIGINT FK -> categories.id NULL` | التصنيف الأب؛ NULL يعني تصنيفاً رئيسياً. |
| `name_ar` | `VARCHAR` | اسم التصنيف بالعربية. |
| `name_en` | `VARCHAR` | اسم التصنيف بالإنجليزية. |
| `slug` | `VARCHAR UNIQUE` | معرّف مناسب للرابط، مثل gaming-laptops. |
| `description_ar` | `TEXT NULL` | وصف التصنيف بالعربية. |
| `description_en` | `TEXT NULL` | وصف التصنيف بالإنجليزية. |
| `is_active` | `BOOLEAN` | إظهار التصنيف أو إخفاؤه عن المتجر. |
| `sort_order` | `INTEGER` | ترتيب عرضه في القائمة. |

#### `brands`

**الغرض:** بيانات العلامات التجارية المتكررة بين المنتجات.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | المعرف الداخلي للعلامة التجارية. |
| `name_ar` | `VARCHAR` | اسم العلامة بالعربية عند الحاجة. |
| `name_en` | `VARCHAR` | اسم العلامة بالإنجليزية. |
| `slug` | `VARCHAR UNIQUE` | معرّف ثابت للروابط والفلاتر. |
| `logo_url` | `TEXT NULL` | رابط الشعار في خدمة تخزين الملفات. |
| `is_active` | `BOOLEAN` | إظهار العلامة أو إيقافها. |
| `created_at` | `TIMESTAMPTZ` | وقت إنشاء سجل العلامة. |

#### `products`

**الغرض:** بيانات صفحة المنتج المشتركة بين النسخ.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | المعرف الداخلي لصفحة المنتج. |
| `category_id` | `BIGINT FK -> categories.id` | التصنيف الأساسي للمنتج. |
| `brand_id` | `BIGINT FK -> brands.id` | العلامة التجارية. |
| `name_ar` | `VARCHAR` | اسم المنتج بالعربية. |
| `name_en` | `VARCHAR` | اسم المنتج بالإنجليزية. |
| `description_ar` | `TEXT` | الوصف التسويقي بالعربية. |
| `description_en` | `TEXT` | الوصف التسويقي بالإنجليزية. |
| `model_number` | `VARCHAR NULL` | رقم طراز الشركة المصنّعة. |
| `slug` | `VARCHAR UNIQUE` | معرّف ثابت للرابط. |
| `specifications` | `JSONB` | مواصفات عامة مرنة، مثل المعالج والدقة والحجم. |
| `status` | `VARCHAR` | حالة الكتالوج: draft أو active أو archived. |
| `created_at` | `TIMESTAMPTZ` | وقت إنشاء المنتج. |
| `updated_at` | `TIMESTAMPTZ` | وقت آخر تعديل. |

#### `product_variants`

**الغرض:** SKU والسعر والمخزون لكل نسخة قابلة للبيع.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | المعرف الداخلي لنسخة البيع. |
| `product_id` | `BIGINT FK -> products.id` | صفحة المنتج التي تنتمي إليها هذه النسخة. |
| `sku` | `VARCHAR UNIQUE` | رمز المخزون الفريد للنسخة. |
| `variant_name` | `VARCHAR` | اسم النسخة، مثل 16GB RAM / 512GB SSD. |
| `variant_attributes` | `JSONB NULL` | اختلافات النسخة، مثل اللون أو السعة. |
| `price` | `NUMERIC(12,2)` | سعر البيع الحالي. |
| `compare_at_price` | `NUMERIC(12,2) NULL` | السعر السابق لعرض التخفيض إن وجد. |
| `currency` | `CHAR(3)` | رمز العملة وفق ISO 4217، مثل USD. |
| `stock_quantity` | `INTEGER` | إجمالي الكمية الموجودة حالياً. |
| `reserved_quantity` | `INTEGER` | كمية محجوزة لطلبات لم تكتمل؛ المتاح = الإجمالي - المحجوز. |
| `is_active` | `BOOLEAN` | السماح ببيع هذه النسخة. |
| `created_at` | `TIMESTAMPTZ` | وقت إنشاء النسخة. |

#### `product_images`

**الغرض:** معرض صور المنتج أو نسخة محددة منه.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | المعرف الداخلي للصورة. |
| `product_id` | `BIGINT FK -> products.id` | المنتج الذي تعرض صورته. |
| `variant_id` | `BIGINT FK -> product_variants.id NULL` | نسخة محددة إذا كانت الصورة خاصة بها. |
| `image_url` | `TEXT` | رابط الصورة المخزنة خارج قاعدة البيانات. |
| `alt_ar` | `VARCHAR NULL` | وصف بديل للصورة لقارئ الشاشة بالعربية. |
| `alt_en` | `VARCHAR NULL` | وصف بديل للصورة لقارئ الشاشة بالإنجليزية. |
| `sort_order` | `INTEGER` | ترتيب الصورة في معرض المنتج. |
| `is_primary` | `BOOLEAN` | تحديد صورة الغلاف. |
| `created_at` | `TIMESTAMPTZ` | وقت إضافة الصورة. |

### السلة والطلبات والدفع والتقييمات

#### `carts`

**الغرض:** سلة مستخدم وحالتها.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | المعرف الداخلي للسلة. |
| `user_id` | `BIGINT FK -> users.id` | مالك السلة. |
| `status` | `VARCHAR` | حالة السلة: active أو converted أو abandoned. |
| `created_at` | `TIMESTAMPTZ` | وقت إنشاء السلة. |
| `updated_at` | `TIMESTAMPTZ` | وقت آخر تحديث. |

#### `cart_items`

**الغرض:** النسخ والكميات الموجودة في السلة.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | المعرف الداخلي لسطر السلة. |
| `cart_id` | `BIGINT FK -> carts.id` | السلة التي يحتويها السطر. |
| `variant_id` | `BIGINT FK -> product_variants.id` | نسخة المنتج المختارة. |
| `quantity` | `INTEGER` | الكمية المطلوبة، ويجب أن تكون أكبر من صفر. |
| `added_at` | `TIMESTAMPTZ` | وقت إضافة النسخة للسلة. |

#### `inventory_movements`

**الغرض:** سجل تدقيق لكل تغيير على كمية المخزون.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | المعرف الداخلي لحركة المخزون. |
| `variant_id` | `BIGINT FK -> product_variants.id` | النسخة التي تغير مخزونها. |
| `quantity_change` | `INTEGER` | فرق الكمية: موجب للإضافة وسالب للخصم. |
| `reason` | `VARCHAR` | سبب الحركة، مثل restock أو sale أو return أو adjustment. |
| `reference` | `VARCHAR NULL` | مرجع العملية، مثل رقم الطلب أو رقم الاستلام. |
| `created_by_id` | `BIGINT FK -> users.id NULL` | المستخدم المسؤول عن الحركة اليدوية. |
| `note` | `TEXT NULL` | ملاحظة توضيحية للحركة. |
| `created_at` | `TIMESTAMPTZ` | وقت تسجيل الحركة. |

#### `orders`

**الغرض:** حالة الطلب والمجاميع ولقطة عنوان الشحن.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | المعرف الداخلي للطلب. |
| `order_number` | `VARCHAR UNIQUE` | رقم طلب ظاهر للعميل. |
| `user_id` | `BIGINT FK -> users.id NULL` | صاحب الطلب؛ NULL يسمح بطلب ضيف. |
| `status` | `VARCHAR` | حالة التنفيذ: pending أو confirmed أو processing أو shipped أو delivered أو cancelled. |
| `currency` | `CHAR(3)` | عملة الطلب؛ تحفظ حتى لو تغيرت العملة الافتراضية لاحقاً. |
| `subtotal` | `NUMERIC(12,2)` | مجموع أسعار المنتجات قبل الشحن والضريبة. |
| `shipping_cost` | `NUMERIC(12,2)` | رسوم الشحن. |
| `tax` | `NUMERIC(12,2)` | قيمة الضريبة. |
| `discount` | `NUMERIC(12,2)` | إجمالي الخصم، الافتراضي صفر. |
| `total` | `NUMERIC(12,2)` | الإجمالي النهائي الواجب دفعه. |
| `shipping_name` | `VARCHAR` | اسم المستلم كما كان وقت الطلب. |
| `shipping_phone` | `VARCHAR` | هاتف المستلم كما كان وقت الطلب. |
| `shipping_country` | `VARCHAR` | بلد الشحن وقت الطلب. |
| `shipping_city` | `VARCHAR` | مدينة الشحن وقت الطلب. |
| `shipping_area` | `VARCHAR NULL` | المنطقة أو الحي وقت الطلب. |
| `shipping_address` | `TEXT` | العنوان التفصيلي الثابت للطلب. |
| `shipping_notes` | `TEXT NULL` | تعليمات توصيل إضافية. |
| `created_at` | `TIMESTAMPTZ` | وقت إنشاء الطلب. |
| `updated_at` | `TIMESTAMPTZ` | وقت آخر تحديث لحالة الطلب. |

#### `order_items`

**الغرض:** تفاصيل المنتجات المشتراة كلقطات تاريخية.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | المعرف الداخلي لسطر الطلب. |
| `order_id` | `BIGINT FK -> orders.id` | الطلب الذي ينتمي إليه السطر. |
| `variant_id` | `BIGINT FK -> product_variants.id NULL` | النسخة الأصلية؛ NULL إذا أزيلت النسخة مع الاحتفاظ باللقطة. |
| `product_name` | `VARCHAR` | اسم المنتج وقت الشراء، لقطة تاريخية. |
| `sku` | `VARCHAR` | رمز النسخة وقت الشراء. |
| `variant_name` | `VARCHAR NULL` | اسم النسخة وقت الشراء. |
| `unit_price` | `NUMERIC(12,2)` | سعر الوحدة وقت الشراء. |
| `quantity` | `INTEGER` | الكمية المشتراة. |
| `line_total` | `NUMERIC(12,2)` | إجمالي السطر وقت الشراء. |

#### `payments`

**الغرض:** محاولات الدفع المتعددة ونتائجها.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | المعرف الداخلي لمحاولة الدفع. |
| `order_id` | `BIGINT FK -> orders.id` | الطلب الذي تخصه محاولة الدفع. |
| `provider` | `VARCHAR` | مزود الدفع المستخدم. |
| `provider_reference` | `VARCHAR NULL` | مرجع العملية لدى مزود الدفع. |
| `idempotency_key` | `VARCHAR UNIQUE NULL` | مفتاح يمنع إنشاء العملية نفسها أكثر من مرة. |
| `amount` | `NUMERIC(12,2)` | مبلغ محاولة الدفع. |
| `currency` | `CHAR(3)` | عملة الدفع. |
| `status` | `VARCHAR` | pending أو succeeded أو failed أو refunded. |
| `failure_reason` | `TEXT NULL` | سبب الفشل المختصر دون معلومات بطاقة حساسة. |
| `created_at` | `TIMESTAMPTZ` | وقت إنشاء المحاولة. |

#### `reviews`

**الغرض:** تقييم ومراجعة العميل للمنتج.

| الحقل | النوع / القيود | الشرح |
|---|---|---|
| `id` | `BIGINT PK` | المعرف الداخلي للمراجعة. |
| `user_id` | `BIGINT FK -> users.id` | كاتب المراجعة. |
| `product_id` | `BIGINT FK -> products.id` | المنتج الذي تتم مراجعته. |
| `order_item_id` | `BIGINT FK -> order_items.id UNIQUE NULL` | عنصر شراء موثق عند وجوده. |
| `rating` | `SMALLINT` | التقييم من 1 إلى 5. |
| `title` | `VARCHAR NULL` | عنوان مختصر للمراجعة. |
| `comment` | `TEXT NULL` | نص تجربة العميل. |
| `status` | `VARCHAR` | pending أو approved أو rejected. |
| `created_at` | `TIMESTAMPTZ` | وقت إنشاء المراجعة. |
| `updated_at` | `TIMESTAMPTZ` | وقت آخر تعديل. |

## قيود وفهارس موصى بها

- فهارس على مفاتيح FK المستخدمة في الاستعلامات: `category_id`, `brand_id`, `product_id`, `variant_id`, `user_id`, `order_id`, `cart_id`.
- فهارس فريدة على `users.email`, `categories.slug`, `brands.slug`, `products.slug`, `product_variants.sku`, `orders.order_number`.
- قيد `UNIQUE(cart_id, variant_id)`، و`UNIQUE(user_id, product_id)` للمراجعة الواحدة لكل مستخدم ومنتج.
- قيد `CHECK(rating BETWEEN 1 AND 5)`، وقيود تمنع الأسعار والكميات والمجاميع السالبة.
- قيود فريدة لـ Django: `auth_permission(content_type_id, codename)` و`django_content_type(app_label, model)`، وقيود فريدة لأزواج المفاتيح الأجنبية في جداول الربط.
- اجعل `stock_quantity >= 0` و`reserved_quantity >= 0` و`reserved_quantity <= stock_quantity` إذا كانت سياسة المخزون تمنع الحجز الزائد.
- عند إنشاء الطلب، انسخ اسم المنتج وSKU والسعر إلى `order_items` وعنوان الشحن إلى `orders`؛ هذه لقطات تاريخية لا تتغير بتعديل الكتالوج أو العنوان.
- غيّر المخزون وسجّل `inventory_movements` داخل معاملة واحدة لتجنب اختلاف الرصيد عن سجل الحركة.

## ملاحظات تطبيق Django

- اعتمد `AUTH_USER_MODEL` مخصصاً قبل أول migration. حقول `is_staff`, `is_superuser`, `last_login`, `password` تتبع نمط Django.
- جداول `auth_group`, `auth_permission`, `auth_group_permissions`, `django_content_type`, و`django_session` تنشأ من migrations الرسمية.
- أسماء جدولي الربط `accounts_user_groups` و`accounts_user_user_permissions` أمثلة عند تسمية التطبيق `accounts` والنموذج `User`؛ قد تتغير الأسماء حسب إعدادات المشروع.
- جداول الربط التي ينشئها Django تحتوي عادةً مفتاحاً أساسياً `id` مع قيد فريد على زوج المفاتيح الأجنبية؛ لذلك يطابق المرجع SQL هذا النمط.
- لا تربط `django_session` بالمستخدم عبر FK يدوي؛ Django يحفظ معرف المستخدم ضمن بيانات الجلسة.
- صور المنتجات تحفظ في خدمة ملفات، ويخزن `product_images.image_url` الرابط فقط.
