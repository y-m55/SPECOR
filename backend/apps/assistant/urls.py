from django.urls import path

from .views import CatalogRecommendationView

urlpatterns = [
    path("recommend/", CatalogRecommendationView.as_view(), name="assistant-recommend"),
]
