from rest_framework import permissions, status, viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.decorators import action
from apps.accounts.permissions import HasSpecorPermission

from apps.orders.models import OrderItem
from .models import Review
from .serializers import ReviewSerializer


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.AllowAny]
    specor_permission = "cms"

    def get_queryset(self):
        if self.action == "list":
            product = self.request.query_params.get("product")
            if getattr(self.request.user, "is_staff", False):
                queryset = Review.objects.all().select_related("user")
            else:
                queryset = Review.objects.filter(status="approved").select_related("user")
            if product:
                queryset = queryset.filter(product__slug=product)
            return queryset.order_by("-created_at")
        if getattr(self.request, "user", None) and self.request.user.is_authenticated:
            return Review.objects.filter(user=self.request.user).select_related("user")
        return Review.objects.none()

    def get_permissions(self):
        if self.action in {"create", "update", "partial_update", "destroy"}:
            if self.action in {"partial_update", "update", "destroy"} and getattr(self.request.user, "is_staff", False):
                return [HasSpecorPermission()]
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

    def perform_update(self, serializer):
        if not getattr(self.request.user, "is_staff", False):
            serializer.save(status="pending")
        else:
            serializer.save()

    @action(detail=True, methods=["post"], permission_classes=[HasSpecorPermission])
    def approve(self, request, pk=None):
        review = self.get_object()
        review.status = "approved"
        review.save(update_fields=["status"])
        return Response(ReviewSerializer(review).data)

    @action(detail=True, methods=["post"], permission_classes=[HasSpecorPermission])
    def reject(self, request, pk=None):
        review = self.get_object()
        review.status = "rejected"
        review.moderation_note = str(request.data.get("reason", "")).strip()
        review.save(update_fields=["status", "moderation_note"])
        return Response(ReviewSerializer(review).data)
