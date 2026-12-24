from io import BytesIO
from pathlib import Path

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.utils.text import slugify
from PIL import Image, ImageDraw, ImageFont

from apps.catalog.models import Brand, Category, Product, ProductImage, ProductVariant


CATEGORIES = [
    ("phones", "الجوالات", "Phones", "تواصل بلا حدود", "Stay connected"),
    ("laptops", "اللابتوبات", "Laptops", "أنجز أكثر، أينما كنت", "Make room for more"),
    ("audio", "الصوتيات", "Audio", "عِش كل نغمة", "Feel every note"),
    ("wearables", "الأجهزة الذكية", "Wearables", "رفيق يومك", "Your everyday companion"),
    ("tablets", "الأجهزة اللوحية", "Tablets", "شاشتك أينما كنت", "Create and enjoy anywhere"),
    ("gaming", "الألعاب", "Gaming", "جاهز لمنافسات أقوى", "Built for serious gaming"),
    ("cameras", "الكاميرات", "Cameras", "التقط اللحظة باحتراف", "Capture every detail"),
    ("networking", "الشبكات والراوترات", "Networking", "اتصال أسرع وأوسع", "Fast and reliable connectivity"),
]


def create_product_mockup(name_en, brand_name, category_slug, image_index):
    size = 900
    palettes = [
        ("#EEE8F7", "#7044EC", "#25283A"),
        ("#E8EDF8", "#4D63C4", "#25283A"),
        ("#F4EAEF", "#D6678D", "#25283A"),
    ]
    background, accent, ink = palettes[image_index % len(palettes)]
    image = Image.new("RGB", (size, size), background)
    draw = ImageDraw.Draw(image)

    for radius in (290, 230, 170):
        box = (
            size // 2 - radius,
            size // 2 - radius,
            size // 2 + radius,
            size // 2 + radius,
        )
        draw.ellipse(box, outline="#FFFFFF", width=4)

    device_offset = (image_index - 1) * 38
    cx = size // 2 + device_offset
    cy = 410

    if category_slug in {"phones"}:
        box = (cx - 155, 180, cx + 155, cy + 330)
        draw.rounded_rectangle(box, radius=48, fill="#1B1E31", outline="#FFFFFF", width=9)
        draw.rounded_rectangle((cx - 132, 210, cx + 132, cy + 278), radius=34, fill=accent)
        draw.ellipse((cx - 12, 194, cx + 12, 218), fill="#F4F5FB")
    elif category_slug in {"laptops", "tablets"}:
        if category_slug == "tablets":
            box = (cx - 210, 190, cx + 210, cy + 245)
            draw.rounded_rectangle(box, radius=42, fill="#20243A", outline="#FFFFFF", width=8)
            draw.rounded_rectangle((cx - 180, 220, cx + 180, cy + 215), radius=30, fill=accent)
        else:
            draw.rounded_rectangle((cx - 270, 230, cx + 270, cy + 190), radius=42, fill="#20243A", outline="#FFFFFF", width=8)
            draw.rounded_rectangle((cx - 238, 260, cx + 238, cy + 160), radius=28, fill=accent)
            draw.polygon([(cx - 270, cy + 195), (cx + 270, cy + 195), (cx + 310, cy + 230), (cx - 310, cy + 230)], fill="#AAB0C4")
    elif category_slug in {"audio"}:
        draw.arc((cx - 230, 205, cx + 230, cy + 270), 195, 345, fill=ink, width=30)
        draw.rounded_rectangle((cx - 300, 320, cx - 210, cy + 265), radius=42, fill=ink)
        draw.rounded_rectangle((cx + 210, 320, cx + 300, cy + 265), radius=42, fill=ink)
        draw.ellipse((cx - 260, 350, cx - 190, cy + 245), fill=accent)
        draw.ellipse((cx + 190, 350, cx + 260, cy + 245), fill=accent)
    elif category_slug in {"wearables"}:
        draw.rounded_rectangle((cx - 44, 150, cx + 44, 270), radius=30, fill="#777E93")
        draw.rounded_rectangle((cx - 44, cy + 250, cx + 44, cy + 370), radius=30, fill="#777E93")
        draw.rounded_rectangle((cx - 170, 260, cx + 170, cy + 180), radius=58, fill="#20243A", outline="#FFFFFF", width=8)
        draw.ellipse((cx - 95, 335, cx + 95, cy + 105), fill=accent)
    elif category_slug in {"gaming"}:
        draw.rounded_rectangle((cx - 300, 300, cx - 100, cy + 230), radius=44, fill=ink)
        draw.rounded_rectangle((cx - 80, 240, cx + 80, cy + 320), radius=28, fill="#F7F7FB", outline=ink, width=8)
        draw.rounded_rectangle((cx + 100, 300, cx + 300, cy + 230), radius=44, fill=ink)
        draw.ellipse((cx - 250, 360, cx - 220, 390), fill=accent)
        draw.ellipse((cx + 220, 360, cx + 250, 390), fill=accent)
    elif category_slug in {"cameras"}:
        draw.rounded_rectangle((cx - 300, 290, cx + 300, cy + 250), radius=42, fill=ink)
        draw.rounded_rectangle((cx - 75, 220, cx + 75, 290), radius=18, fill="#6C7286")
        draw.ellipse((cx - 140, 325, cx + 140, cy + 105), fill="#EEF0F6", outline=accent, width=22)
        draw.ellipse((cx - 75, 390, cx + 75, cy + 40), fill=accent)
        draw.rounded_rectangle((cx - 270, 310, cx - 210, 370), radius=10, fill=accent)
    elif category_slug in {"networking"}:
        draw.rounded_rectangle((cx - 300, 470, cx + 300, cy + 300), radius=34, fill=ink)
        draw.ellipse((cx - 220, 310, cx - 190, 470), outline=ink, width=18)
        draw.ellipse((cx - 110, 275, cx - 80, 470), outline=ink, width=18)
        draw.ellipse((cx + 80, 275, cx + 110, 470), outline=ink, width=18)
        draw.ellipse((cx + 190, 310, cx + 220, 470), outline=ink, width=18)
        for dot in range(5):
            draw.ellipse((cx - 260 + dot * 130, 540, cx - 240 + dot * 130, 560), fill=accent)
    else:
        draw.rounded_rectangle((cx - 230, 220, cx + 230, cy + 260), radius=52, fill=ink)
        draw.rounded_rectangle((cx - 195, 255, cx + 195, cy + 225), radius=36, fill=accent)

    draw.rounded_rectangle((70, 62, 830, 138), radius=38, fill="#FFFFFF", outline="#FFFFFF")
    try:
        brand_font = ImageFont.truetype("arial.ttf", 32)
        title_font = ImageFont.truetype("arial.ttf", 30)
    except OSError:
        brand_font = ImageFont.load_default()
        title_font = ImageFont.load_default()
    draw.text((100, 82), brand_name.upper(), fill=accent, font=brand_font)

    title = name_en
    if len(title) > 34:
        title = title[:31] + "..."
    title_box = draw.textbbox((0, 0), title, font=title_font)
    title_width = title_box[2] - title_box[0]
    draw.text(((size - title_width) // 2, 805), title, fill=ink, font=title_font)
    draw.text((60, 840), f"SPECOR VIEW {image_index + 1}", fill="#777D91", font=brand_font)

    output = BytesIO()
    image.save(output, format="PNG", optimize=True)
    return output.getvalue()


PRODUCTS = [
    ("iPhone 16 Pro", "آيفون 16 برو", "256GB · Natural Titanium", "256 جيجابايت · تيتانيوم طبيعي", "phones", "apple", "Apple", 4699, 4999, ("1695048133142-1a20484d2569", "1592750475338-49b4d9b8fd0d", "1592286616847-3d1b5d9e42d4")),
    ("Samsung Galaxy S25 Ultra", "سامسونج جالكسي S25 Ultra", "512GB · Titanium Silver", "512 جيجابايت · تيتانيوم فضي", "phones", "samsung", "Samsung", 5299, 5699, ("1610945265064-0e34e5519bbf", "1585060717043-5234b7b7f8c1", "1574944985070-8fd37f9f2d0f")),
    ("Google Pixel 9 Pro", "جوجل بكسل 9 برو", "256GB · Hazel", "256 جيجابايت · رمادي هادئ", "phones", "google", "Google", 3999, None, ("1598327105666-5b89351aff97", "1565849904461-04a58b6e3a4e", "1580910051073-9b4bb245d0e9")),
    ("Xiaomi 14 Ultra", "شاومي 14 Ultra", "512GB · Leica optics", "512 جيجابايت · عدسات لايكا", "phones", "xiaomi", "Xiaomi", 4299, 4599, ("1592899677977-9c10ca588bbd", "1511707171634-5f897ff02aa9", "1556656793-08538906a9f8")),

    ("MacBook Air 15", "ماك بوك إير 15 بوصة", "M3 · 16GB · 512GB", "شريحة M3 · 16 جيجابايت · 512 جيجابايت", "laptops", "apple", "Apple", 6299, None, ("1517336714731-489689fd1ca8", "1496181133206-80ce9b88a853", "1541807084-5c52b6e73d33")),
    ("Dell XPS 14", "ديل XPS 14", "Core Ultra 7 · 32GB · 1TB", "معالج Ultra 7 · 32 جيجابايت · 1 تيرابايت", "laptops", "dell", "Dell", 7499, 7999, ("1593642702821-c8da6771f0c6", "1588872657578-7d8e16c9b7b8", "1593642634367-2f5a7e7c1a5a")),
    ("ASUS ROG Zephyrus", "أسوس ROG زيفيروس", "RTX 4070 · Ryzen 9", "RTX 4070 · Ryzen 9", "laptops", "asus", "ASUS", 8499, None, ("1603302576837-37561b2e2302", "1593642532400-f809c9e92d1f", "1541807084-5c52b6e73d33")),
    ("Lenovo ThinkPad X1", "لينوفو ثينك باد X1", "Ultra 7 · 32GB · 1TB", "معالج Ultra 7 · 32 جيجابايت · 1 تيرابايت", "laptops", "lenovo", "Lenovo", 6999, 7299, ("1588872657578-7d8e16c9b7b8", "1496181133206-80ce9b88a853", "1525547719571-a2d4ac8945e2")),

    ("Sony WH-1000XM5", "سوني WH-1000XM5", "Wireless noise cancelling", "لاسلكية · إلغاء ضوضاء متقدم", "audio", "sony", "Sony", 1299, 1499, ("1618366712010-f4ae9c647dcb", "1505740420928-5e560c06d30e", "1484704849700-f032a568e944")),
    ("Bose QuietComfort", "بوز QuietComfort", "Premium wireless comfort", "راحة لاسلكية فاخرة", "audio", "bose", "Bose", 1199, 1399, ("1546435770-a3e426bf472b", "1545127398-14699f09f2d8", "1585298723682-7115561c51b7")),
    ("Marshall Major V", "مارشال Major V", "100-hour wireless listening", "100 ساعة استماع لاسلكي", "audio", "marshall", "Marshall", 699, None, ("1484704849700-f032a568e944", "1545454675-0f3e0d4f1a72", "1491927570842-6a9d66d9b8d5")),
    ("JBL Charge 5", "جي بي إل Charge 5", "Portable waterproof speaker", "سماعة محمولة مقاومة للماء", "audio", "jbl", "JBL", 549, 649, ("1608043152269-423dbba4e7e1", "1589256469067-ea6f9f24edc5", "1564424224820-9d7d4c6e5f3b")),

    ("Apple Watch Series 10", "ساعة أبل Series 10", "46mm · Jet Black Aluminium", "46 ملم · ألمنيوم أسود لامع", "wearables", "apple", "Apple", 1799, None, ("1546868871-7041f2a55e12", "1523275335684-37898b6baf30", "1434493789847-2f02dc6caef2")),
    ("Samsung Galaxy Watch 7", "سامسونج جالكسي Watch 7", "44mm · Sapphire Crystal", "44 ملم · زجاج ياقوتي", "wearables", "samsung", "Samsung", 1499, 1699, ("1579586337278-3befd40fd17a", "1523170335258-f5ed11844a49", "1508685096489-7aacd43bd3b1")),
    ("Garmin Venu 3", "جارمن Venu 3", "Health · GPS · 14-day battery", "صحة · GPS · بطارية 14 يوماً", "wearables", "garmin", "Garmin", 2199, None, ("1508685096489-7aacd43bd3b1", "1557438159-51d4d8aa10be", "1523475496153-3d6cc9d4de4e")),
    ("Fitbit Charge 6", "فيتبت Charge 6", "Fitness · Heart health", "لياقة · صحة القلب", "wearables", "fitbit", "Fitbit", 899, 999, ("1575311373937-7b7c5e2c8ed3", "1557933257-5a7b7a3e3d4a", "1510017803431-7d3cf4e0e8db")),

    ("iPad Pro M4", "آيباد برو M4", "11-inch · 256GB", "11 بوصة · 256 جيجابايت", "tablets", "apple", "Apple", 4499, 4799, ("1544244015-0df4b3ffc6b0", "1585794549713-079d3ef6f4c1", "1567581935884-334972b0d4a5")),
    ("Samsung Tab S10 Ultra", "سامسونج Tab S10 Ultra", "14.6-inch · 512GB", "14.6 بوصة · 512 جيجابايت", "tablets", "samsung", "Samsung", 4999, 5399, ("1544244015-0df4b3ffc6b0", "1585794549713-079d3ef6f4c1", "1561154464-82e9adf39c0b")),
    ("Lenovo Tab P12", "لينوفو Tab P12", "12.7-inch · 256GB", "12.7 بوصة · 256 جيجابايت", "tablets", "lenovo", "Lenovo", 2299, None, ("1561154464-82e9adf39c0b", "1544244015-0df4b3ffc6b0", "1585794549713-079d3ef6f4c1")),
    ("Xiaomi Pad 6", "شاومي باد 6", "11-inch · 256GB", "11 بوصة · 256 جيجابايت", "tablets", "xiaomi", "Xiaomi", 1899, 2099, ("1585794549713-079d3ef6f4c1", "1561154464-82e9adf39c0b", "1544244015-0df4b3ffc6b0")),

    ("ASUS ROG Ally X", "أسوس ROG Ally X", "1TB · AMD Z1 Extreme", "1 تيرابايت · AMD Z1 Extreme", "gaming", "asus", "ASUS", 3299, 3599, ("1603302576837-37561b2e2302", "1592833159156-3a9a0e4e5c32", "1542751371-adc38448a861")),
    ("PlayStation 5 Slim", "بلايستيشن 5 سليم", "1TB · DualSense", "1 تيرابايت · يد DualSense", "gaming", "sony", "Sony", 2299, 2499, ("1606144042610-5b0ed9a9f4df", "1493711662062-f7c8c4d1f7ac", "1598550476439-68444b2b4c12")),
    ("Xbox Series X", "إكس بوكس Series X", "1TB · 4K Gaming", "1 تيرابايت · ألعاب بدقة 4K", "gaming", "microsoft", "Microsoft", 2199, 2399, ("1621259182978-fbf9cfa3f1de", "1605899439243-4be0c0db7efb", "1574311948997-4ab2ab0a9a8a")),
    ("Nintendo Switch OLED", "نينتندو سويتش OLED", "64GB · White", "64 جيجابايت · أبيض", "gaming", "nintendo", "Nintendo", 1699, None, ("1578303512597-81e6cc155b1b", "1566576912321-d58ddd7a6088", "1534423861386-2d6ad4bb00e3")),

    ("Sony Alpha 7 IV", "سوني ألفا 7 IV", "33MP · Full-frame", "33 ميجابكسل · مستشعر كامل", "cameras", "sony", "Sony", 11999, 12499, ("1502920917128-1aa500764cbd", "1516035069371-29a1b244cc32", "1495121553079-4c0d8a6c7fbc")),
    ("Canon EOS R6 II", "كانون EOS R6 II", "24MP · Full-frame", "24 ميجابكسل · مستشعر كامل", "cameras", "canon", "Canon", 10999, 11499, ("1516035069371-29a1b244cc32", "1502920917128-1aa500764cbd", "1495121553079-4c0d8a6c7fbc")),
    ("Fujifilm X-T5", "فوجي فيلم X-T5", "40MP · APS-C", "40 ميجابكسل · APS-C", "cameras", "fujifilm", "Fujifilm", 7999, 8299, ("1495121553079-4c0d8a6c7fbc", "1502920917128-1aa500764cbd", "1516035069371-29a1b244cc32")),
    ("GoPro HERO12", "جو برو HERO12", "5.3K · Waterproof", "5.3K · مقاومة للماء", "cameras", "gopro", "GoPro", 1899, 1999, ("1526170375885-4d8ecf77b99f", "1503220317734-6a4e0d0aa8ef", "1470770841072-f978cf4d019e")),

    ("TP-Link Archer AX73", "تي بي لينك Archer AX73", "AX5400 · Wi-Fi 6", "AX5400 · واي فاي 6", "networking", "tp-link", "TP-Link", 699, 799, ("1601944179066-85c4eabca3e7", "1558494949-ef526b0042a0", "1544197150-0b7d60e9db42")),
    ("ASUS RT-AX86U", "أسوس RT-AX86U", "AX5700 · Gaming router", "AX5700 · راوتر للألعاب", "networking", "asus", "ASUS", 999, 1199, ("1544197150-0b7d60e9db42", "1558494949-ef526b0042a0", "1601944179066-85c4eabca3e7")),
    ("Netgear Orbi 760", "نتجير Orbi 760", "Tri-band mesh · 3-pack", "ثلاثي النطاق · 3 قطع", "networking", "netgear", "Netgear", 1799, 1999, ("1558494949-ef526b0042a0", "1544197150-0b7d60e9db42", "1601944179066-85c4eabca3e7")),
    ("Ubiquiti UniFi 6", "يوبكويتي UniFi 6", "Enterprise access point", "نقطة وصول للشركات", "networking", "ubiquiti", "Ubiquiti", 1499, None, ("1601944179066-85c4eabca3e7", "1558494949-ef526b0042a0", "1544197150-0b7d60e9db42")),
]


class Command(BaseCommand):
    help = "Create or update the expanded SPECOR catalog and three database-backed image records."

    def handle(self, *args, **options):
        categories = {}
        for index, (slug, name_ar, name_en, description_ar, description_en) in enumerate(CATEGORIES):
            category, _ = Category.objects.update_or_create(
                slug=slug,
                defaults={
                    "name_ar": name_ar,
                    "name_en": name_en,
                    "description_ar": description_ar,
                    "description_en": description_en,
                    "is_active": True,
                    "sort_order": index,
                },
            )
            categories[slug] = category

        created_variants = 0
        created_images = 0
        for index, row in enumerate(PRODUCTS, start=1):
            (
                name_en, name_ar, detail_en, detail_ar, category_slug,
                brand_slug, brand_name, price, compare_at_price, image_ids,
            ) = row
            brand, _ = Brand.objects.update_or_create(
                slug=brand_slug,
                defaults={"name_en": brand_name, "name_ar": brand_name, "is_active": True},
            )
            product, _ = Product.objects.update_or_create(
                slug=slugify(name_en),
                defaults={
                    "category": categories[category_slug],
                    "brand": brand,
                    "name_en": name_en,
                    "name_ar": name_ar,
                    "description_en": detail_en,
                    "description_ar": detail_ar,
                    "status": "active",
                    "specifications": {
                        "storage": detail_en.split("·")[0].strip() if "·" in detail_en else detail_en,
                        "category": category_slug,
                        "brand": brand_name,
                    },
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

            existing_images = ProductImage.objects.filter(
                product=product,
                variant__isnull=True,
            ).exclude(image_file="")
            if existing_images.count() >= 3:
                continue

            existing_images.delete()
            for image_index in range(3):
                image_bytes = create_product_mockup(
                    name_en=name_en,
                    brand_name=brand_name,
                    category_slug=category_slug,
                    image_index=image_index,
                )
                product_image = ProductImage(
                    product=product,
                    variant=None,
                    alt_ar=name_ar,
                    alt_en=name_en,
                    sort_order=image_index,
                    is_primary=image_index == 0,
                )
                product_image.image_file.save(
                    f"{slugify(name_en)}-{image_index + 1}.png",
                    ContentFile(image_bytes),
                    save=True,
                )
                created_images += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Catalog ready: {len(CATEGORIES)} categories, {len(PRODUCTS)} products, "
                f"{created_variants} variants, {created_images} database image records."
            )
        )
