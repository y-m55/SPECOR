from django.core.management.base import BaseCommand
from django.utils.text import slugify

from apps.catalog.models import Brand, Category, Product, ProductVariant


PRODUCTS = [
    ("iPhone 16 Pro", "آيفون 16 برو", "256GB · Natural Titanium", "256 جيجابايت · تيتانيوم طبيعي", "phones", "apple", "Apple", 4699, 4999, "4.9", "1695048133142-1a20484d2569"),
    ("MacBook Air 15", "ماك بوك إير 15 بوصة", "M3 · 16GB · 512GB", "شريحة M3 · 16 جيجابايت · 512 جيجابايت", "laptops", "apple", "Apple", 6299, None, "4.8", "1517336714731-489689fd1ca8"),
    ("Sony WH-1000XM5", "سوني WH-1000XM5", "Wireless noise cancelling", "لاسلكية · إلغاء ضوضاء متقدم", "audio", "sony", "Sony", 1299, 1499, "4.9", "1618366712010-f4ae9c647dcb"),
    ("Apple Watch Series 10", "ساعة أبل Series 10", "46mm · Jet Black Aluminium", "46 ملم · ألمنيوم أسود لامع", "wearables", "apple", "Apple", 1799, None, "4.7", "1546868871-7041f2a55e12"),
    ("Samsung Galaxy S25 Ultra", "سامسونج جالكسي S25 Ultra", "512GB · Titanium Silver", "512 جيجابايت · تيتانيوم فضي", "phones", "samsung", "Samsung", 5299, 5699, "4.8", "1610945265064-0e34e5519bbf"),
    ("Google Pixel 9 Pro", "جوجل بكسل 9 برو", "256GB · Hazel", "256 جيجابايت · رمادي هادئ", "phones", "google", "Google", 3999, None, "4.7", "1598327105666-5b89351aff97"),
    ("Dell XPS 14", "ديل XPS 14", "Core Ultra 7 · 32GB · 1TB", "معالج Ultra 7 · 32 جيجابايت · 1 تيرابايت", "laptops", "dell", "Dell", 7499, 7999, "4.8", "1593642702821-c8da6771f0c6"),
    ("ASUS ROG Zephyrus", "أسوس ROG زيفيروس", "RTX 4070 · Ryzen 9", "RTX 4070 · Ryzen 9", "laptops", "asus", "ASUS", 8499, None, "4.9", "1603302576837-37561b2e2302"),
    ("Bose QuietComfort", "بوز QuietComfort", "Premium wireless comfort", "راحة لاسلكية فاخرة", "audio", "bose", "Bose", 1199, 1399, "4.7", "1546435770-a3e426bf472b"),
    ("Marshall Major V", "مارشال Major V", "100-hour wireless listening", "100 ساعة استماع لاسلكي", "audio", "marshall", "Marshall", 699, None, "4.6", "1484704849700-f032a568e944"),
    ("Samsung Galaxy Watch 7", "سامسونج جالكسي Watch 7", "44mm · Sapphire Crystal", "44 ملم · زجاج ياقوتي", "wearables", "samsung", "Samsung", 1499, 1699, "4.7", "1579586337278-3befd40fd17a"),
    ("Garmin Venu 3", "جارمن Venu 3", "Health · GPS · 14-day battery", "صحة · GPS · بطارية 14 يوماً", "wearables", "garmin", "Garmin", 2199, None, "4.8", "1508685096489-7aacd43bd3b1"),
]

CATEGORIES = [
    ("phones", "الجوالات", "Phones", "تواصل بلا حدود", "Stay connected"),
    ("laptops", "اللابتوبات", "Laptops", "أنجز أكثر، أينما كنت", "Make room for more"),
    ("audio", "الصوتيات", "Audio", "عِش كل نغمة", "Feel every note"),
    ("wearables", "الأجهزة الذكية", "Wearables", "رفيق يومك", "Your everyday companion"),
]


class Command(BaseCommand):
    help = "Create or update the SPECOR starter catalog in PostgreSQL."

    def handle(self, *args, **options):
        categories = {}
        for slug, name_ar, name_en, description_ar, description_en in CATEGORIES:
            category, _ = Category.objects.update_or_create(
                slug=slug,
                defaults={
                    "name_ar": name_ar,
                    "name_en": name_en,
                    "description_ar": description_ar,
                    "description_en": description_en,
                    "is_active": True,
                },
            )
            categories[slug] = category

        created_variants = 0
        for index, row in enumerate(PRODUCTS, start=1):
            (
                name_en, name_ar, detail_en, detail_ar, category_slug, brand_slug,
                brand_name, price, compare_at_price, _rating, image_id,
            ) = row
            brand, _ = Brand.objects.update_or_create(
                slug=brand_slug,
                defaults={"name_en": brand_name, "name_ar": brand_name, "is_active": True},
            )
            slug = slugify(name_en)
            product, _ = Product.objects.update_or_create(
                slug=slug,
                defaults={
                    "category": categories[category_slug],
                    "brand": brand,
                    "name_en": name_en,
                    "name_ar": name_ar,
                    "description_en": detail_en,
                    "description_ar": detail_ar,
                    "status": "active",
                },
            )
            ProductVariant.objects.update_or_create(
                sku=f"SPECOR-{index:04d}",
                defaults={
                    "product": product,
                    "variant_name": detail_en[:180],
                    "price": price,
                    "compare_at_price": compare_at_price,
                    "currency": "SAR",
                    "stock_quantity": 10,
                    "is_active": True,
                },
            )
            created_variants += 1
            image_url = f"https://images.unsplash.com/photo-{image_id}?auto=format&fit=crop&w=900&q=85"
            product.images.update_or_create(
                variant=None,
                defaults={
                    "image_url": image_url,
                    "alt_ar": name_ar,
                    "alt_en": name_en,
                    "sort_order": 0,
                    "is_primary": True,
                },
            )

        self.stdout.write(
            self.style.SUCCESS(
                f"Catalog ready: {len(CATEGORIES)} categories, {len(PRODUCTS)} products, "
                f"{created_variants} variants."
            )
        )
