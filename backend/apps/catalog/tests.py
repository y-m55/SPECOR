from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import SimpleTestCase

from .models import validate_product_image


class ProductImageValidationTests(SimpleTestCase):
    def test_accepts_supported_image_extension_under_size_limit(self):
        image = SimpleUploadedFile("product.webp", b"image", content_type="image/webp")

        validate_product_image(image)

    def test_rejects_unsupported_extension(self):
        image = SimpleUploadedFile("product.svg", b"image", content_type="image/svg+xml")

        with self.assertRaises(ValidationError):
            validate_product_image(image)

    def test_rejects_image_larger_than_eight_megabytes(self):
        image = SimpleUploadedFile(
            "product.jpg",
            b"x" * (8 * 1024 * 1024 + 1),
            content_type="image/jpeg",
        )

        with self.assertRaises(ValidationError):
            validate_product_image(image)
