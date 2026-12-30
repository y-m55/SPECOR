from io import BytesIO

from django.db.models import Count, Sum
from django.http import HttpResponse
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from apps.accounts.models import User
from apps.catalog.models import Product, ProductVariant
from apps.orders.models import Order
from apps.accounts.permissions import staff_permissions_for


def _require_report_permission(request):
    permissions = staff_permissions_for(request.user)
    return "*" in permissions or "reports" in permissions


def _register_font():
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "C:/Windows/Fonts/arial.ttf",
    ]
    for path in candidates:
        try:
            pdfmetrics.registerFont(TTFont("SPECORUnicode", path))
            return "SPECORUnicode"
        except Exception:
            continue
    return "Helvetica"


def _worksheet(workbook, title, headers, rows):
    sheet = workbook.active if workbook.sheetnames == ["Sheet"] else workbook.create_sheet()
    sheet.title = title
    sheet.append(headers)
    for cell in sheet[1]:
        cell.font = Font(bold=True)
        cell.alignment = Alignment(horizontal="center")
    for row in rows:
        sheet.append(row)
    for column in sheet.columns:
        width = min(max(len(str(cell.value or "")) + 2 for cell in column), 45)
        sheet.column_dimensions[column[0].column_letter].width = width
    sheet.freeze_panes = "A2"
    sheet.sheet_view.rightToLeft = any(
        ord(character) in range(0x0600, 0x06FF)
        for row in rows
        for value in row
        for character in str(value)
    )
    return sheet


def excel_report(request, report_type):
    if not _require_report_permission(request):
        return HttpResponse("Forbidden", status=403)
    workbook = Workbook()
    workbook.remove(workbook.active)

    if report_type == "sales":
        rows = [
            (
                order.order_number,
                order.status,
                str(order.total),
                order.currency,
                order.created_at.isoformat(),
            )
            for order in Order.objects.filter(status__in=["confirmed", "processing", "shipped", "delivered"]).order_by("-created_at")
        ]
        _worksheet(workbook, "المبيعات", ["رقم الطلب", "الحالة", "الإجمالي", "العملة", "التاريخ"], rows)
    elif report_type == "inventory":
        rows = [
            (
                variant.sku,
                variant.product.name_ar,
                variant.variant_name,
                variant.stock_quantity,
                variant.reserved_quantity,
                variant.available_quantity,
            )
            for variant in ProductVariant.objects.select_related("product").order_by("product__name_en")
        ]
        _worksheet(workbook, "المخزون", ["SKU", "المنتج", "المتغير", "المخزون", "محجوز", "متاح"], rows)
    elif report_type == "customers":
        rows = [
            (
                user.email,
                user.first_name,
                user.last_name,
                user.orders.count(),
                str(user.orders.aggregate(total=Sum("total"))["total"] or 0),
            )
            for user in User.objects.filter(is_staff=False).order_by("-date_joined")
        ]
        _worksheet(workbook, "العملاء", ["البريد", "الاسم الأول", "اسم العائلة", "عدد الطلبات", "إجمالي المشتريات"], rows)
    else:
        rows = [
            (
                order.order_number,
                order.shipping_name,
                order.status,
                str(order.total),
                order.created_at.isoformat(),
            )
            for order in Order.objects.order_by("-created_at")
        ]
        _worksheet(workbook, "الطلبات", ["رقم الطلب", "العميل", "الحالة", "الإجمالي", "التاريخ"], rows)

    output = BytesIO()
    workbook.save(output)
    response = HttpResponse(
        output.getvalue(),
        content_type="application/vnd.openpyxl.sheet",
    )
    response["Content-Disposition"] = f'attachment; filename="{report_type}.xlsx"'
    return response


def pdf_report(request, report_type, order_id=None):
    if not _require_report_permission(request):
        return HttpResponse("Forbidden", status=403)
    output = BytesIO()
    font_name = _register_font()
    styles = getSampleStyleSheet()
    document = SimpleDocTemplate(output, pagesize=A4)
    elements = [Spacer(1, 12)]

    title_style = styles["Title"]
    title_style.fontName = font_name
    elements.append(Paragraph("SPECOR Report", title_style))
    elements.append(Spacer(1, 12))

    if report_type == "invoice" and order_id:
        order = Order.objects.prefetch_related("items").filter(pk=order_id).first()
        if not order:
            return HttpResponse("Invoice not found", status=404)
        data = [
            ["Invoice", order.order_number],
            ["Customer", order.shipping_name],
            ["Phone", order.shipping_phone],
            ["Address", f"{order.shipping_address}, {order.shipping_city}, {order.shipping_country}"],
            ["Status", order.status],
            ["Subtotal", str(order.subtotal)],
            ["Discount", str(order.discount)],
            ["Total", str(order.total)],
        ]
        table = Table(data, colWidths=[100, 390])
    else:
        orders = Order.objects.order_by("-created_at")[:100]
        data = [["Order", "Status", "Total", "Date"]]
        for order in orders:
            data.append([
                order.order_number,
                order.status,
                str(order.total),
                order.created_at.strftime("%Y-%m-%d"),
            ])
        table = Table(data, colWidths=[150, 120, 100, 120])

    table.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (-1, -1), font_name),
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#7044ec")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#d8d4e5")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
    ]))
    elements.append(table)
    document.build(elements)

    response = HttpResponse(output.getvalue(), content_type="application/pdf")
    filename = f"{report_type}-{order_id}.pdf" if order_id else f"{report_type}.pdf"
    response["Content-Disposition"] = f'attachment; filename="{filename}"'
    return response
