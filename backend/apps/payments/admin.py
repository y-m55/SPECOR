from django.contrib import admin
from django.utils.html import format_html

from .models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = [
        "order", "provider", "provider_reference",
        "payment_amount", "payment_status", "created_at",
    ]
    list_filter = ["provider", "status", "currency", "created_at"]
    search_fields = ["order__order_number", "provider_reference", "idempotency_key"]
    readonly_fields = [
        "order", "provider", "provider_reference", "idempotency_key",
        "amount", "currency", "status", "failure_reason", "created_at",
    ]
    list_per_page = 25
    date_hierarchy = "created_at"

    class Media:
        css = {"all": ("catalog/admin.css",)}

    @admin.display(description="المبلغ")
    def payment_amount(self, obj):
        return format_html('<strong>{:,.2f} {}</strong>', obj.amount, obj.currency)

    @admin.display(description="الحالة")
    def payment_status(self, obj):
        labels = {
            "pending": "قيد المعالجة", "succeeded": "ناجح",
            "failed": "فشل", "refunded": "مسترد",
        }
        tones = {
            "pending": "warning", "succeeded": "success",
            "failed": "danger", "refunded": "violet",
        }
        return format_html(
            '<span class="specor-status {}">{}</span>',
            tones.get(obj.status, "neutral"),
            labels.get(obj.status, obj.status),
        )
