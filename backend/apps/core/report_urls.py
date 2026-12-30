from django.urls import path

from .reports import excel_report, pdf_report

urlpatterns = [
    path("excel/<str:report_type>/", excel_report, name="report-excel"),
    path("pdf/<str:report_type>/", pdf_report, name="report-pdf"),
    path("pdf/invoice/<int:order_id>/", lambda request, order_id: pdf_report(request, "invoice", order_id), name="order-invoice"),
]
