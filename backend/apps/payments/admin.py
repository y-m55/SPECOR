from django.contrib import admin

from .models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ["order", "provider", "amount", "currency", "status", "created_at"]
    list_filter = ["provider", "status", "currency"]
    search_fields = ["order__order_number", "provider_reference", "idempotency_key"]
    readonly_fields = ["created_at"]
