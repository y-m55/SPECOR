from rest_framework import serializers

from .models import Brand, Category, Product, ProductImage, ProductVariant


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = [
            "id", "name_ar", "name_en", "slug", "description_ar", "description_en",
            "parent", "sort_order",
        ]


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = ["id", "name_ar", "name_en", "slug", "logo_url"]


class ProductVariantSerializer(serializers.ModelSerializer):
    available_quantity = serializers.IntegerField(read_only=True)

    class Meta:
        model = ProductVariant
        fields = [
            "id", "sku", "variant_name", "variant_attributes", "price", "compare_at_price",
            "currency", "stock_quantity", "reserved_quantity", "available_quantity",
        ]


class ProductImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = ProductImage
        fields = ["id", "image_url", "alt_ar", "alt_en", "sort_order", "is_primary"]

    def get_image_url(self, image):
        if image.image_file:
            return image.image_file.url
        return image.image_url


class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    brand = BrandSerializer(read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    rating = serializers.FloatField(read_only=True, allow_null=True, source="avg_rating")
    reviews_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Product
        fields = [
            "id", "name_ar", "name_en", "description_ar", "description_en", "model_number",
            "slug", "specifications", "category", "brand", "variants", "images", "rating",
            "reviews_count", "created_at",
        ]


class ProductWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = [
            "id", "category", "brand", "name_ar", "name_en", "description_ar",
            "description_en", "model_number", "slug", "specifications", "status",
        ]


class ProductVariantWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = [
            "id", "product", "sku", "variant_name", "variant_attributes", "price",
            "compare_at_price", "currency", "stock_quantity", "reserved_quantity", "is_active",
        ]
        read_only_fields = ["reserved_quantity"]


class ProductImageWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = [
            "id", "product", "variant", "image_url", "image_file", "alt_ar", "alt_en",
            "sort_order", "is_primary",
        ]
