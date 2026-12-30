from rest_framework import serializers

from .models import Coupon, Order, OrderItem, OrderReturn


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = [
            "id", "product_name", "sku", "variant_name", "unit_price",
            "quantity", "line_total",
        ]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            "id", "order_number", "status", "payment_method", "currency",
            "subtotal", "shipping_cost", "tax", "discount", "total",
            "shipping_name", "shipping_phone", "shipping_country",
            "shipping_city", "shipping_area", "shipping_address",
            "shipping_notes", "items", "created_at",
        ]
        read_only_fields = fields


class CheckoutSerializer(serializers.Serializer):
    shipping_name = serializers.CharField(max_length=200)
    shipping_phone = serializers.CharField(max_length=32)
    shipping_country = serializers.CharField(max_length=100)
    shipping_city = serializers.CharField(max_length=120)
    shipping_area = serializers.CharField(max_length=160, required=False, allow_blank=True)
    shipping_address = serializers.CharField()
    shipping_notes = serializers.CharField(required=False, allow_blank=True)
    payment_method = serializers.ChoiceField(
        choices=["cash_on_delivery"], default="cash_on_delivery"
    )
    coupon_code = serializers.CharField(required=False, allow_blank=True, max_length=50)


class AdminOrderStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=[item[0] for item in Order.STATUSES])


class OrderReturnSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderReturn
        fields = [
            "id", "order", "requested_by", "status", "reason",
            "refund_amount", "admin_note", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "requested_by", "created_at", "updated_at"]


class CouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = [
            "id", "code", "discount_type", "discount_value", "minimum_order",
            "maximum_discount", "usage_limit", "usage_count", "starts_at",
            "ends_at", "is_active", "created_at",
        ]
