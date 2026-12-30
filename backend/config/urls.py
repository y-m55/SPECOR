from django.contrib import admin
from django.conf import settings
from django.conf.urls.static import static
from django.urls import include, path
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularRedocView,
    SpectacularSwaggerView,
)
from apps.core.views import AdminSummaryView
from django.contrib.sitemaps.views import sitemap
from apps.core.sitemap import CategorySitemap, ProductSitemap
from django.http import HttpResponse


def robots(request):
    return HttpResponse("User-agent: *\nAllow: /\nSitemap: /sitemap.xml\n", content_type="text/plain")

urlpatterns = [
    path("sitemap.xml", sitemap, {"sitemaps": {"products": ProductSitemap, "categories": CategorySitemap}}, name="django-sitemap"),
    path("robots.txt", robots, name="robots"),
    path("admin/", admin.site.urls),
    path("api/health/", include("apps.core.urls")),
    path("api/cms/", include("apps.core.cms_urls")),
    path("api/reports/", include("apps.core.report_urls")),
    path("api/admin/summary/", AdminSummaryView.as_view(), name="admin-summary"),
    path("api/auth/", include("apps.accounts.urls")),
    path("api/catalog/", include("apps.catalog.urls")),
    path("api/cart/", include("apps.carts.urls")),
    path("api/orders/", include("apps.orders.urls")),
    path("api/inventory/", include("apps.inventory.urls")),
    path("api/reviews/", include("apps.reviews.urls")),
    path("api/assistant/", include("apps.assistant.urls")),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
