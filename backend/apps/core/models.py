from django.db import models

class StoreSetting(models.Model):
    key = models.CharField(max_length=100, unique=True)
    value = models.JSONField(default=dict)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "store_settings"


class HeroBanner(models.Model):
    title_ar = models.CharField(max_length=200)
    title_en = models.CharField(max_length=200)
    description_ar = models.TextField(blank=True)
    description_en = models.TextField(blank=True)
    image = models.ImageField(upload_to="cms/banners/", blank=True)
    image_url = models.URLField(max_length=2000, blank=True)
    button_label_ar = models.CharField(max_length=100, blank=True)
    button_label_en = models.CharField(max_length=100, blank=True)
    button_url = models.CharField(max_length=500, blank=True)
    sort_order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "hero_banners"
        ordering = ["sort_order", "-created_at"]


class ContentPage(models.Model):
    slug = models.SlugField(max_length=100, unique=True)
    title_ar = models.CharField(max_length=200)
    title_en = models.CharField(max_length=200)
    body_ar = models.TextField(blank=True)
    body_en = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "content_pages"
