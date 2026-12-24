from django.contrib import admin
from django.utils.html import format_html

from .models import Review


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ["product", "user", "rating_stars", "review_status", "created_at"]
    list_filter = ["status", "rating", "created_at"]
    search_fields = ["product__name_en", "product__name_ar", "user__email", "title"]
    list_per_page = 25
    date_hierarchy = "created_at"
    actions = ["approve_reviews", "reject_reviews"]

    class Media:
        css = {"all": ("catalog/admin.css",)}

    @admin.display(description="التقييم")
    def rating_stars(self, obj):
        filled = "★" * obj.rating
        empty = "☆" * (5 - obj.rating)
        return format_html('<span class="specor-rating">{}{}</span> {} / 5', filled, empty, obj.rating)

    @admin.display(description="الحالة")
    def review_status(self, obj):
        labels = {"pending": "بانتظار المراجعة", "approved": "معتمد", "rejected": "مرفوض"}
        tones = {"pending": "warning", "approved": "success", "rejected": "danger"}
        return format_html(
            '<span class="specor-status {}">{}</span>',
            tones.get(obj.status, "neutral"),
            labels.get(obj.status, obj.status),
        )

    @admin.action(description="اعتماد التقييمات المحددة")
    def approve_reviews(self, request, queryset):
        updated = queryset.update(status="approved")
        self.message_user(request, f"تم اعتماد {updated} تقييم.")

    @admin.action(description="رفض التقييمات المحددة")
    def reject_reviews(self, request, queryset):
        updated = queryset.update(status="rejected")
        self.message_user(request, f"تم رفض {updated} تقييم.")
