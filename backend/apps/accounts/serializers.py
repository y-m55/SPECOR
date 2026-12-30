from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.db.models.functions import Lower
from rest_framework import serializers

from .models import Address, AuditLog, User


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

    def validate(self, attrs):
        request = self.context["request"]
        user = authenticate(
            request=request,
            username=attrs["email"].strip().lower(),
            password=attrs["password"],
        )
        if user is None:
            raise serializers.ValidationError({"detail": "Invalid email or password."})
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

    class Meta:
        model = User
        fields = [
            "id", "email", "first_name", "last_name", "phone", "is_active",
            "is_email_verified", "date_joined", "order_count", "total_spent",
        ]
        read_only_fields = ["id", "email", "date_joined", "is_email_verified", "order_count", "total_spent"]

    def get_order_count(self, user):
        return user.orders.count()

    def get_total_spent(self, user):
        from django.db.models import Sum
        return user.orders.filter(status__in=["confirmed", "processing", "shipped", "delivered"]).aggregate(
            total=Sum("total")
        )["total"] or 0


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
