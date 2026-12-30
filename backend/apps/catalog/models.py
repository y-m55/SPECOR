from pathlib import Path
from uuid import uuid4

from django.contrib.postgres.indexes import GinIndex
from django.core.exceptions import ValidationError
from django.db import models
from PIL import Image


def validate_product_image(image):
    if image.size > 8 * 1024 * 1024:
        raise ValidationError("Product images must be 8 MB or smaller.")
    if Path(image.name).suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"}:
        raise ValidationError("Upload a JPG, PNG, or WebP image.")
    try:
        image.seek(0)
        with Image.open(image) as uploaded_image:
            uploaded_image.verify()
        image.seek(0)
    except Exception as exc:
        raise ValidationError("The uploaded file is not a valid image.") from exc


def product_image_upload_to(instance, filename):
    extension = Path(filename).suffix.lower()
    return f"products/{uuid4().hex}{extension}"


class Category(models.Model):
    parent = models.ForeignKey(
        "self", on_delete=models.RESTRICT, null=True, blank=True, related_name="children"
    )
    name_ar = models.CharField(max_length=160)
    name_en = models.CharField(max_length=160)
    slug = models.SlugField(max_length=180, unique=True)
    description_ar = models.TextField(blank=True, null=True)
    description_en = models.TextField(blank=True, null=True)
    is_active = models.BooleanField(default=True)
    sort_order = models.IntegerField(default=0)

    class Meta:
        db_table = "categories"
        ordering = ["sort_order", "name_en"]
        indexes = [
            models.Index(fields=["parent"], name="categories_parent_idx"),
            models.Index(fields=["is_active", "sort_order"], name="categories_active_sort_idx"),
        ]

    def __str__(self):
        return self.name_en


class Brand(models.Model):
    name_ar = models.CharField(max_length=160)
    name_en = models.CharField(max_length=160)
    slug = models.SlugField(max_length=180, unique=True)
    logo_url = models.URLField(max_length=1000, blank=True, null=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "brands"
        ordering = ["name_en"]

    def __str__(self):
        return self.name_en


class Product(models.Model):
    STATUS_CHOICES = [("draft", "Draft"), ("active", "Active"), ("archived", "Archived")]

    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products")
    brand = models.ForeignKey(Brand, on_delete=models.PROTECT, related_name="products")
    name_ar = models.CharField(max_length=240)
    name_en = models.CharField(max_length=240)
    description_ar = models.TextField(blank=True)
    description_en = models.TextField(blank=True)
    model_number = models.CharField(max_length=120, blank=True, null=True)
    slug = models.SlugField(max_length=220, unique=True)
    specifications = models.JSONField(default=dict, blank=True)
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default="draft")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "products"
        ordering = ["name_en"]
        indexes = [
            models.Index(fields=["category", "status"], name="products_category_status_idx"),
            models.Index(fields=["brand", "status"], name="products_brand_status_idx"),
            GinIndex(fields=["specifications"], name="products_spec_gin_idx"),
        ]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(status__in=["draft", "active", "archived"]),
                name="products_status_valid",
            )
        ]

    def __str__(self):
        return self.name_en


class ProductVariant(models.Model):
    product = models.ForeignKey(Product, on_delete=models.PROTECT, related_name="variants")
    sku = models.CharField(max_length=100, unique=True)
    variant_name = models.CharField(max_length=180)
    variant_attributes = models.JSONField(default=dict, blank=True)
    price = models.DecimalField(max_digits=12, decimal_places=2)
    compare_at_price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    currency = models.CharField(max_length=3, default="SAR")
    stock_quantity = models.PositiveIntegerField(default=0)
    reserved_quantity = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "product_variants"
        indexes = [
            models.Index(fields=["product", "is_active"], name="variants_product_active_idx"),
            GinIndex(fields=["variant_attributes"], name="variants_attr_gin_idx"),
        ]
        constraints = [
            models.CheckConstraint(condition=models.Q(price__gte=0), name="variant_price_nonnegative"),
            models.CheckConstraint(
                condition=models.Q(compare_at_price__isnull=True)
                | models.Q(compare_at_price__gte=models.F("price")),
                name="variant_compare_price_gte",
            ),
            models.CheckConstraint(
                condition=models.Q(reserved_quantity__lte=models.F("stock_quantity")),
                name="variant_reserved_lte_stock",
            ),
        ]

    @property
    def available_quantity(self):
        return self.stock_quantity - self.reserved_quantity


class ProductImage(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="images")
    variant = models.ForeignKey(
        ProductVariant, on_delete=models.SET_NULL, null=True, blank=True, related_name="images"
    )
    image_url = models.URLField(max_length=2000, blank=True)
    image_file = models.ImageField(
        upload_to=product_image_upload_to,
        blank=True,
        validators=[validate_product_image],
    )
    alt_ar = models.CharField(max_length=255, blank=True, null=True)
    alt_en = models.CharField(max_length=255, blank=True, null=True)
    sort_order = models.IntegerField(default=0)
    is_primary = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "product_images"
        ordering = ["sort_order"]
        indexes = [
            models.Index(fields=["product", "sort_order"], name="images_product_order_idx"),
            models.Index(fields=["variant"], name="images_variant_idx"),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["product"],
                condition=models.Q(is_primary=True, variant__isnull=True),
                name="images_one_primary_product",
            ),
            models.UniqueConstraint(
                fields=["variant"],
                condition=models.Q(is_primary=True, variant__isnull=False),
                name="images_one_primary_variant",
            ),
        ]

    def clean(self):
        super().clean()
        if not self.image_url and not self.image_file:
            raise ValidationError(
                {"image_url": "Provide an image URL or choose an image file."}
            )
