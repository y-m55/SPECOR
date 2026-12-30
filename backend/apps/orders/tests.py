from django.core.exceptions import ValidationError
from django.test import SimpleTestCase, TestCase

# Create your tests here.
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from apps.carts.models import Cart, CartItem
from apps.catalog.models import Brand, Category, Product, ProductVariant
from apps.inventory.models import InventoryMovement
from apps.orders.admin import OrderAdminForm
from apps.orders.models import Order, OrderReturn


class OrderAdminTransitionTests(SimpleTestCase):
    def test_processing_order_can_ship(self):
        form = OrderAdminForm()
        form.instance.pk = 1
        form.instance.status = "processing"
        form.cleaned_data = {"status": "shipped"}

        self.assertEqual(form.clean_status(), "shipped")

    def test_shipped_order_cannot_be_cancelled(self):
        form = OrderAdminForm()
        form.instance.pk = 1
        form.instance.status = "shipped"
        form.cleaned_data = {"status": "cancelled"}

        with self.assertRaises(ValidationError):
            form.clean_status()


class CheckoutApiTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            email="buyer@example.com", password="Long-enough-test-password-23"
        )
        self.client.force_authenticate(self.user)
        category = Category.objects.create(name_ar="جوالات", name_en="Phones", slug="phones")
        brand = Brand.objects.create(name_ar="Test", name_en="Test", slug="test")
        product = Product.objects.create(
            category=category, brand=brand, name_ar="هاتف", name_en="Phone",
            slug="phone", status="active",
        )
        self.variant = ProductVariant.objects.create(
            product=product, sku="PHONE-1", variant_name="256GB",
            price="1500.00", stock_quantity=3,
        )
        self.cart = Cart.objects.create(user=self.user)
        CartItem.objects.create(cart=self.cart, variant=self.variant, quantity=2)
        self.shipping = {
            "shipping_name": "Test Buyer",
            "shipping_phone": "+967700000000",
            "shipping_country": "Yemen",
            "shipping_city": "Sana'a",
            "shipping_address": "Test Street",
        }

    def test_checkout_creates_cod_order_and_decrements_inventory_atomically(self):
        response = self.client.post(
            "/api/orders/checkout/", self.shipping, format="json"
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["payment_method"], "cash_on_delivery")
        self.assertEqual(str(response.data["total"]), "3000.00")
        self.assertEqual(len(response.data["items"]), 1)
        self.variant.refresh_from_db()
        self.cart.refresh_from_db()
        self.assertEqual(self.variant.stock_quantity, 1)
        self.assertEqual(self.cart.status, "converted")
        self.assertEqual(InventoryMovement.objects.get().quantity_change, -2)
        self.assertEqual(Order.objects.filter(user=self.user).count(), 1)

    def test_checkout_rechecks_stock_and_preserves_cart_on_failure(self):
        self.variant.stock_quantity = 1
        self.variant.save(update_fields=["stock_quantity"])

        response = self.client.post(
            "/api/orders/checkout/", self.shipping, format="json"
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(Order.objects.count(), 0)
        self.assertEqual(InventoryMovement.objects.count(), 0)
        self.cart.refresh_from_db()
        self.assertEqual(self.cart.status, "active")

    def test_customer_can_request_return_for_owned_order(self):
        checkout = self.client.post("/api/orders/checkout/", self.shipping, format="json")
        order_id = checkout.data["id"]
        response = self.client.post(
            "/api/orders/returns/",
            {"order": order_id, "reason": "Changed my mind", "refund_amount": "3000.00"},
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(OrderReturn.objects.filter(order_id=order_id).count(), 1)

    def test_checkout_rejects_online_payment_until_provider_is_configured(self):
        response = self.client.post(
            "/api/orders/checkout/",
            {**self.shipping, "payment_method": "card"},
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(Order.objects.count(), 0)
