from django.db.models import Avg, Count, Q
from django_filters import rest_framework as filters
from rest_framework import permissions, viewsets
from rest_framework.pagination import PageNumberPagination

from .models import Brand, Category, Product, ProductVariant, ProductImage
from .serializers import BrandSerializer, CategorySerializer, ProductSerializer
from .serializers import ProductWriteSerializer
from .serializers import ProductVariantWriteSerializer, ProductImageWriteSerializer
from apps.accounts.permissions import HasSpecorPermission


class ProductPagination(PageNumberPagination):
    page_size = 100
    page_size_query_param = "page_size"
    max_page_size = 100


class ProductFilter(filters.FilterSet):
    category = filters.CharFilter(field_name="category__slug")
    brand = filters.CharFilter(field_name="brand__slug")
    min_price = filters.NumberFilter(field_name="variants__price", lookup_expr="gte")
    max_price = filters.NumberFilter(field_name="variants__price", lookup_expr="lte")

    class Meta:
        model = Product
        fields = ["category", "brand", "status"]


class ProductViewSet(viewsets.ModelViewSet):
    specor_permission = "catalog"
    lookup_field = "slug"
    filterset_class = ProductFilter
    pagination_class = ProductPagination
    search_fields = ["name_ar", "name_en", "description_ar", "description_en", "model_number"]
    ordering_fields = ["name_ar", "name_en", "created_at"]
    lookup_field = "slug"

    def get_queryset(self):
        queryset = Product.objects.all()
        if self.action in {"list", "retrieve"} and not getattr(self.request.user, "is_staff", False):
            queryset = queryset.filter(status="active", category__is_active=True, brand__is_active=True)
        return (
            queryset
            .select_related("category", "brand")
            .prefetch_related("variants", "images")
            .annotate(
                avg_rating=Avg("reviews__rating", filter=Q(reviews__status="approved")),
                review_count=Count("reviews", filter=Q(reviews__status="approved"), distinct=True),
            )
            .order_by("name_en")
            .distinct()
        )

    def get_serializer_class(self):
        if self.action in {"create", "update", "partial_update"}:
            return ProductWriteSerializer
        return ProductSerializer

    def get_permissions(self):
        if self.action in {"list", "retrieve"}:
            return [permissions.AllowAny()]
        return [HasSpecorPermission()]

    def perform_create(self, serializer):
        product = serializer.save()
        from apps.accounts.audit import log_audit
        log_audit(self.request, "create", "product", product.pk, new={"slug": product.slug, "name_en": product.name_en})

    def perform_update(self, serializer):
        previous = {"status": serializer.instance.status, "name_en": serializer.instance.name_en}
        product = serializer.save()
        from apps.accounts.audit import log_audit
        log_audit(self.request, "update", "product", product.pk, previous=previous, new={"status": product.status, "name_en": product.name_en})

    def perform_destroy(self, instance):
        from apps.accounts.audit import log_audit
        log_audit(self.request, "delete", "product", instance.pk, previous={"slug": instance.slug, "name_en": instance.name_en})
        instance.delete()


class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    specor_permission = "catalog"
    lookup_field = "slug"
    pagination_class = None

    def get_queryset(self):
        queryset = Category.objects.all()
        if self.action in {"list", "retrieve"} and not getattr(self.request.user, "is_staff", False):
            queryset = queryset.filter(is_active=True)
        return queryset.order_by("sort_order", "name_en")

    def get_permissions(self):
        if self.action in {"list", "retrieve"}:
            return [permissions.AllowAny()]
        return [HasSpecorPermission()]


class BrandViewSet(viewsets.ModelViewSet):
    serializer_class = BrandSerializer
    specor_permission = "catalog"
    lookup_field = "slug"
    pagination_class = None

    def get_queryset(self):
        queryset = Brand.objects.all()
        if self.action in {"list", "retrieve"} and not getattr(self.request.user, "is_staff", False):
            queryset = queryset.filter(is_active=True)
        return queryset.order_by("name_en")

    def get_permissions(self):
        if self.action in {"list", "retrieve"}:
            return [permissions.AllowAny()]
        return [HasSpecorPermission()]


class ProductVariantViewSet(viewsets.ModelViewSet):
    queryset = ProductVariant.objects.select_related("product").all()
    serializer_class = ProductVariantWriteSerializer
    specor_permission = "catalog"
    permission_classes = [HasSpecorPermission]


class ProductImageViewSet(viewsets.ModelViewSet):
    queryset = ProductImage.objects.select_related("product", "variant").all()
    serializer_class = ProductImageWriteSerializer
    specor_permission = "catalog"
    permission_classes = [HasSpecorPermission]
