from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin
from django.utils.html import format_html

from .models import Address, LoginHistory, User


@admin.register(User)
class UserAdmin(DjangoUserAdmin):
    ordering = ["email"]
    list_display = ["email", "full_name", "role_badge", "active_badge", "is_email_verified", "date_joined"]
    list_filter = ["is_staff", "is_superuser", "is_active", "staff_role", "is_email_verified", "date_joined"]
    search_fields = ["email", "first_name", "last_name"]
    date_hierarchy = "date_joined"
    list_per_page = 25
    class Media:
        css = {"all": ("catalog/admin.css",)}

    @admin.display(description="الاسم")
    def full_name(self, obj):
        name = " ".join(part for part in [obj.first_name, obj.last_name] if part)
        return name or "—"

    @admin.display(description="الدور")
    def role_badge(self, obj):
        if obj.is_superuser:
            label, tone = "مدير عام", "danger"
        elif obj.is_staff:
            label, tone = dict(obj.STAFF_ROLES).get(obj.staff_role, "موظف"), "violet"
        else:
            label, tone = "عميل", "neutral"
        return format_html('<span class="specor-status {}">{}</span>', tone, label)

    @admin.display(description="الحالة")
    def active_badge(self, obj):
        if obj.is_active:
            return format_html('<span class="specor-status success">نشط</span>')
        return format_html('<span class="specor-status danger">موقوف</span>')
    fieldsets = (
        (None, {"fields": ("email", "password")}),
        ("Personal info", {"fields": ("first_name", "last_name", "phone")}),
        ("Permissions", {"fields": ("is_active", "is_email_verified", "is_staff", "staff_role", "is_superuser", "groups", "user_permissions")}),
        ("Important dates", {"fields": ("last_login", "date_joined")}),
    )
    add_fieldsets = (
        (None, {"classes": ("wide",), "fields": ("email", "password1", "password2", "is_staff", "is_active")}),
    )
    filter_horizontal = ["groups", "user_permissions"]

@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ["recipient_name", "user", "country", "city", "is_default", "created_at"]
    list_filter = ["country", "city", "is_default", "created_at"]
    search_fields = ["recipient_name", "phone", "street_address", "user__email"]
    date_hierarchy = "created_at"
    list_per_page = 25

    class Media:
        css = {"all": ("catalog/admin.css",)}


@admin.register(LoginHistory)
class LoginHistoryAdmin(admin.ModelAdmin):
    list_display = ["attempted_email", "event_badge", "ip_address", "created_at"]
    list_filter = ["event_type", "created_at"]
    search_fields = ["attempted_email", "ip_address", "user__email"]
    readonly_fields = [
        "user", "attempted_email", "event_type", "ip_address",
        "user_agent", "failure_reason", "created_at",
    ]
    date_hierarchy = "created_at"
    list_per_page = 30

    class Media:
        css = {"all": ("catalog/admin.css",)}

    @admin.display(description="الحدث")
    def event_badge(self, obj):
        labels = {"login_success": "دخول ناجح", "login_failed": "دخول فاشل", "logout": "خروج"}
        tones = {"login_success": "success", "login_failed": "danger", "logout": "neutral"}
        return format_html(
            '<span class="specor-status {}">{}</span>',
            tones.get(obj.event_type, "neutral"),
            labels.get(obj.event_type, obj.event_type),
        )

    def has_add_permission(self, request):
        return False
