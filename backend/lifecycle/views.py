from rest_framework import viewsets

from .models import (
    AssetAssignment, AssetAudit, AssetDisposal, AssetDocument, AssetTransfer,
    MaintenanceRecord,
)
from .serializers import (
    AssetAssignmentSerializer, AssetAuditSerializer, AssetDisposalSerializer,
    AssetDocumentSerializer, AssetTransferSerializer, MaintenanceRecordSerializer,
)


class AssetAssignmentViewSet(viewsets.ModelViewSet):
    queryset = AssetAssignment.objects.select_related("asset", "user", "department", "location").all()
    serializer_class = AssetAssignmentSerializer
    filterset_fields = ["asset", "user", "department", "returned_date"]
    search_fields = ["asset__asset_tag", "user__username"]


class AssetTransferViewSet(viewsets.ModelViewSet):
    queryset = AssetTransfer.objects.select_related("asset").all()
    serializer_class = AssetTransferSerializer
    filterset_fields = ["asset", "from_department", "to_department"]
    search_fields = ["asset__asset_tag"]


class MaintenanceRecordViewSet(viewsets.ModelViewSet):
    queryset = MaintenanceRecord.objects.select_related("asset").all()
    serializer_class = MaintenanceRecordSerializer
    filterset_fields = ["asset", "status", "maintenance_type"]
    search_fields = ["asset__asset_tag", "problem_description"]


class AssetDisposalViewSet(viewsets.ModelViewSet):
    queryset = AssetDisposal.objects.select_related("asset").all()
    serializer_class = AssetDisposalSerializer
    filterset_fields = ["disposal_method"]
    search_fields = ["asset__asset_tag"]


class AssetDocumentViewSet(viewsets.ModelViewSet):
    queryset = AssetDocument.objects.select_related("asset").all()
    serializer_class = AssetDocumentSerializer
    filterset_fields = ["asset", "document_type"]


class AssetAuditViewSet(viewsets.ModelViewSet):
    queryset = AssetAudit.objects.select_related("asset").all()
    serializer_class = AssetAuditSerializer
    filterset_fields = ["asset", "verified"]
    search_fields = ["asset__asset_tag"]
