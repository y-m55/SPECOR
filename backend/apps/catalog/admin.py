from django import forms
from django.contrib import admin
from django.db.models import F, IntegerField, Sum, Value
from django.db import transaction
from django.db.models.functions import Coalesce
from django.utils.html import format_html

from apps.inventory.models import InventoryMovement

from .models import Brand, Category, Product, ProductImage, ProductVariant


class ProductImageAdminForm(forms.ModelForm):
    class Meta:
        model = ProductImage
        fields = "__all__"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["image_file"].label = "اختيار صورة من الجهاز"
        self.fields["image_file"].widget.attrs["accept"] = ".jpg,.jpeg,.png,.webp"
        self.fields["image_file"].help_text = "اختر صورة JPG أو PNG أو WebP بحد أقصى 8 MB."
        self.fields["image_url"].label = "رابط صورة (اختياري)"
        self.fields["image_url"].help_text = "اختياري إذا اخترت صورة من الجهاز."

class ProductAdminForm(forms.ModelForm):
    class Meta:
        model = Product
        fields = "__all__"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        labels = {
            "name_ar": "اسم المنتج بالعربية",
            "name_en": "اسم المنتج بالإنجليزية",
            "slug": "الرابط التعريفي",
            "model_number": "رقم الموديل",
            "category": "الفئة",
            "brand": "العلامة التجارية",
            "status": "حالة النشر",
            "description_ar": "وصف المنتج بالعربية",
            "description_en": "وصف المنتج بالإنجليزية",
            "specifications": "المواصفات بصيغة JSON",
        }
        for field, label in labels.items():
            self.fields[field].label = label
        self.fields["specifications"].help_text = (
            'مثال: {"color": "Black", "storage": "256GB"}'
        )


class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    verbose_name = "نسخة المنتج والسعر والمخزون"
    verbose_name_plural = "النسخ والأسعار والمخزون"
    extra = 1
    readonly_fields = ["reserved_quantity", "created_at"]
    fields = [
        "sku", "variant_name", "variant_attributes", "price", "compare_at_price",
        "currency", "stock_quantity", "reserved_quantity", "is_active",
    ]
    show_change_link = True


class ProductImageInline(admin.StackedInline):
    model = ProductImage
    verbose_name = "صورة المنتج"
    verbose_name_plural = "صور المنتج"
    form = ProductImageAdminForm
    extra = 1
    fields = [
        "image_preview", "image_file", "image_url", "alt_ar", "alt_en",
        "variant", "sort_order", "is_primary",
    ]
    readonly_fields = ["image_preview"]
    classes = ["specor-image-inline"]

    @admin.display(description="معاينة الصورة")
    def image_preview(self, obj):
        if obj.image_file:
            image_url = obj.image_file.url
        elif obj.image_url:
            image_url = obj.image_url
        else:
            return "اختر صورة من جهازك أو أضف رابطاً."
        return format_html(
            '<img src="{}" alt="" class="specor-image-preview">',
            image_url,
        )


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    form = ProductAdminForm
    list_display = [
        "product_image", "name_ar", "name_en", "brand", "category",
        "status", "available_stock", "updated_at",
    ]
    list_filter = ["status", "category", "brand"]
    search_fields = ["name_en", "name_ar", "model_number", "variants__sku", "variants__variant_name"]
    prepopulated_fields = {"slug": ["name_en"]}
    inlines = [ProductVariantInline, ProductImageInline]
    list_per_page = 25
    save_on_top = True
    fieldsets = [
        ("معلومات المنتج", {
            "fields": ("name_ar", "name_en", "slug", "model_number"),
            "description": "أدخل اسم المنتج بالعربية والإنجليزية. يمكن تعديل الرابط التعريفي المقترح.",
        }),
        ("التصنيف والنشر", {
            "fields": ("category", "brand", "status"),
        }),
        ("وصف المنتج", {
            "fields": ("description_ar", "description_en", "specifications"),
            "classes": ["collapse"],
        }),
        ("تواريخ النظام", {
            "fields": ("created_at", "updated_at"),
            "classes": ["collapse"],
        }),
    ]
    readonly_fields = ["created_at", "updated_at"]

    class Media:
        css = {"all": ("catalog/admin.css",)}
        js = ("catalog/admin_product_image.js",)

    def get_queryset(self, request):
        return super().get_queryset(request).select_related(
            "brand", "category"
        ).prefetch_related("images").annotate(
            available_stock_total=Coalesce(
                Sum(F("variants__stock_quantity") - F("variants__reserved_quantity")),
                Value(0),
                output_field=IntegerField(),
            )
        )

    @admin.display(description="الصورة")
    def product_image(self, obj):
        image = next((image for image in obj.images.all() if image.is_primary), None)
        if image is None:
            image = next(iter(obj.images.all()), None)
        if image is None:
            return "—"
        image_url = image.image_file.url if image.image_file else image.image_url
        if not image_url:
            return "—"
        return format_html('<img src="{}" alt="" class="specor-list-image">', image_url)

    @admin.display(description="المخزون المتاح", ordering="available_stock_total")
    def available_stock(self, obj):
        return obj.available_stock_total

    def save_formset(self, request, form, formset, change):
        if formset.model is not ProductVariant:
            return super().save_formset(request, form, formset, change)

        with transaction.atomic():
            old_stock = {
                variant.pk: variant.stock_quantity
                for variant in ProductVariant.objects.filter(
                    pk__in=[item.instance.pk for item in formset.forms if item.instance.pk]
                )
            }
            instances = formset.save(commit=False)
            for deleted in formset.deleted_objects:
                deleted.delete()
            for variant in instances:
                previous_quantity = old_stock.get(variant.pk, 0)
                variant.save()
                difference = variant.stock_quantity - previous_quantity
                if difference:
                    InventoryMovement.objects.create(
                        variant=variant,
                        quantity_change=difference,
                        reason="adjustment",
                        created_by=request.user,
                        note="Stock adjusted from product administration.",
                    )
            formset.save_m2m()


