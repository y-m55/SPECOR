from django.contrib.auth import login, logout
from django.contrib.auth import get_user_model
from django.contrib.sessions.models import Session
from django.core.mail import send_mail
from django.conf import settings
from django.utils import timezone
from django.utils.crypto import get_random_string
import pyotp
import qrcode
from io import BytesIO
import base64
import hashlib
import secrets
from django.utils.decorators import method_decorator
from django.middleware.csrf import get_token
from django.views.decorators.csrf import csrf_protect
from rest_framework import permissions, status
from rest_framework.generics import ListCreateAPIView, RetrieveUpdateDestroyAPIView
from rest_framework.throttling import ScopedRateThrottle
from django.db.models.functions import Lower
from apps.accounts.permissions import HasSpecorPermission
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import AccountToken, AuditLog, LoginHistory, RecoveryCode
from .serializers import (
    AddressSerializer,
    AuditLogSerializer,
    CustomerAdminSerializer,
    LoginSerializer,
    ProfileUpdateSerializer,
    RegisterSerializer,
    UserSerializer,
)
from .models import Address


def _client_ip(request):
    return request.META.get("REMOTE_ADDR")


class CSRFView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def get(self, request):
        return Response({"csrfToken": get_token(request)})


@method_decorator(csrf_protect, name="dispatch")
class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        login(request, user, backend="django.contrib.auth.backends.ModelBackend")
        LoginHistory.objects.create(
            user=user,
            attempted_email=user.email,
            event_type="login_success",
            ip_address=_client_ip(request),
            user_agent=request.META.get("HTTP_USER_AGENT", "")[:1000],
        )
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


@method_decorator(csrf_protect, name="dispatch")
class LoginView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "login"

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={"request": request})
        if not serializer.is_valid():
            email = request.data.get("email", "")
            LoginHistory.objects.create(
                attempted_email=str(email)[:254],
                event_type="login_failed",
                ip_address=_client_ip(request),
                user_agent=request.META.get("HTTP_USER_AGENT", "")[:1000],
                failure_reason="Invalid credentials",
            )
            detail = serializer.errors
            if isinstance(detail, dict) and "detail" in detail:
                detail_value = detail["detail"]
                if isinstance(detail_value, list):
                    detail_value = detail_value[0] if detail_value else "Invalid email or password."
                return Response({"detail": str(detail_value)}, status=status.HTTP_400_BAD_REQUEST)
            return Response({"detail": "Invalid email or password."}, status=status.HTTP_400_BAD_REQUEST)
        user = serializer.validated_data["user"]
        login(request, user)
        LoginHistory.objects.create(
            user=user,
            attempted_email=user.email,
            event_type="login_success",
            ip_address=_client_ip(request),
            user_agent=request.META.get("HTTP_USER_AGENT", "")[:1000],
        )
        return Response(UserSerializer(user).data)


@method_decorator(csrf_protect, name="dispatch")
class LogoutView(APIView):
    def post(self, request):
        if request.user.is_authenticated:
            LoginHistory.objects.create(
                user=request.user,
                attempted_email=request.user.email,
                event_type="logout",
                ip_address=_client_ip(request),
                user_agent=request.META.get("HTTP_USER_AGENT", "")[:1000],
            )
        logout(request)
        return Response(status=status.HTTP_204_NO_CONTENT)


class EmailVerificationRequestView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "login"

    def post(self, request):
        if request.user.is_email_verified:
            return Response({"detail": "Email is already verified."})
        token = get_random_string(48)
        AccountToken.objects.filter(
            user=request.user,
            token_type="email_verification",
            used_at__isnull=True,
        ).update(used_at=timezone.now())
        AccountToken.objects.create(
            user=request.user,
            token_type="email_verification",
            token=token,
            expires_at=timezone.now() + timezone.timedelta(hours=24),
        )
        frontend = getattr(settings, "FRONTEND_ORIGIN", "http://127.0.0.1:5173").split(",")[0].strip()
        send_mail(
            "Verify your SPECOR email",
            f"Verification token: {token}\nVerify at: {frontend}/verify-email?token={token}",
            getattr(settings, "DEFAULT_FROM_EMAIL", "no-reply@specor.local"),
            [request.user.email],
            fail_silently=False,
        )
        return Response({"detail": "Verification email sent."})


