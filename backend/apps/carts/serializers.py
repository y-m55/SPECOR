from rest_framework import serializers

from apps.catalog.models import ProductVariant
from apps.catalog.serializers import ProductSerializer

from .models import Cart, CartItem


class CartItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(source="variant.product", read_only=True)
    sku = serializers.CharField(source="variant.sku", read_only=True)
    variant_name = serializers.CharField(source="variant.variant_name", read_only=True)
    unit_price = serializers.DecimalField(source="variant.price", max_digits=12, decimal_places=2, read_only=True)
    available_quantity = serializers.IntegerField(source="variant.available_quantity", read_only=True)
    line_total = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = [
            "id", "variant", "sku", "variant_name", "product", "quantity",
            "unit_price", "line_total", "available_quantity", "added_at",
        ]

    def get_line_total(self, item):
        return item.variant.price * item.quantity


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    item_count = serializers.SerializerMethodField()
    subtotal = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ["id", "status", "items", "item_count", "subtotal", "updated_at"]

    def get_item_count(self, cart):
        return sum(item.quantity for item in cart.items.all())

    def get_subtotal(self, cart):
        return sum((item.variant.price * item.quantity for item in cart.items.all()), start=0)


class AddCartItemSerializer(serializers.Serializer):
    variant_id = serializers.IntegerField(min_value=1)
    quantity = serializers.IntegerField(min_value=1, max_value=99, default=1)

    def validate(self, attrs):
        try:
            variant = ProductVariant.objects.select_related("product").get(
                pk=attrs["variant_id"], is_active=True, product__status="active"
            )
        except ProductVariant.DoesNotExist as exc:
            raise serializers.ValidationError({"variant_id": "This product option is unavailable."}) from exc
        attrs["variant"] = variant
        return attrs


class QuantitySerializer(serializers.Serializer):
    quantity = serializers.IntegerField(min_value=1, max_value=99)
