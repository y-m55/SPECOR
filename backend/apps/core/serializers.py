from rest_framework import serializers

from .models import ContentPage, HeroBanner, StoreSetting


class HeroBannerSerializer(serializers.ModelSerializer):
    class Meta:
        model = HeroBanner
        fields = [
            "id", "title_ar", "title_en", "description_ar", "description_en",
            "image", "image_url", "button_label_ar", "button_label_en",
            "button_url", "sort_order", "is_active", "created_at", "updated_at",
        ]


class ContentPageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContentPage
        fields = [
            "id", "slug", "title_ar", "title_en", "body_ar", "body_en",
            "is_active", "updated_at",
        ]


class StoreSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = StoreSetting
        fields = ["id", "key", "value", "updated_at"]
