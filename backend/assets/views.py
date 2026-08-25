import io

import qrcode
from django.http import HttpResponse
from django_filters import rest_framework as df_filters
from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Asset, AssetComponent
from .serializers import AssetComponentSerializer, AssetDetailSerializer, AssetListSerializer


class AssetFilter(df_filters.FilterSet):
    warranty_expiring_within_days = df_filters.NumberFilter(method="filter_warranty_expiring")

    class Meta:
        model = Asset
        fields = {
            "status": ["exact"],
            "condition": ["exact"],
            "category": ["exact"],
            "department": ["exact"],
            "location": ["exact"],
            "current_user": ["exact"],
        }

    def filter_warranty_expiring(self, queryset, name, value):
        from datetime import timedelta

        from django.utils import timezone

        today = timezone.now().date()
        return queryset.filter(warranty_end__gte=today, warranty_end__lte=today + timedelta(days=int(value)))


class AssetViewSet(viewsets.ModelViewSet):
    """
    Guide §1 objective: "Quickly search for an asset using its serial
    number, asset tag or assigned user."
    """

    queryset = Asset.objects.select_related(
        "category", "supplier", "location", "department", "current_user"
    ).prefetch_related("components")
    filterset_class = AssetFilter
    search_fields = ["asset_tag", "serial_number", "asset_name", "current_user__username", "current_user__first_name", "current_user__last_name"]
    ordering_fields = ["asset_tag", "purchase_date", "warranty_end", "created_at"]
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.action == "list":
            return AssetListSerializer
        return AssetDetailSerializer

    @action(detail=True, methods=["get"])
    def qr_code(self, request, pk=None):
        """
        Guide §17 — QR code / barcode integration.
        Returns a PNG QR code whose payload is a deep link to this asset.
        """
        asset = self.get_object()
        base_url = request.build_absolute_uri("/")[:-1]
        payload = f"{base_url}/assets/{asset.asset_tag}"
        img = qrcode.make(payload)
        buffer = io.BytesIO()
        img.save(buffer, format="PNG")
        return HttpResponse(buffer.getvalue(), content_type="image/png")

    @action(detail=False, methods=["get"], url_path="lookup/(?P<asset_tag>[^/.]+)")
    def lookup_by_tag(self, request, asset_tag=None):
        """Fast path for a QR-code scan: GET /api/assets/lookup/<asset_tag>/"""
        asset = self.get_queryset().filter(asset_tag=asset_tag).first()
        if not asset:
            return Response({"detail": "Asset not found."}, status=404)
        return Response(AssetDetailSerializer(asset, context={"request": request}).data)


class AssetComponentViewSet(viewsets.ModelViewSet):
    queryset = AssetComponent.objects.select_related("asset").all()
    serializer_class = AssetComponentSerializer
    filterset_fields = ["asset", "component_type"]
