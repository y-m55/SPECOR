from django.test import TestCase

# Create your tests here.
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient, APITestCase


class AccountApiTests(APITestCase):
    def test_registration_requires_csrf_and_creates_authenticated_session(self):
        client = APIClient(enforce_csrf_checks=True)
        csrf_response = client.get("/api/auth/csrf/")
        token = csrf_response.data["csrfToken"]

        response = client.post(
            "/api/auth/register/",
            {
                "email": "new-customer@example.com",
                "password": "Long-enough-test-password-23",
                "first_name": "New",
            },
            format="json",
            HTTP_X_CSRFTOKEN=token,
        )

        self.assertEqual(response.status_code, 201)
        self.assertTrue(client.session)
        self.assertEqual(get_user_model().objects.count(), 1)
        self.assertEqual(response.data["email"], "new-customer@example.com")
        self.assertNotIn("password", response.data)

    def test_registration_rejects_duplicate_case_insensitive_email(self):
        get_user_model().objects.create_user(
            email="customer@example.com", password="Long-enough-test-password-23"
        )
        response = self.client.post(
            "/api/auth/register/",
            {
                "email": "CUSTOMER@example.com",
                "password": "Another-long-password-24",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(get_user_model().objects.count(), 1)

    def test_me_requires_authentication(self):
        response = self.client.get("/api/auth/me/")

        self.assertEqual(response.status_code, 403)
