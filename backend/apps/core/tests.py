from types import SimpleNamespace

from django.test import SimpleTestCase
from rest_framework import status
from rest_framework.test import APIRequestFactory, force_authenticate

from apps.core.views import AdminSummaryView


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
