from django.test import TestCase

# Create your tests here.
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from apps.catalog.models import Brand, Category, Product, ProductVariant
from apps.carts.models import Cart, CartItem


class CartApiTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            email="cart-customer@example.com", password="Long-enough-test-password-23"
        )
        self.client.force_authenticate(self.user)
        category = Category.objects.create(name_ar="جوالات", name_en="Phones", slug="phones")
        brand = Brand.objects.create(name_ar="Test", name_en="Test", slug="test")
        product = Product.objects.create(
            category=category, brand=brand, name_ar="هاتف", name_en="Phone",
            slug="phone", status="active",
        )
        self.variant = ProductVariant.objects.create(
            product=product, sku="PHONE-1", variant_name="256GB", price="1500.00", stock_quantity=3
        )

    def test_add_and_get_cart_with_server_calculated_total(self):
        response = self.client.post(
            "/api/cart/", {"variant_id": self.variant.id, "quantity": 2}, format="json"
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["item_count"], 2)
        self.assertEqual(str(response.data["subtotal"]), "3000.00")
        self.assertEqual(response.data["items"][0]["product"]["name_en"], "Phone")

    def test_cart_rejects_quantity_above_available_stock(self):
        response = self.client.post(
            "/api/cart/", {"variant_id": self.variant.id, "quantity": 4}, format="json"
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(Cart.objects.count(), 0)
        self.assertEqual(CartItem.objects.count(), 0)

    def test_add_cart_reserves_variant_stock(self):
        response = self.client.post(
            "/api/cart/", {"variant_id": self.variant.id, "quantity": 2}, format="json"
        )

        self.assertEqual(response.status_code, 201)
        self.variant.refresh_from_db()
        self.assertEqual(self.variant.reserved_quantity, 2)

    def test_cart_items_are_private_to_their_owner(self):
        cart = Cart.objects.create(user=self.user)
        item = CartItem.objects.create(cart=cart, variant=self.variant, quantity=1)
        other_user = get_user_model().objects.create_user(
            email="other@example.com", password="Long-enough-test-password-23"
        )
        self.client.force_authenticate(other_user)

        response = self.client.patch(
            f"/api/cart/items/{item.id}/", {"quantity": 2}, format="json"
        )

        self.assertEqual(response.status_code, 404)
        item.refresh_from_db()
        self.assertEqual(item.quantity, 1)
