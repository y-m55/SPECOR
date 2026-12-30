from django.urls import path

from .views import (
    AddressDetailView,
    AddressListCreateView,
    AuditLogListView,
    CSRFView,
    CustomerAdminDetailView,
    CustomerAdminListView,
    EmailVerificationConfirmView,
    EmailVerificationRequestView,
    LoginView,
    LogoutView,
    LogoutAllSessionsView,
    MeView,
    PasswordResetConfirmView,
    PasswordResetRequestView,
    RegisterView,
    SessionListView,
)

urlpatterns = [
    path("csrf/", CSRFView.as_view(), name="csrf"),
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", LoginView.as_view(), name="login"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("logout-all/", LogoutAllSessionsView.as_view(), name="logout-all"),
    path("sessions/", SessionListView.as_view(), name="sessions"),
    path("verify-email/request/", EmailVerificationRequestView.as_view(), name="verify-email-request"),
    path("verify-email/confirm/", EmailVerificationConfirmView.as_view(), name="verify-email-confirm"),
    path("password-reset/request/", PasswordResetRequestView.as_view(), name="password-reset-request"),
    path("password-reset/confirm/", PasswordResetConfirmView.as_view(), name="password-reset-confirm"),
    path("me/", MeView.as_view(), name="me"),
    path("addresses/", AddressListCreateView.as_view(), name="address-list"),
    path("addresses/<int:pk>/", AddressDetailView.as_view(), name="address-detail"),
    path("admin/customers/", CustomerAdminListView.as_view(), name="admin-customers"),
    path("admin/customers/<int:pk>/", CustomerAdminDetailView.as_view(), name="admin-customer-detail"),
    path("admin/audit/", AuditLogListView.as_view(), name="admin-audit"),
]
