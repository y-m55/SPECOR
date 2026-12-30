from types import SimpleNamespace

from django.test import SimpleTestCase
from rest_framework import status
from rest_framework.test import APIRequestFactory, force_authenticate

from apps.core.views import AdminSummaryView
from apps.accounts.permissions import staff_permissions_for


class AdminSummaryPermissionTests(SimpleTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()
        self.view = AdminSummaryView.as_view()

    def test_anonymous_user_cannot_access_admin_summary(self):
        response = self.view(self.factory.get("/api/admin/summary/"))

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_authenticated_non_staff_user_cannot_access_admin_summary(self):
        request = self.factory.get("/api/admin/summary/")
        force_authenticate(
            request,
            user=SimpleNamespace(is_authenticated=True, is_staff=False),
        )

        response = self.view(request)

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


class StaffRolePermissionTests(SimpleTestCase):
    def test_super_admin_has_all_permissions(self):
        user = SimpleNamespace(
            is_authenticated=True,
            is_superuser=True,
            is_staff=True,
            staff_role="SUPER_ADMIN",
        )
        self.assertIn("*", staff_permissions_for(user))

    def test_product_manager_cannot_manage_orders(self):
        user = SimpleNamespace(
            is_authenticated=True,
            is_superuser=False,
            is_staff=True,
            staff_role="PRODUCT_MANAGER",
        )
        permissions = staff_permissions_for(user)
        self.assertIn("catalog", permissions)
        self.assertNotIn("orders", permissions)

    def test_order_manager_cannot_manage_catalog_mutations(self):
        user = SimpleNamespace(
            is_authenticated=True,
            is_superuser=False,
            is_staff=True,
            staff_role="ORDER_MANAGER",
        )
        permissions = staff_permissions_for(user)
        self.assertIn("orders", permissions)
        self.assertNotIn("catalog", permissions)
