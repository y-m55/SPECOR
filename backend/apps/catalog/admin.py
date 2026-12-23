from django.contrib import admin

from .models import Brand, Category, Product, ProductImage, ProductVariant


class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 0


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 0


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name_en", "brand", "category", "status", "updated_at"]
    list_filter = ["status", "category", "brand"]
    search_fields = ["name_en", "name_ar", "model_number", "variants__sku"]
    prepopulated_fields = {"slug": ["name_en"]}
    inlines = [ProductVariantInline, ProductImageInline]


admin.site.register(Category)
admin.site.register(Brand)