@method_decorator(csrf_protect, name="dispatch")
class EmailVerificationConfirmView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        token_value = str(request.data.get("token", "")).strip()
        account_token = AccountToken.objects.select_related("user").filter(
            token=token_value,
            token_type="email_verification",
            used_at__isnull=True,
            expires_at__gt=timezone.now(),
        ).first()
        if not account_token:
            return Response({"detail": "Invalid or expired verification token."}, status=status.HTTP_400_BAD_REQUEST)
        account_token.user.is_email_verified = True
        account_token.user.save(update_fields=["is_email_verified"])
        account_token.used_at = timezone.now()
        account_token.save(update_fields=["used_at"])
        return Response({"detail": "Email verified."})


@method_decorator(csrf_protect, name="dispatch")
class PasswordResetRequestView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "login"

    def post(self, request):
        email = str(request.data.get("email", "")).strip().lower()
        user = get_user_model().objects.filter(email__iexact=email).first()
        if user:
            token = get_random_string(48)
            AccountToken.objects.filter(
                user=user,
                token_type="password_reset",
                used_at__isnull=True,
            ).update(used_at=timezone.now())
            AccountToken.objects.create(
                user=user,
                token_type="password_reset",
                token=token,
                expires_at=timezone.now() + timezone.timedelta(hours=1),
            )
            frontend = getattr(settings, "FRONTEND_ORIGIN", "http://127.0.0.1:5173").split(",")[0].strip()
            send_mail(
                "Reset your SPECOR password",
                f"Password reset token: {token}\nReset at: {frontend}/reset-password?token={token}",
                getattr(settings, "DEFAULT_FROM_EMAIL", "no-reply@specor.local"),
                [user.email],
                fail_silently=False,
            )
        return Response({"detail": "If the account exists, reset instructions were sent."})


@method_decorator(csrf_protect, name="dispatch")
class PasswordResetConfirmView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        token_value = str(request.data.get("token", "")).strip()
        password = str(request.data.get("password", ""))
        account_token = AccountToken.objects.select_related("user").filter(
            token=token_value,
            token_type="password_reset",
            used_at__isnull=True,
            expires_at__gt=timezone.now(),
        ).first()
        if not account_token:
            return Response({"detail": "Invalid or expired reset token."}, status=status.HTTP_400_BAD_REQUEST)
        if len(password) < 10:
            return Response({"detail": "Password must be at least 10 characters."}, status=status.HTTP_400_BAD_REQUEST)
        account_token.user.set_password(password)
        account_token.user.save(update_fields=["password"])
        account_token.used_at = timezone.now()
        account_token.save(update_fields=["used_at"])
        user_id = str(account_token.user.id)
        for session in Session.objects.all():
            try:
                data = session.get_decoded()
            except Exception:
                continue
            if str(data.get("_auth_user_id")) == user_id:
                session.delete()
        return Response({"detail": "Password reset successfully."})


@method_decorator(csrf_protect, name="dispatch")
class SessionListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user_id = str(request.user.id)
        current_key = request.session.session_key
        sessions = []
        for session in Session.objects.all():
            try:
                data = session.get_decoded()
            except Exception:
                continue
            if str(data.get("_auth_user_id")) == user_id:
                sessions.append({
                    "session_key": session.session_key,
                    "is_current": session.session_key == current_key,
                    "expires": session.expire_date,
                })
        return Response({"sessions": sessions})


@method_decorator(csrf_protect, name="dispatch")
class LogoutAllSessionsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user_id = str(request.user.id)
        for session in Session.objects.all():
            try:
                data = session.get_decoded()
            except Exception:
                continue
            if str(data.get("_auth_user_id")) == user_id:
                session.delete()
        LoginHistory.objects.create(
            user=request.user,
            attempted_email=request.user.email,
            event_type="logout",
            ip_address=_client_ip(request),
            user_agent=request.META.get("HTTP_USER_AGENT", "")[:1000],
            failure_reason="Logout all sessions",
        )
        return Response({"detail": "All sessions signed out."})


