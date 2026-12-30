from decimal import Decimal
from uuid import uuid4

from django.db import transaction
from django.utils import timezone
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status, viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.carts.models import Cart, CartItem
from apps.catalog.models import ProductVariant
from apps.inventory.models import InventoryMovement
from apps.accounts.permissions import HasSpecorPermission
from apps.accounts.audit import log_audit

from .models import Coupon, CouponCategory, CouponProduct, Order, OrderItem, OrderReturn
from .serializers import (
    AdminOrderStatusSerializer,
    CheckoutSerializer,
    CouponSerializer,
    OrderSerializer,
    OrderReturnSerializer,
)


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
        idempotency_key = str(request.headers.get("X-Idempotency-Key", "")).strip()[:100]

        with transaction.atomic():
            if idempotency_key:
                existing = Order.objects.filter(idempotency_key=idempotency_key, user=request.user).first()
                if existing:
                    return Response(OrderSerializer(existing).data, status=status.HTTP_200_OK)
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

            discount = Decimal("0.00")
            coupon_code = data.get("coupon_code", "").strip()
            if coupon_code:
                coupon = Coupon.objects.select_for_update().filter(
                    code__iexact=coupon_code,
                    is_active=True,
                    starts_at__lte=timezone.now(),
                    ends_at__gte=timezone.now(),
                ).first()
                if not coupon:
                    raise ValidationError({"coupon": "This coupon is invalid or expired."})
                if coupon.usage_limit is not None and coupon.usage_count >= coupon.usage_limit:
                    raise ValidationError({"coupon": "This coupon has reached its usage limit."})
                if subtotal < coupon.minimum_order:
                    raise ValidationError({"coupon": "The order does not meet the coupon minimum."})

                restricted_products = set(coupon.products.values_list("product_id", flat=True))
                restricted_categories = set(coupon.categories.values_list("category_id", flat=True))
                eligible_subtotal = Decimal("0.00")
                for item in cart_items:
                    variant = locked_variants[item.variant_id]
                    if (
                        not restricted_products
                        and not restricted_categories
                    ) or variant.product_id in restricted_products or variant.product.category_id in restricted_categories:
                        eligible_subtotal += variant.price * item.quantity
                if eligible_subtotal <= 0:
                    raise ValidationError({"coupon": "This coupon does not apply to the cart."})

                if coupon.discount_type == "percentage":
                    discount = eligible_subtotal * coupon.discount_value / Decimal("100")
                else:
                    discount = coupon.discount_value
                if coupon.maximum_discount is not None:
                    discount = min(discount, coupon.maximum_discount)
                discount = min(discount, subtotal)
                coupon.usage_count += 1
                coupon.save(update_fields=["usage_count"])

            order = Order.objects.create(
                order_number=f"SP-{uuid4().hex[:12].upper()}",
                idempotency_key=idempotency_key or None,
                user=request.user,
                status="confirmed",
                payment_method=data["payment_method"],
                currency="SAR",
                subtotal=subtotal,
                shipping_cost=Decimal("0.00"),
                tax=Decimal("0.00"),
                discount=discount,
                total=subtotal - discount,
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
                variant.reserved_quantity = max(0, variant.reserved_quantity - item.quantity)
                variant.save(update_fields=["stock_quantity", "reserved_quantity"])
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


class AdminOrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all().prefetch_related("items").order_by("-created_at")
    serializer_class = OrderSerializer
    specor_permission = "orders"
    permission_classes = [HasSpecorPermission]
    http_method_names = ["get", "patch", "head", "options"]

    allowed_transitions = {
        "pending": {"pending", "confirmed", "cancelled"},
        "confirmed": {"confirmed", "processing", "cancelled"},
        "processing": {"processing", "shipped", "cancelled"},
        "shipped": {"shipped", "delivered"},
        "delivered": {"delivered"},
        "cancelled": {"cancelled"},
    }

    def get_serializer_class(self):
        if self.action in {"partial_update", "update"}:
            return AdminOrderStatusSerializer
        return OrderSerializer

    def partial_update(self, request, *args, **kwargs):
        return self._change_status(request, partial=True)

    def _change_status(self, request, partial=False):
        order = get_object_or_404(Order.objects.select_for_update(), pk=self.kwargs["pk"])
        serializer = AdminOrderStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        new_status = serializer.validated_data["status"]
        with transaction.atomic():
            locked = Order.objects.select_for_update().get(pk=order.pk)
            if new_status not in self.allowed_transitions.get(locked.status, {locked.status}):
                raise ValidationError({"status": "This order status transition is not allowed."})
            previous = locked.status
            locked.status = new_status
            locked.save(update_fields=["status", "updated_at"])
            if previous != "cancelled" and new_status == "cancelled":
                items = OrderItem.objects.filter(order=locked).exclude(variant__isnull=True)
                movements = []
                for item in items:
                    variant = ProductVariant.objects.select_for_update().get(pk=item.variant_id)
                    variant.stock_quantity += item.quantity
                    variant.save(update_fields=["stock_quantity"])
                    movements.append(InventoryMovement(
                        variant=variant,
                        quantity_change=item.quantity,
                        reason="return",
                        reference=locked.order_number,
                        created_by=request.user,
                        note="Stock returned after API order cancellation.",
                    ))
                InventoryMovement.objects.bulk_create(movements)
            log_audit(
                request,
                "status_change",
                "order",
                locked.order_number,
                previous={"status": previous},
                new={"status": new_status},
            )
        return Response(OrderSerializer(locked).data)


class CouponViewSet(viewsets.ModelViewSet):
    queryset = Coupon.objects.all().order_by("-created_at")
    serializer_class = CouponSerializer
    specor_permission = "promotions"
    permission_classes = [HasSpecorPermission]


class OrderReturnViewSet(viewsets.ModelViewSet):
    queryset = OrderReturn.objects.select_related("order", "requested_by").order_by("-created_at")
    serializer_class = OrderReturnSerializer
    specor_permission = "orders"

    def get_permissions(self):
        if self.action == "create":
            return [permissions.IsAuthenticated()]
        return [HasSpecorPermission()]

    def perform_create(self, serializer):
        order = serializer.validated_data["order"]
        if order.user_id != getattr(self.request.user, "id", None):
            raise ValidationError({"order": "You can only request returns for your own orders."})
        serializer.save(requested_by=self.request.user)

    def perform_update(self, serializer):
        previous_status = serializer.instance.status
        return_request = serializer.save()
        if previous_status != "refunded" and return_request.status == "refunded":
            with transaction.atomic():
                items = OrderItem.objects.filter(order=return_request.order).exclude(variant__isnull=True)
                movements = []
                for item in items:
                    variant = ProductVariant.objects.select_for_update().get(pk=item.variant_id)
                    variant.stock_quantity += item.quantity
                    variant.save(update_fields=["stock_quantity"])
                    movements.append(InventoryMovement(
                        variant=variant,
                        quantity_change=item.quantity,
                        reason="return",
                        reference=return_request.order.order_number,
                        created_by=self.request.user,
                        note="Stock returned after approved refund.",
                    ))
                InventoryMovement.objects.bulk_create(movements)
