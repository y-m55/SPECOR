from rest_framework import serializers

from apps.catalog.models import ProductVariant
from .models import InventoryMovement


class InventoryMovementSerializer(serializers.ModelSerializer):
    sku = serializers.CharField(source="variant.sku", read_only=True)
    product_name = serializers.CharField(source="variant.product.name_en", read_only=True)
    employee_email = serializers.CharField(source="created_by.email", read_only=True, allow_null=True)

    class Meta:
        model = InventoryMovement
        fields = [
            "id", "variant", "sku", "product_name", "quantity_change", "reason",
            "reference", "created_by", "employee_email", "note", "created_at",
        ]
        read_only_fields = fields


class InventoryAdjustmentSerializer(serializers.Serializer):
    variant_id = serializers.IntegerField(min_value=1)
    quantity_change = serializers.IntegerField()
    reason = serializers.ChoiceField(choices=["restock", "adjustment", "return", "release"])
    note = serializers.CharField(required=False, allow_blank=True, max_length=1000)

    def validate_quantity_change(self, value):
        if value == 0:
            raise serializers.ValidationError("Quantity change cannot be zero.")
        return value