@method_decorator(csrf_protect, name="dispatch")
class MfaSetupView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request):
        if not request.user.mfa_secret:
            request.user.mfa_secret = pyotp.random_base32()
            request.user.save(update_fields=["mfa_secret"])
        totp = pyotp.TOTP(request.user.mfa_secret)
        provisioning_uri = totp.provisioning_uri(name=request.user.email, issuer_name="SPECOR")
        qr = qrcode.make(provisioning_uri)
        buffer = BytesIO()
        qr.save(buffer, format="PNG")
        qr_data_uri = "data:image/png;base64," + base64.b64encode(buffer.getvalue()).decode("ascii")
        return Response({
            "secret": request.user.mfa_secret,
            "otpauth_uri": provisioning_uri,
            "qr_image": qr_data_uri,
            "enabled": request.user.mfa_enabled,
        })


@method_decorator(csrf_protect, name="dispatch")
class MfaEnableView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request):
        code = str(request.data.get("code", "")).strip()
        if not request.user.mfa_secret:
            return Response({"detail": "MFA setup is required first."}, status=status.HTTP_400_BAD_REQUEST)
        if not pyotp.TOTP(request.user.mfa_secret).verify(code, valid_window=1):
            return Response({"detail": "Invalid MFA code."}, status=status.HTTP_400_BAD_REQUEST)
        request.user.mfa_enabled = True
        request.user.save(update_fields=["mfa_enabled"])
        RecoveryCode.objects.filter(user=request.user, used_at__isnull=True).delete()
        recovery_codes = []
        for _ in range(10):
            plain_code = secrets.token_hex(5).upper()
            RecoveryCode.objects.create(
                user=request.user,
                code_hash=hashlib.sha256(plain_code.encode("utf-8")).hexdigest(),
            )
            recovery_codes.append(plain_code)
        return Response({"detail": "MFA enabled.", "enabled": True, "recovery_codes": recovery_codes})


@method_decorator(csrf_protect, name="dispatch")
class MfaDisableView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request):
        code = str(request.data.get("code", "")).strip()
        if not request.user.mfa_enabled:
            return Response({"detail": "MFA is already disabled."})
        if not pyotp.TOTP(request.user.mfa_secret).verify(code, valid_window=1):
            return Response({"detail": "Invalid MFA code."}, status=status.HTTP_400_BAD_REQUEST)
        request.user.mfa_enabled = False
        request.user.mfa_secret = ""
        request.user.save(update_fields=["mfa_enabled", "mfa_secret"])
        RecoveryCode.objects.filter(user=request.user).delete()
        return Response({"detail": "MFA disabled.", "enabled": False})


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        serializer = ProfileUpdateSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(UserSerializer(request.user).data)


class AddressListCreateView(ListCreateAPIView):
    serializer_class = AddressSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user).order_by("-is_default", "-created_at")

    def perform_create(self, serializer):
        if serializer.validated_data.get("is_default"):
            Address.objects.filter(user=self.request.user, is_default=True).update(is_default=False)
        serializer.save(user=self.request.user)


class AddressDetailView(RetrieveUpdateDestroyAPIView):
    serializer_class = AddressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)

    def perform_update(self, serializer):
        if serializer.validated_data.get("is_default"):
            Address.objects.filter(user=self.request.user, is_default=True).exclude(pk=self.get_object().pk).update(is_default=False)
        serializer.save()


class CustomerAdminListView(ListCreateAPIView):
    serializer_class = CustomerAdminSerializer
    permission_classes = [HasSpecorPermission]
    specor_permission = "customers"
    pagination_class = None

    def get_queryset(self):
        queryset = get_user_model().objects.filter(is_staff=False).order_by("-date_joined")
        search = str(self.request.query_params.get("search", "")).strip()
        if search:
            queryset = queryset.filter(email__icontains=search)
        return queryset

    def create(self, request, *args, **kwargs):
        return Response({"detail": "Create customers through the public registration endpoint."}, status=status.HTTP_405_METHOD_NOT_ALLOWED)


class CustomerAdminDetailView(RetrieveUpdateDestroyAPIView):
    serializer_class = CustomerAdminSerializer
    permission_classes = [HasSpecorPermission]
    specor_permission = "customers"

    def get_queryset(self):
        return get_user_model().objects.filter(is_staff=False)


class AuditLogListView(ListCreateAPIView):
    serializer_class = AuditLogSerializer
    permission_classes = [HasSpecorPermission]
    specor_permission = "audit"
    pagination_class = None

    def get_queryset(self):
        return AuditLog.objects.select_related("actor").all()

    def create(self, request, *args, **kwargs):
        return Response({"detail": "Audit logs are read-only."}, status=status.HTTP_405_METHOD_NOT_ALLOWED)
