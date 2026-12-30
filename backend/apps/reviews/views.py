from rest_framework import permissions, status, viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from apps.orders.models import OrderItem
from .models import Review
from .serializers import ReviewSerializer


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        if self.action == "list":
            product = self.request.query_params.get("product")
            queryset = Review.objects.filter(status="approved").select_related("user")
            if product:
                queryset = queryset.filter(product__slug=product)
            return queryset.order_by("-created_at")
        if getattr(self.request, "user", None) and self.request.user.is_authenticated:
            return Review.objects.filter(user=self.request.user).select_related("user")
        return Review.objects.none()

    def get_permissions(self):
        if self.action in {"create", "update", "partial_update", "destroy"}:
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = serializer.validated_data["product"]
        if not OrderItem.objects.filter(
            order__user=self.request.user,
            order__status="delivered",
            variant__product=product,
        ).exists():
            raise ValidationError({"product": "Reviews require a delivered purchase of this product."})
        Review.objects.update_or_create(
            user=self.request.user,
            product=product,
            defaults={
                "rating": serializer.validated_data["rating"],
                "title": serializer.validated_data.get("title", ""),
                "comment": serializer.validated_data.get("comment", ""),
                "status": "pending",
            },
        )
        review = Review.objects.get(user=self.request.user, product=product)
        return Response(ReviewSerializer(review).data, status=status.HTTP_201_CREATED)
