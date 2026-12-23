from django.contrib import admin

from .models import InventoryMovement


@admin.register(InventoryMovement)
class InventoryMovementAdmin(admin.ModelAdmin):
    list_display = ["variant", "quantity_change", "reason", "created_by", "created_at"]
    list_filter = ["reason", "created_at"]
    search_fields = ["variant__sku", "reference", "note"]
    readonly_fields = ["created_at"]
