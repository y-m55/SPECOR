from django.db import connection
from django.db.models import Count, F, Sum
from django.db.utils import OperationalError
from django.http import JsonResponse
from django.views.decorators.http import require_GET
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.catalog.models import Category, Product, ProductVariant
from apps.orders.models import Order


@require_GET
def health_check(request):
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            cursor.fetchone()
    except OperationalError:
        return JsonResponse({"status": "error", "database": "unavailable"}, status=503)
    return JsonResponse({"status": "ok", "database": "connected"})


class AdminSummaryView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        available_stock = ProductVariant.objects.filter(
            is_active=True, product__status="active"
        ).aggregate(
            quantity=Sum(F("stock_quantity") - F("reserved_quantity"))
        )["quantity"] or 0
        low_stock = ProductVariant.objects.filter(
            is_active=True, product__status="active"
        ).annotate(
            available=F("stock_quantity") - F("reserved_quantity")
        ).filter(available__lte=5).count()
        latest_orders = list(
            Order.objects.order_by("-created_at")
            .values("id", "order_number", "status", "total", "currency", "created_at")[:5]
        )
        return Response({
            "products": Product.objects.count(),
            "active_products": Product.objects.filter(status="active").count(),
            "categories": Category.objects.count(),
            "active_categories": Category.objects.filter(is_active=True).count(),
            "orders": Order.objects.count(),
            "open_orders": Order.objects.filter(
                status__in=["pending", "confirmed", "processing", "shipped"]
            ).count(),
            "available_stock": available_stock,
            "low_stock_variants": low_stock,
            "latest_orders": latest_orders,
            "order_status_counts": list(
                Order.objects.values("status").annotate(total=Count("id")).order_by("status")
            ),
        })
