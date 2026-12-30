from django.db import transaction
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.accounts.permissions import HasSpecorPermission
from apps.catalog.models import ProductVariant
from .models import InventoryMovement
from .serializers import InventoryAdjustmentSerializer, InventoryMovementSerializer


class InventoryMovementViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = InventoryMovement.objects.select_related(
        "variant", "variant__product", "created_by"
    ).order_by("-created_at")
    serializer_class = InventoryMovementSerializer
    specor_permission = "inventory"
    permission_classes = [HasSpecorPermission]

    @action(detail=False, methods=["post"], url_path="adjust")
    def adjust(self, request):
        serializer = InventoryAdjustmentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        with transaction.atomic():
            try:
                variant = ProductVariant.objects.select_for_update().get(pk=data["variant_id"])
            except ProductVariant.DoesNotExist:
                return Response({"detail": "Variant not found."}, status=status.HTTP_404_NOT_FOUND)
            new_stock = variant.stock_quantity + data["quantity_change"]
            if new_stock < variant.reserved_quantity:
                return Response(
                    {"detail": "Stock cannot be lower than reserved quantity."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            variant.stock_quantity = new_stock
            variant.save(update_fields=["stock_quantity"])
            movement = InventoryMovement.objects.create(
                variant=variant,
                quantity_change=data["quantity_change"],
                reason=data["reason"],
                created_by=request.user,
                note=data.get("note", ""),
            )
        return Response(InventoryMovementSerializer(movement).data, status=status.HTTP_201_CREATED)
