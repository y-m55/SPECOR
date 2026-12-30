from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Cart, CartItem
from .serializers import AddCartItemSerializer, CartSerializer, QuantitySerializer


def _active_cart(user):
    cart, _ = Cart.objects.get_or_create(user=user, status="active")
    return cart


def _cart_queryset():
    return Cart.objects.prefetch_related(
        "items__variant__product__brand",
        "items__variant__product__category",
        "items__variant__product__images",
        "items__variant__product__variants",
    )


class CartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cart = _active_cart(request.user)
        return Response(CartSerializer(_cart_queryset().get(pk=cart.pk)).data)

    def post(self, request):
        serializer = AddCartItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        variant = serializer.validated_data["variant"]
        quantity = serializer.validated_data["quantity"]

        with transaction.atomic():
            cart = _active_cart(request.user)
            cart = Cart.objects.select_for_update().get(pk=cart.pk)
            variant = type(variant).objects.select_for_update().get(pk=variant.pk)
            item, created = CartItem.objects.get_or_create(
                cart=cart, variant=variant, defaults={"quantity": quantity}
            )
            target_quantity = quantity if created else item.quantity + quantity
            available = variant.stock_quantity - variant.reserved_quantity
            previous_quantity = 0 if created else item.quantity
            delta = target_quantity - previous_quantity
            if delta > available:
                raise ValidationError(
                    {"quantity": f"Only {available} item(s) are currently available."}
                )
            variant.reserved_quantity += delta
            variant.save(update_fields=["reserved_quantity"])
            if not created:
                item.quantity = target_quantity
                item.save(update_fields=["quantity"])
            cart.save(update_fields=["updated_at"])
        return Response(
            CartSerializer(_cart_queryset().get(pk=cart.pk)).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )

    def delete(self, request):
        cart = Cart.objects.filter(user=request.user, status="active").first()
        if cart:
            with transaction.atomic():
                items = list(cart.items.select_related("variant").all())
                for item in items:
                    variant = ProductVariant.objects.select_for_update().get(pk=item.variant_id)
                    variant.reserved_quantity = max(0, variant.reserved_quantity - item.quantity)
                    variant.save(update_fields=["reserved_quantity"])
                cart.items.all().delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class CartItemView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, item_id):
        serializer = QuantitySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        quantity = serializer.validated_data["quantity"]

        with transaction.atomic():
            cart = get_object_or_404(
                Cart.objects.select_for_update(), user=request.user, status="active"
            )
            item = get_object_or_404(
                CartItem.objects.select_related("variant"),
                pk=item_id, cart=cart,
            )
            variant = type(item.variant).objects.select_for_update().get(pk=item.variant_id)
            available = variant.stock_quantity - variant.reserved_quantity
            delta = quantity - item.quantity
            if delta > available:
                raise ValidationError(
                    {"quantity": f"Only {available} item(s) are currently available."}
                )
            variant.reserved_quantity = max(0, variant.reserved_quantity + delta)
            variant.save(update_fields=["reserved_quantity"])
            item.quantity = quantity
            item.save(update_fields=["quantity"])
            item.cart.save(update_fields=["updated_at"])
        return Response(CartSerializer(_cart_queryset().get(pk=item.cart_id)).data)

    def delete(self, request, item_id):
        with transaction.atomic():
            cart = get_object_or_404(
                Cart.objects.select_for_update(), user=request.user, status="active"
            )
            item = get_object_or_404(CartItem, pk=item_id, cart=cart)
            variant = ProductVariant.objects.select_for_update().get(pk=item.variant_id)
            variant.reserved_quantity = max(0, variant.reserved_quantity - item.quantity)
            variant.save(update_fields=["reserved_quantity"])
            item.delete()
            cart.updated_at = timezone.now()
            cart.save(update_fields=["updated_at"])
        return Response(status=status.HTTP_204_NO_CONTENT)
