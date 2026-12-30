from rest_framework.permissions import BasePermission


ROLE_PERMISSION_MAP = {
    "SUPER_ADMIN": {"*"},
    "ADMIN": {"catalog", "orders", "inventory", "customers", "promotions", "cms", "reports", "settings", "audit"},
    "PRODUCT_MANAGER": {"catalog", "inventory", "promotions", "cms", "reports"},
    "ORDER_MANAGER": {"orders", "inventory", "customers", "reports"},
    "INVENTORY_MANAGER": {"inventory", "catalog", "reports"},
    "CUSTOMER_SUPPORT": {"orders", "customers", "reports"},
}


def staff_permissions_for(user):
    if not getattr(user, "is_authenticated", False):
        return set()
    if getattr(user, "is_superuser", False):
        return {"*"}
    role = getattr(user, "staff_role", "")
    if role:
        return set(ROLE_PERMISSION_MAP.get(role, set()))
    if getattr(user, "is_staff", False):
        return set(ROLE_PERMISSION_MAP["ADMIN"])
    return set()


class HasSpecorPermission(BasePermission):
    required_permission = None

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        required = getattr(view, "specor_permission", self.required_permission)
        permissions = staff_permissions_for(request.user)
        return "*" in permissions or (required in permissions)
