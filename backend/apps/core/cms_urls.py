from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ContentPageViewSet, HeroBannerViewSet, StoreSettingViewSet

router = DefaultRouter()
router.register("banners", HeroBannerViewSet, basename="banner")
router.register("pages", ContentPageViewSet, basename="content-page")
router.register("settings", StoreSettingViewSet, basename="store-setting")

urlpatterns = [path("", include(router.urls))]
