from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import AdminOrderViewSet, CheckoutView, CouponViewSet, OrderReturnViewSet, OrderViewSet

router = DefaultRouter()
router.register("", OrderViewSet, basename="order")
router.register("admin", AdminOrderViewSet, basename="admin-order")
router.register("coupons", CouponViewSet, basename="coupon")
router.register("returns", OrderReturnViewSet, basename="order-return")

urlpatterns = [
    path("checkout/", CheckoutView.as_view(), name="checkout"),
    path("", include(router.urls)),
]
