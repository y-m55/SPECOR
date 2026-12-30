from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.catalog.models import Product


class CatalogRecommendationView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        query = str(request.data.get("query", "")).strip()[:500]
        if not query:
            return Response({"detail": "Enter a product search."}, status=status.HTTP_400_BAD_REQUEST)
        words = [word.lower() for word in query.replace(",", " ").split() if len(word) >= 3]
        queryset = Product.objects.filter(status="active").select_related("category", "brand").prefetch_related("variants", "images")
        matches = []
        for product in queryset:
            searchable = " ".join([
                product.name_ar,
                product.name_en,
                product.description_ar,
                product.description_en,
                product.category.name_ar,
                product.category.name_en,
                product.brand.name_ar,
                product.brand.name_en,
            ]).lower()
            score = sum(1 for word in words if word in searchable)
            if score:
                variant = product.variants.filter(is_active=True).order_by("price").first()
                if variant:
                    matches.append({
                        "slug": product.slug,
                        "name_ar": product.name_ar,
                        "name_en": product.name_en,
                        "category": product.category.slug,
                        "price": str(variant.price),
                        "score": score,
                    })
        matches.sort(key=lambda item: item["score"], reverse=True)
        if not matches:
            return Response({
                "message": "No exact catalog match was found. Try a category or budget.",
                "recommendations": [],
            })
        return Response({
            "message": "Catalog-based recommendations, ordered by relevance.",
            "recommendations": matches[:5],
        })
