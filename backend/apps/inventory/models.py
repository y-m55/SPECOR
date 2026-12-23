from django.conf import settings
from django.db import models


class InventoryMovement(models.Model):
    REASONS = [
        ("restock", "Restock"), ("sale", "Sale"), ("return", "Return"),
        ("adjustment", "Adjustment"), ("reservation", "Reservation"), ("release", "Release"),
    ]

    variant = models.ForeignKey(
        "catalog.ProductVariant", on_delete=models.PROTECT, related_name="inventory_movements"
    )
    quantity_change = models.IntegerField()
    reason = models.CharField(max_length=24, choices=REASONS)
    reference = models.CharField(max_length=120, blank=True, null=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True
    )
    note = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "inventory_movements"
        indexes = [
            models.Index(fields=["variant", "-created_at"], name="inventory_variant_created_idx")
        ]
        constraints = [
            models.CheckConstraint(condition=~models.Q(quantity_change=0), name="inventory_nonzero"),
            models.CheckConstraint(
                condition=models.Q(reason__in=["restock", "sale", "return", "adjustment", "reservation", "release"]),
                name="inventory_reason_valid",
            ),
        ]
