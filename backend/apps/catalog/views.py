from django.db.models import Avg, Count, Q
from django_filters import rest_framework as filters
from rest_framework import viewsets
from rest_framework.pagination import PageNumberPagination

from .models import Brand, Category, Product
from .serializers import BrandSerializer, CategorySerializer, ProductSerializer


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


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ProductSerializer
    filterset_class = ProductFilter
    pagination_class = ProductPagination
    search_fields = ["name_ar", "name_en", "description_ar", "description_en", "model_number"]
    ordering_fields = ["name_ar", "name_en", "created_at"]
    lookup_field = "slug"

    def get_queryset(self):
        return (
            Product.objects.filter(status="active", category__is_active=True, brand__is_active=True)
            .select_related("category", "brand")
            .prefetch_related("variants", "images")
            .annotate(
                avg_rating=Avg("reviews__rating", filter=Q(reviews__status="approved")),
                review_count=Count("reviews", filter=Q(reviews__status="approved"), distinct=True),
            )
            .order_by("name_en")
            .distinct()
        )


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = CategorySerializer
    queryset = Category.objects.filter(is_active=True).order_by("sort_order", "name_en")
    lookup_field = "slug"
    pagination_class = None


class BrandViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = BrandSerializer
    queryset = Brand.objects.filter(is_active=True).order_by("name_en")
    lookup_field = "slug"
    pagination_class = None
