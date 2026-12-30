from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.db.models.functions import Lower
from rest_framework import serializers
import pyotp
import hashlib
from django.utils import timezone

from .models import Address, AuditLog, RecoveryCode, User


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=10, trim_whitespace=False)

    class Meta:
        model = User
        fields = ["email", "password", "first_name", "last_name", "phone"]

    def validate_email(self, value):
        normalized = value.strip().lower()
        if User.objects.annotate(email_lower=Lower("email")).filter(email_lower=normalized).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return normalized

    def validate_password(self, value):
        user = User(email=self.initial_data.get("email", ""))
        validate_password(value, user=user)
        return value

    def create(self, validated_data):
        password = validated_data.pop("password")
        return User.objects.create_user(password=password, **validated_data)


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    mfa_code = serializers.CharField(write_only=True, required=False, allow_blank=True)

    def validate(self, attrs):
        request = self.context["request"]
        user = authenticate(
            request=request,
            username=attrs["email"].strip().lower(),
            password=attrs["password"],
        )
        if user is None:
            raise serializers.ValidationError({"detail": "Invalid email or password."})
        if user.is_staff and user.mfa_enabled:
            code = attrs.get("mfa_code", "").strip()
            if not code:
                raise serializers.ValidationError({"mfa_required": "MFA code is required."})
            totp_valid = pyotp.TOTP(user.mfa_secret).verify(code, valid_window=1)
            code_hash = hashlib.sha256(code.upper().encode("utf-8")).hexdigest()
            recovery = RecoveryCode.objects.filter(
                user=user,
                code_hash=code_hash,
                used_at__isnull=True,
            ).first()
            if not totp_valid and not recovery:
                raise serializers.ValidationError({"detail": "Invalid MFA code."})
            if recovery:
                recovery.used_at = timezone.now()
                recovery.save(update_fields=["used_at"])
        attrs["user"] = user
        return attrs


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id", "email", "first_name", "last_name", "phone", "date_joined",
            "is_staff", "staff_role", "is_email_verified",
        ]
        read_only_fields = fields


class ProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["first_name", "last_name", "phone"]


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = [
            "id", "label", "recipient_name", "phone", "country",
            "city", "area", "street_address", "building_details", "is_default",
        ]


class CustomerAdminSerializer(serializers.ModelSerializer):
    order_count = serializers.SerializerMethodField()
    total_spent = serializers.SerializerMethodField()
    addresses = serializers.SerializerMethodField()
    recent_orders = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id", "email", "first_name", "last_name", "phone", "is_active",
            "is_email_verified", "date_joined", "order_count", "total_spent",
            "addresses", "recent_orders",
        ]
        read_only_fields = [
            "id", "email", "date_joined", "is_email_verified", "order_count",
            "total_spent", "addresses", "recent_orders",
        ]

    def get_order_count(self, user):
        return user.orders.count()

    def get_total_spent(self, user):
        from django.db.models import Sum
        return user.orders.filter(status__in=["confirmed", "processing", "shipped", "delivered"]).aggregate(
            total=Sum("total")
        )["total"] or 0

    def get_addresses(self, user):
        return [
            {
                "id": address.id,
                "label": address.label,
                "recipient_name": address.recipient_name,
                "phone": address.phone,
                "country": address.country,
                "city": address.city,
                "area": address.area,
                "street_address": address.street_address,
                "is_default": address.is_default,
            }
            for address in user.addresses.all().order_by("-is_default", "-created_at")
        ]

    def get_recent_orders(self, user):
        return [
            {
                "id": order.id,
                "order_number": order.order_number,
                "status": order.status,
                "total": str(order.total),
                "created_at": order.created_at,
            }
            for order in user.orders.all().order_by("-created_at")[:10]
        ]


class AuditLogSerializer(serializers.ModelSerializer):
    actor_email = serializers.CharField(source="actor.email", read_only=True, allow_null=True)

    class Meta:
        model = AuditLog
        fields = [
            "id", "actor", "actor_email", "action", "entity_type", "entity_id",
            "previous_values", "new_values", "ip_address", "success", "detail",
            "created_at",
        ]
        read_only_fields = fields
