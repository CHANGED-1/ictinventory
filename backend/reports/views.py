"""
reports app
Guide §18 (Dashboard & Alerts) and §19 (Reports).
"""
from datetime import timedelta

from django.conf import settings
from django.db.models import Count, Sum
from django.utils import timezone
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from assets.models import Asset, AssetCondition, AssetStatus
from lifecycle.models import AssetDisposal, MaintenanceRecord


class DashboardView(APIView):
    """Guide §18 — summary counters + warranty/maintenance alerts."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        today = timezone.now().date()

        status_counts = dict(
            Asset.objects.values("status").annotate(total=Count("id")).values_list("status", "total")
        )
        category_counts = list(
            Asset.objects.values("category__name").annotate(total=Count("id")).order_by("-total")
        )

        warranty_alerts = []
        for window in settings.WARRANTY_ALERT_WINDOWS_DAYS:
            qs = Asset.objects.filter(
                warranty_end__gte=today, warranty_end__lte=today + timedelta(days=window)
            ).exclude(status=AssetStatus.DISPOSED)
            warranty_alerts.append({
                "within_days": window,
                "count": qs.count(),
                "assets": [
                    {"asset_tag": a.asset_tag, "asset_name": a.asset_name, "days_remaining": (a.warranty_end - today).days}
                    for a in qs.order_by("warranty_end")[:20]
                ],
            })

        maintenance_due = MaintenanceRecord.objects.filter(
            next_service_date__isnull=False, next_service_date__lte=today + timedelta(days=14)
        ).select_related("asset").order_by("next_service_date")[:20]

        return Response({
            "total_assets": Asset.objects.count(),
            "status_breakdown": status_counts,
            "category_breakdown": category_counts,
            "warranty_alerts": warranty_alerts,
            "maintenance_due": [
                {
                    "asset_tag": m.asset.asset_tag,
                    "asset_name": m.asset.asset_name,
                    "next_service_date": m.next_service_date,
                }
                for m in maintenance_due
            ],
        })


class AssetRegisterReportView(APIView):
    """Guide §19.1 — full asset register export data."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        rows = Asset.objects.select_related("category", "department", "current_user").values(
            "asset_tag", "category__name", "brand", "model", "serial_number",
            "current_user__username", "department__name", "status",
        )
        return Response(list(rows))


class AssetsByDepartmentReportView(APIView):
    """Guide §19.2."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        data = (
            Asset.objects.values("department__name")
            .annotate(total=Count("id"))
            .order_by("-total")
        )
        return Response(list(data))


class AssetsByConditionStatusReportView(APIView):
    """Guide §19.3."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        by_condition = dict(
            Asset.objects.values("condition").annotate(total=Count("id")).values_list("condition", "total")
        )
        by_status = dict(
            Asset.objects.values("status").annotate(total=Count("id")).values_list("status", "total")
        )
        return Response({
            "by_condition": {c: by_condition.get(c, 0) for c, _ in AssetCondition.choices},
            "by_status": {s: by_status.get(s, 0) for s, _ in AssetStatus.choices},
        })


class WarrantyReportView(APIView):
    """Guide §19.4 — warranty expiring within 30 / 60 / 90 days."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        today = timezone.now().date()
        result = {}
        for window in settings.WARRANTY_ALERT_WINDOWS_DAYS:
            qs = Asset.objects.filter(
                warranty_end__gte=today, warranty_end__lte=today + timedelta(days=window)
            ).exclude(status=AssetStatus.DISPOSED).order_by("warranty_end")
            result[f"within_{window}_days"] = [
                {"asset_tag": a.asset_tag, "asset_name": a.asset_name, "warranty_end": a.warranty_end}
                for a in qs
            ]
        return Response(result)


class MaintenanceExpenditureReportView(APIView):
    """Guide §19.5."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        rows = MaintenanceRecord.objects.select_related("asset").values(
            "asset__asset_tag", "date_reported", "problem_description", "cost"
        ).order_by("-date_reported")
        total = MaintenanceRecord.objects.aggregate(total_cost=Sum("cost"))["total_cost"] or 0
        return Response({"total_cost": total, "records": list(rows)})


class DisposalReportView(APIView):
    """Guide §19.6."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        rows = AssetDisposal.objects.select_related("asset", "approved_by").values(
            "asset__asset_tag", "disposal_date", "disposal_method", "disposal_value",
            "approved_by__first_name", "approved_by__last_name",
        ).order_by("-disposal_date")
        return Response(list(rows))
