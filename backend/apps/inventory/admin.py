from django.contrib import admin
from django.utils.html import format_html

from .models import InventoryMovement


@admin.register(InventoryMovement)
class InventoryMovementAdmin(admin.ModelAdmin):
    list_display = [
        "variant", "movement_amount", "reason_badge",
        "reference", "created_by", "created_at",
    ]
    list_filter = ["reason", "created_at", "variant__product__category"]
    search_fields = ["variant__sku", "reference", "note"]
    readonly_fields = ["variant", "quantity_change", "reason", "reference", "created_by", "note", "created_at"]
    date_hierarchy = "created_at"
    list_per_page = 30

    class Media:
        css = {"all": ("catalog/admin.css",)}

    @admin.display(description="التغيير")
    def movement_amount(self, obj):
        tone = "success" if obj.quantity_change > 0 else "danger"
        prefix = "+" if obj.quantity_change > 0 else ""
        return format_html(
            '<span class="specor-status {}">{}{:d}</span>',
            tone,
            prefix,
            obj.quantity_change,
        )

    @admin.display(description="السبب")
    def reason_badge(self, obj):
        labels = {
            "restock": "توريد", "sale": "بيع", "return": "إرجاع",
            "adjustment": "تعديل", "reservation": "حجز", "release": "إلغاء حجز",
        }
        return format_html(
            '<span class="specor-status neutral">{}</span>',
            labels.get(obj.reason, obj.reason),
        )

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
