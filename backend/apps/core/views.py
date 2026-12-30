from django.db import connection
from django.db.models import Count, F, Sum
from django.db.utils import OperationalError
from django.http import JsonResponse
from django.views.decorators.http import require_GET
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import permissions, viewsets
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import timedelta
from apps.accounts.permissions import HasSpecorPermission
from .models import ContentPage, HeroBanner, StoreSetting
from .serializers import ContentPageSerializer, HeroBannerSerializer, StoreSettingSerializer

from apps.catalog.models import Category, Product, ProductVariant
from apps.orders.models import Order, OrderItem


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
    permission_classes = [HasSpecorPermission]
    specor_permission = "reports"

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
        since = timezone.now() - timedelta(days=30)
        total_revenue = Order.objects.filter(
            created_at__gte=since,
            status__in=["confirmed", "processing", "shipped", "delivered"],
        ).aggregate(total=Sum("total"))["total"] or 0
        sales_by_day = {}
        qualifying_orders = Order.objects.filter(
            created_at__gte=timezone.now() - timedelta(days=30),
            status__in=["confirmed", "processing", "shipped", "delivered"],
        ).only("created_at", "total")
        for order in qualifying_orders:
            day = order.created_at.date().isoformat()
            bucket = sales_by_day.setdefault(day, {"day": day, "total": 0, "orders": 0})
            bucket["total"] = float(bucket["total"]) + float(order.total)
            bucket["orders"] += 1
        sales_by_day = list(sorted(sales_by_day.values(), key=lambda item: item["day"]))
        top_products = list(
            OrderItem.objects.values("product_name")
            .annotate(quantity=Sum("quantity"), revenue=Sum("line_total"))
            .order_by("-quantity")[:10]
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
            "customers": get_user_model().objects.filter(is_staff=False).count(),
            "total_revenue_30d": total_revenue,
            "sales_by_day": sales_by_day,
            "top_products": top_products,
        })


class HeroBannerViewSet(viewsets.ModelViewSet):
    queryset = HeroBanner.objects.all()
    serializer_class = HeroBannerSerializer
    specor_permission = "cms"

    def get_permissions(self):
        if self.action in {"list", "retrieve"}:
            return [permissions.AllowAny()]
        return [HasSpecorPermission()]

    def get_queryset(self):
        queryset = HeroBanner.objects.all()
        if self.action in {"list", "retrieve"} and not getattr(self.request.user, "is_staff", False):
            queryset = queryset.filter(is_active=True)
        return queryset


class ContentPageViewSet(viewsets.ModelViewSet):
    queryset = ContentPage.objects.all()
    serializer_class = ContentPageSerializer
    specor_permission = "cms"

    def get_permissions(self):
        if self.action in {"list", "retrieve"}:
            return [permissions.AllowAny()]
        return [HasSpecorPermission()]

    def get_queryset(self):
        queryset = ContentPage.objects.all()
        if self.action in {"list", "retrieve"} and not getattr(self.request.user, "is_staff", False):
            queryset = queryset.filter(is_active=True)
        return queryset


class StoreSettingViewSet(viewsets.ModelViewSet):
    queryset = StoreSetting.objects.all()
    serializer_class = StoreSettingSerializer
    specor_permission = "settings"
    permission_classes = [HasSpecorPermission]
