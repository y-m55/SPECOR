from decimal import Decimal
from uuid import uuid4

from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status, viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.carts.models import Cart, CartItem
from apps.catalog.models import ProductVariant
from apps.inventory.models import InventoryMovement

from .models import Order, OrderItem
from .serializers import CheckoutSerializer, OrderSerializer


class OrderViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            Order.objects.filter(user=self.request.user)
            .prefetch_related("items")
            .order_by("-created_at")
        )


class CheckoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        checkout = CheckoutSerializer(data=request.data)
        checkout.is_valid(raise_exception=True)
        data = checkout.validated_data

        with transaction.atomic():
            cart = get_object_or_404(
                Cart.objects.select_for_update(),
                user=request.user,
                status="active",
            )
            cart_items = list(
                CartItem.objects.filter(cart=cart)
                .select_related("variant", "variant__product")
                .order_by("variant_id")
            )
            if not cart_items:
                raise ValidationError({"cart": "Your cart is empty."})

            variant_ids = [item.variant_id for item in cart_items]
            locked_variants = {
                variant.pk: variant
                for variant in ProductVariant.objects.select_for_update()
                .filter(pk__in=variant_ids, is_active=True, product__status="active")
                .select_related("product")
                .order_by("pk")
            }
            if len(locked_variants) != len(variant_ids):
                raise ValidationError({"cart": "One or more products are no longer available."})

            subtotal = Decimal("0.00")
            for item in cart_items:
                variant = locked_variants[item.variant_id]
                available = variant.stock_quantity - variant.reserved_quantity
                if item.quantity > available:
                    raise ValidationError(
                        {"cart": f"Not enough stock for {variant.product.name_en}."}
                    )
                subtotal += variant.price * item.quantity

            order = Order.objects.create(
                order_number=f"SP-{uuid4().hex[:12].upper()}",
                user=request.user,
                status="confirmed",
                payment_method=data["payment_method"],
                currency="SAR",
                subtotal=subtotal,
                shipping_cost=Decimal("0.00"),
                tax=Decimal("0.00"),
                discount=Decimal("0.00"),
                total=subtotal,
                shipping_name=data["shipping_name"],
                shipping_phone=data["shipping_phone"],
                shipping_country=data["shipping_country"],
                shipping_city=data["shipping_city"],
                shipping_area=data.get("shipping_area") or None,
                shipping_address=data["shipping_address"],
                shipping_notes=data.get("shipping_notes") or None,
            )
            movements = []
            for item in cart_items:
                variant = locked_variants[item.variant_id]
                line_total = variant.price * item.quantity
                OrderItem.objects.create(
                    order=order,
                    variant=variant,
                    product_name=variant.product.name_en,
                    sku=variant.sku,
                    variant_name=variant.variant_name,
                    unit_price=variant.price,
                    quantity=item.quantity,
                    line_total=line_total,
                )
                variant.stock_quantity -= item.quantity
                variant.save(update_fields=["stock_quantity"])
                movements.append(
                    InventoryMovement(
                        variant=variant,
                        quantity_change=-item.quantity,
                        reason="sale",
                        reference=order.order_number,
                        created_by=request.user,
                        note="Cash-on-delivery order placed.",
                    )
                )
            InventoryMovement.objects.bulk_create(movements)
            cart.status = "converted"
            cart.save(update_fields=["status", "updated_at"])
            Cart.objects.create(user=request.user, status="active")

        return Response(
            OrderSerializer(order, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )
