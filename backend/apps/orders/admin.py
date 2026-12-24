from django.contrib import admin
from django.core.exceptions import ValidationError
from django.db import transaction
from django import forms
from django.utils.html import format_html

from apps.catalog.models import ProductVariant
from apps.inventory.models import InventoryMovement

from .models import Order, OrderItem


class OrderAdminForm(forms.ModelForm):
    class Meta:
        model = Order
        fields = "__all__"

    def clean_status(self):
        status_value = self.cleaned_data["status"]
        if not self.instance.pk:
            return status_value
        current_status = self.instance.status
        allowed_transitions = {
            "pending": {"pending", "confirmed", "cancelled"},
            "confirmed": {"confirmed", "processing", "cancelled"},
            "processing": {"processing", "shipped", "cancelled"},
            "shipped": {"shipped", "delivered"},
            "delivered": {"delivered"},
            "cancelled": {"cancelled"},
        }
        if status_value not in allowed_transitions.get(current_status, {current_status}):
            raise ValidationError("This order status transition is not allowed.")
        return status_value


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    can_delete = False
    readonly_fields = [
        "product_name", "sku", "variant_name",
        "unit_price", "quantity", "line_total",
    ]


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    form = OrderAdminForm
    list_display = [
        "order_number", "customer", "status_badge",
        "payment_badge", "total", "item_count", "created_at",
    ]
    list_filter = ["status", "payment_method", "currency", "created_at"]
    search_fields = ["order_number", "user__email", "shipping_name"]
    inlines = [OrderItemInline]
    list_per_page = 25
    save_on_top = True
    date_hierarchy = "created_at"
    actions = ["mark_processing", "mark_shipped", "mark_delivered"]
    readonly_fields = [
        "order_number", "user", "payment_method", "currency", "subtotal",
        "shipping_cost", "tax", "discount", "total", "shipping_name",
        "shipping_phone", "shipping_country", "shipping_city",
        "shipping_area", "shipping_address", "shipping_notes",
        "created_at", "updated_at",
    ]
    fieldsets = [
        ("بيانات الطلب", {
            "fields": (
                "order_number", "user", "status", "payment_method",
                "currency", "created_at", "updated_at",
            ),
        }),
        ("المبالغ", {
            "fields": ("subtotal", "shipping_cost", "tax", "discount", "total"),
        }),
        ("عنوان الشحن", {
            "fields": (
                "shipping_name", "shipping_phone", "shipping_country",
                "shipping_city", "shipping_area", "shipping_address", "shipping_notes",
            ),
        }),
    ]

    class Media:
        css = {"all": ("catalog/admin.css",)}

    @admin.display(description="العميل")
    def customer(self, obj):
        name = obj.shipping_name or (obj.user.email if obj.user else "ضيف")
        return format_html('<strong>{}</strong><br><small>{}</small>', name, obj.shipping_phone)

    @admin.display(description="الحالة")
    def status_badge(self, obj):
        labels = {
            "pending": "بانتظار التأكيد", "confirmed": "مؤكد",
            "processing": "قيد التجهيز", "shipped": "تم الشحن",
            "delivered": "تم التسليم", "cancelled": "ملغي",
        }
        tones = {
            "pending": "warning", "confirmed": "neutral",
            "processing": "violet", "shipped": "blue",
            "delivered": "success", "cancelled": "danger",
        }
        return format_html(
            '<span class="specor-status {}">{}</span>',
            tones.get(obj.status, "neutral"),
            labels.get(obj.status, obj.status),
        )

    @admin.display(description="الدفع")
    def payment_badge(self, obj):
        return format_html(
            '<span class="specor-status neutral">الدفع عند الاستلام</span>'
        )

    @admin.display(description="عدد الأصناف")
    def item_count(self, obj):
        count = sum(item.quantity for item in obj.items.all())
        return f"{count} قطعة"

    @admin.action(description="تحديد الطلبات المحددة كقيد التجهيز")
    def mark_processing(self, request, queryset):
        changed = queryset.filter(status="confirmed").update(status="processing")
        self.message_user(request, f"تم تحديث {changed} طلباً إلى قيد التجهيز.")

    @admin.action(description="تحديد الطلبات المحددة كتم الشحن")
    def mark_shipped(self, request, queryset):
        changed = queryset.filter(status="processing").update(status="shipped")
        self.message_user(request, f"تم تحديث {changed} طلباً إلى تم الشحن.")

    @admin.action(description="تحديد الطلبات المحددة كتم التسليم")
    def mark_delivered(self, request, queryset):
        changed = queryset.filter(status="shipped").update(status="delivered")
        self.message_user(request, f"تم تحديث {changed} طلباً إلى تم التسليم.")

    def save_model(self, request, obj, form, change):
        old_status = Order.objects.get(pk=obj.pk).status if change else None
        if obj.status == "cancelled" and old_status and old_status != "cancelled":
            with transaction.atomic():
                locked_order = Order.objects.select_for_update().get(pk=obj.pk)
                if locked_order.status != old_status:
                    raise ValidationError("This order changed while you were editing it. Reload and retry.")
                items = OrderItem.objects.filter(order=obj).exclude(variant__isnull=True)
                variant_ids = list(items.values_list("variant_id", flat=True).distinct())
                variants = {
                    variant.pk: variant
                    for variant in ProductVariant.objects.select_for_update().filter(pk__in=variant_ids)
                }
                for item in items:
                    variant = variants.get(item.variant_id)
                    if variant is None:
                        continue
                    variant.stock_quantity += item.quantity
                    variant.save(update_fields=["stock_quantity"])
                    InventoryMovement.objects.create(
                        variant=variant,
                        quantity_change=item.quantity,
                        reason="return",
                        reference=obj.order_number,
                        created_by=request.user,
                        note="Stock returned after order cancellation.",
                    )
                super().save_model(request, obj, form, change)
            return

        super().save_model(request, obj, form, change)
