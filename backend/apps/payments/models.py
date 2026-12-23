from django.db import models


class Payment(models.Model):
    STATUSES = [
        ("pending", "Pending"), ("succeeded", "Succeeded"),
        ("failed", "Failed"), ("refunded", "Refunded"),
    ]

    order = models.ForeignKey("orders.Order", on_delete=models.PROTECT, related_name="payments")
    provider = models.CharField(max_length=80)
    provider_reference = models.CharField(max_length=180, unique=True, null=True, blank=True)
    idempotency_key = models.CharField(max_length=180, blank=True, null=True)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=3)
    status = models.CharField(max_length=16, choices=STATUSES, default="pending")
    failure_reason = models.CharField(max_length=255, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "payments"
        indexes = [models.Index(fields=["order", "-created_at"], name="payments_order_created_idx")]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(status__in=["pending", "succeeded", "failed", "refunded"]),
                name="payments_status_valid",
            ),
            models.UniqueConstraint(
                fields=["provider", "idempotency_key"], name="payments_provider_idem_unique"
            ),
            models.CheckConstraint(condition=models.Q(amount__gte=0), name="payments_amount_nonnegative"),
        ]