@admin.register(ProductVariant)
class ProductVariantAdmin(admin.ModelAdmin):
    list_display = [
        "sku", "product", "variant_name", "formatted_price",
        "stock_quantity", "reserved_quantity", "stock_status", "is_active",
    ]
    list_filter = ["is_active", "currency", "product__category"]
    search_fields = ["sku", "product__name_en", "product__name_ar", "variant_name"]
    readonly_fields = ["reserved_quantity", "created_at"]
    list_per_page = 25
    save_on_top = True
    fieldsets = [
        ("بيانات النسخة", {
            "fields": ("product", "sku", "variant_name", "variant_attributes"),
        }),
        ("السعر والتوفر", {
            "fields": (
                "price", "compare_at_price", "currency",
                "stock_quantity", "reserved_quantity", "is_active",
            ),
        }),
        ("معلومات النظام", {
            "fields": ("created_at",),
            "classes": ["collapse"],
        }),
    ]

    class Media:
        css = {"all": ("catalog/admin.css",)}

    @admin.display(description="السعر")
    def formatted_price(self, obj):
        return format_html('<strong>{:,.2f} {}</strong>', obj.price, obj.currency)

    @admin.display(description="حالة المخزون")
    def stock_status(self, obj):
        available = obj.available_quantity
        if available <= 0:
            label, tone = "نفد المخزون", "danger"
        elif available <= 5:
            label, tone = f"منخفض · {available}", "warning"
        else:
            label, tone = f"متاح · {available}", "success"
        return format_html('<span class="specor-status {}">{}</span>', tone, label)

    def save_model(self, request, obj, form, change):
        previous_quantity = (
            ProductVariant.objects.get(pk=obj.pk).stock_quantity if change else 0
        )
        with transaction.atomic():
            super().save_model(request, obj, form, change)
            difference = obj.stock_quantity - previous_quantity
            if difference:
                InventoryMovement.objects.create(
                    variant=obj,
                    quantity_change=difference,
                    reason="adjustment",
                    created_by=request.user,
                    note="Stock adjusted from variant administration.",
                )


admin.site.site_header = "SPECOR — إدارة المتجر"
admin.site.site_title = "SPECOR Admin"
admin.site.index_title = "إدارة المنتجات والطلبات والمخزون"


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["name_ar", "name_en", "slug", "is_active", "sort_order"]
    list_editable = ["is_active", "sort_order"]
    list_filter = ["is_active"]
    search_fields = ["name_ar", "name_en", "slug"]
    prepopulated_fields = {"slug": ["name_en"]}
    ordering = ["sort_order", "name_en"]

    class Media:
        css = {"all": ("catalog/admin.css",)}


@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    list_display = ["name_ar", "name_en", "slug", "is_active"]
    list_editable = ["is_active"]
    list_filter = ["is_active"]
    search_fields = ["name_ar", "name_en", "slug"]
    prepopulated_fields = {"slug": ["name_en"]}

    class Media:
        css = {"all": ("catalog/admin.css",)}
