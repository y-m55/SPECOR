import html
import re
import subprocess
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from io import BytesIO
from pathlib import Path

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.utils.text import slugify
from PIL import Image

from apps.catalog.models import Product, ProductImage


USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/131.0.0.0 Safari/537.36"
)


def extract_bing_image_urls(html_text):
    matches = re.findall(r'&quot;murl&quot;:&quot;(.*?)&quot;', html_text)
    if not matches:
        matches = re.findall(r'"murl":"([^"]+)"', html_text)
    urls = []
    for match in matches:
        url = html.unescape(match).replace("\\/", "/")
        if url.startswith("http") and url not in urls:
            urls.append(url)
    if not urls:
        urls = re.findall(r'"murl":"([^"]+)"', html_text)
    return [html.unescape(url).replace("\\/", "/") for url in urls]


def search_real_product_images(product_name, brand_name):
    query = f'{brand_name} {product_name} official product photo'
    params = urllib.parse.urlencode({"q": query, "form": "HDRSC2", "first": "1"})
    search_url = f"https://www.bing.com/images/search?{params}"
    temp_path = f"{Path(__file__).resolve().parent / ('bing-' + slugify(product_name) + '.html')}"
    encoded_query = search_url.replace("'", "''")
    script = (
        "$ErrorActionPreference='SilentlyContinue'; "
        f"$url='{encoded_query}'; "
        f"Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile '{temp_path}' "
        "-TimeoutSec 30 -MaximumRedirection 10;"
    )
    subprocess.run(
        ["powershell.exe", "-NoProfile", "-Command", script],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        timeout=40,
    )
    try:
        with open(temp_path, "r", encoding="utf-8", errors="ignore") as search_file:
            return extract_bing_image_urls(search_file.read())
    except OSError:
        return []


def download_image(url):
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Referer": "https://www.bing.com/"})
    with urllib.request.urlopen(request, timeout=20) as response:
        content_type = response.headers.get("Content-Type", "")
        data = response.read()
    if len(data) < 5000:
        return None
    if "image" not in content_type.lower() and not data.startswith((b"\xff\xd8", b"\x89PNG", b"GIF8", b"RIFF")):
        return None
    try:
        image = Image.open(BytesIO(data))
        image.verify()
        image = Image.open(BytesIO(data))
        if image.width < 300 or image.height < 300:
            return None
        image.convert("RGB")
        return data
    except Exception:
        return None


def find_three_product_images(product):
    candidates = search_real_product_images(product.name_en, product.brand.name_en)
    downloaded = []
    for url in candidates:
        if len(downloaded) >= 3:
            break
        try:
            data = download_image(url)
            if data:
                downloaded.append(data)
        except Exception:
            continue
        time.sleep(0.15)
    return product, downloaded


class Command(BaseCommand):
    help = "Search and download three real product photos for every active catalog product."

    def add_arguments(self, parser):
        parser.add_argument("--limit", type=int, default=0)

    def handle(self, *args, **options):
        products = list(Product.objects.filter(status="active").select_related("brand").order_by("id"))
        if options["limit"]:
            products = products[: options["limit"]]

        updated_products = 0
        updated_images = 0
        fallback_needed = []

        with ThreadPoolExecutor(max_workers=5) as executor:
            futures = {executor.submit(find_three_product_images, product): product for product in products}
            for future in as_completed(futures):
                product = futures[future]
                try:
                    _, downloaded = future.result()
                except Exception as error:
                    downloaded = []
                    self.stderr.write(f"Search failed for {product.name_en}: {error}")

                if len(downloaded) < 3:
                    fallback_needed.append((product, len(downloaded)))
                    continue

                ProductImage.objects.filter(product=product, variant__isnull=True).delete()
                for image_index, data in enumerate(downloaded[:3]):
                    product_image = ProductImage(
                        product=product,
                        variant=None,
                        alt_ar=product.name_ar,
                        alt_en=product.name_en,
                        sort_order=image_index,
                        is_primary=image_index == 0,
                    )
                    product_image.image_file.save(
                        f"{slugify(product.name_en)}-{image_index + 1}.jpg",
                        ContentFile(data),
                        save=True,
                    )
                    updated_images += 1
                updated_products += 1

        if fallback_needed:
            names = ", ".join(f"{product.name_en} ({count}/3)" for product, count in fallback_needed)
            self.stdout.write(self.style.WARNING(f"Downloaded fewer than 3 images for: {names}"))

        self.stdout.write(
            self.style.SUCCESS(
                f"Real-photo refresh complete: {updated_products} products updated, "
                f"{updated_images} local images downloaded."
            )
        )
