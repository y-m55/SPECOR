from django.conf import settings
from django.db import models


class Cart(models.Model):
    STATUS_CHOICES = [("active", "Active"), ("converted", "Converted"), ("abandoned", "Abandoned")]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="carts")
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default="active")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "carts"
        constraints = [
            models.CheckConstraint(
                condition=models.Q(status__in=["active", "converted", "abandoned"]),
                name="carts_status_valid",
            ),
            models.UniqueConstraint(
                fields=["user"], condition=models.Q(status="active"), name="carts_one_active_user"
            ),
        ]


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name="items")
    variant = models.ForeignKey(
        "catalog.ProductVariant", on_delete=models.PROTECT, related_name="cart_items"
    )
    quantity = models.PositiveIntegerField()
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "cart_items"
        constraints = [
            models.UniqueConstraint(fields=["cart", "variant"], name="cart_items_variant_unique"),
            models.CheckConstraint(condition=models.Q(quantity__gt=0), name="cart_items_quantity_gt0"),
        ]
        indexes = [models.Index(fields=["variant"], name="cart_items_variant_idx")]
