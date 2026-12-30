from django.conf import settings
from django.db import models


class Order(models.Model):
    STATUSES = [
        ("pending", "Pending"), ("confirmed", "Confirmed"), ("processing", "Processing"),
        ("shipped", "Shipped"), ("delivered", "Delivered"), ("cancelled", "Cancelled"),
    ]

    order_number = models.CharField(max_length=40, unique=True)
    idempotency_key = models.CharField(max_length=100, unique=True, null=True, blank=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="orders"
    )
    status = models.CharField(max_length=20, choices=STATUSES, default="pending")
    payment_method = models.CharField(
        max_length=32,
        choices=[("cash_on_delivery", "Cash on delivery")],
        default="cash_on_delivery",
    )
    currency = models.CharField(max_length=3, default="SAR")
    subtotal = models.DecimalField(max_digits=12, decimal_places=2)
    shipping_cost = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    tax = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    discount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total = models.DecimalField(max_digits=12, decimal_places=2)
    shipping_name = models.CharField(max_length=200)
    shipping_phone = models.CharField(max_length=32)
    shipping_country = models.CharField(max_length=100)
    shipping_city = models.CharField(max_length=120)
    shipping_area = models.CharField(max_length=160, blank=True, null=True)
    shipping_address = models.TextField()
    shipping_notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "orders"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "-created_at"], name="orders_user_created_idx"),
            models.Index(fields=["status", "-created_at"], name="orders_status_created_idx"),
        ]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(status__in=["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"]),
                name="orders_status_valid",
            ),
            models.CheckConstraint(condition=models.Q(subtotal__gte=0), name="orders_subtotal_nonnegative"),
            models.CheckConstraint(condition=models.Q(shipping_cost__gte=0), name="orders_shipping_nonnegative"),
            models.CheckConstraint(condition=models.Q(tax__gte=0), name="orders_tax_nonnegative"),
            models.CheckConstraint(condition=models.Q(discount__gte=0), name="orders_discount_nonnegative"),
            models.CheckConstraint(condition=models.Q(total__gte=0), name="orders_total_nonnegative"),
        ]

    def __str__(self):
        return self.order_number


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    variant = models.ForeignKey(
        "catalog.ProductVariant", on_delete=models.SET_NULL, null=True, blank=True, related_name="order_items"
    )
    product_name = models.CharField(max_length=240)
    sku = models.CharField(max_length=100)
    variant_name = models.CharField(max_length=180, blank=True, null=True)
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)
    quantity = models.PositiveIntegerField()
    line_total = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        db_table = "order_items"
        indexes = [
            models.Index(fields=["order"], name="order_items_order_idx"),
            models.Index(fields=["variant"], name="order_items_variant_idx"),
        ]
        constraints = [
            models.CheckConstraint(condition=models.Q(unit_price__gte=0), name="order_item_price_nonnegative"),
            models.CheckConstraint(condition=models.Q(quantity__gt=0), name="order_item_quantity_gt0"),
            models.CheckConstraint(condition=models.Q(line_total__gte=0), name="order_item_total_nonnegative"),
        ]


class Coupon(models.Model):
    DISCOUNT_TYPES = [("percentage", "Percentage"), ("fixed", "Fixed amount")]

    code = models.CharField(max_length=50, unique=True)
    discount_type = models.CharField(max_length=16, choices=DISCOUNT_TYPES)
    discount_value = models.DecimalField(max_digits=12, decimal_places=2)
    minimum_order = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    maximum_discount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    usage_limit = models.PositiveIntegerField(null=True, blank=True)
    usage_count = models.PositiveIntegerField(default=0)
    starts_at = models.DateTimeField()
    ends_at = models.DateTimeField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "coupons"


class CouponProduct(models.Model):
    coupon = models.ForeignKey(Coupon, on_delete=models.CASCADE, related_name="products")
    product = models.ForeignKey("catalog.Product", on_delete=models.CASCADE)

    class Meta:
        db_table = "coupon_products"
        unique_together = [("coupon", "product")]


class CouponCategory(models.Model):
    coupon = models.ForeignKey(Coupon, on_delete=models.CASCADE, related_name="categories")
    category = models.ForeignKey("catalog.Category", on_delete=models.CASCADE)

    class Meta:
        db_table = "coupon_categories"
        unique_together = [("coupon", "category")]


class OrderReturn(models.Model):
    STATUSES = [
        ("requested", "Requested"),
        ("approved", "Approved"),
        ("rejected", "Rejected"),
        ("refunded", "Refunded"),
    ]

    order = models.ForeignKey(Order, on_delete=models.PROTECT, related_name="returns")
    requested_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="return_requests",
    )
    status = models.CharField(max_length=16, choices=STATUSES, default="requested")
    reason = models.TextField()
    refund_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    admin_note = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "order_returns"
        indexes = [
            models.Index(fields=["order", "-created_at"], name="return_order_created_idx"),
        ]
