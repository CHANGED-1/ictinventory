from rest_framework import serializers

from .models import (
    AssetAssignment, AssetAudit, AssetDisposal, AssetDocument, AssetTransfer,
    MaintenanceRecord,
)


class AssetAssignmentSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source="user.get_full_name", read_only=True)
    asset_tag = serializers.CharField(source="asset.asset_tag", read_only=True)

    class Meta:
        model = AssetAssignment
        fields = [
            "id", "asset", "asset_tag", "user", "user_name", "department", "location",
            "assigned_date", "returned_date", "assigned_by", "received_by",
            "condition_at_assignment", "condition_at_return", "remarks", "is_active",
        ]
        read_only_fields = ["is_active"]


class AssetTransferSerializer(serializers.ModelSerializer):
    asset_tag = serializers.CharField(source="asset.asset_tag", read_only=True)

    class Meta:
        model = AssetTransfer
        fields = [
            "id", "asset", "asset_tag", "from_department", "to_department",
            "from_location", "to_location", "from_user", "to_user",
            "transfer_date", "reason", "approved_by", "processed_by", "remarks",
        ]


class MaintenanceRecordSerializer(serializers.ModelSerializer):
    asset_tag = serializers.CharField(source="asset.asset_tag", read_only=True)

    class Meta:
        model = MaintenanceRecord
        fields = [
            "id", "asset", "asset_tag", "maintenance_type", "problem_description",
            "service_provider", "technician", "date_reported", "date_started",
            "date_completed", "cost", "status", "parts_replaced", "solution",
            "next_service_date", "remarks",
        ]


class AssetDisposalSerializer(serializers.ModelSerializer):
    asset_tag = serializers.CharField(source="asset.asset_tag", read_only=True)

    class Meta:
        model = AssetDisposal
        fields = [
            "id", "asset", "asset_tag", "disposal_date", "disposal_method", "reason",
            "approved_by", "disposal_value", "recipient", "certificate_number", "remarks",
        ]


class AssetDocumentSerializer(serializers.ModelSerializer):
    asset_tag = serializers.CharField(source="asset.asset_tag", read_only=True)

    class Meta:
        model = AssetDocument
        fields = [
            "id", "asset", "asset_tag", "document_type", "file", "file_name",
            "uploaded_by", "uploaded_at",
        ]
        read_only_fields = ["file_name", "uploaded_at"]


class AssetAuditSerializer(serializers.ModelSerializer):
    asset_tag = serializers.CharField(source="asset.asset_tag", read_only=True)

    class Meta:
        model = AssetAudit
        fields = [
            "id", "asset", "asset_tag", "audit_date", "audited_by",
            "expected_location", "actual_location", "expected_user", "actual_user",
            "condition_found", "status_found", "verified", "remarks",
        ]
        read_only_fields = ["verified"]
