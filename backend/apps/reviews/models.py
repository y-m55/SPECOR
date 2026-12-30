from django.conf import settings
from django.db import models


class Review(models.Model):
    STATUSES = [("pending", "Pending"), ("approved", "Approved"), ("rejected", "Rejected")]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reviews")
    product = models.ForeignKey("catalog.Product", on_delete=models.CASCADE, related_name="reviews")
    order_item = models.OneToOneField(
        "orders.OrderItem", on_delete=models.SET_NULL, null=True, blank=True, related_name="review"
    )
    rating = models.PositiveSmallIntegerField()
    title = models.CharField(max_length=180, blank=True, null=True)
    comment = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=16, choices=STATUSES, default="pending")
    moderation_note = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "reviews"
        indexes = [
            models.Index(fields=["product", "status", "-created_at"], name="reviews_product_status_idx")
        ]
        constraints = [
            models.UniqueConstraint(fields=["user", "product"], name="reviews_one_user_product"),
            models.CheckConstraint(
                condition=models.Q(status__in=["pending", "approved", "rejected"]),
                name="reviews_status_valid",
            ),
            models.CheckConstraint(
                condition=models.Q(rating__gte=1, rating__lte=5), name="reviews_rating_1_to_5"
            ),
        ]
