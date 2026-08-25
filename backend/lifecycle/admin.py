from django.contrib import admin

from .models import (
    AssetAssignment, AssetAudit, AssetDisposal, AssetDocument, AssetTransfer,
    MaintenanceRecord,
)


@admin.register(AssetAssignment)
class AssetAssignmentAdmin(admin.ModelAdmin):
    list_display = ("asset", "user", "department", "assigned_date", "returned_date")
    list_filter = ("department",)
    search_fields = ("asset__asset_tag", "user__username")
    autocomplete_fields = ("asset", "user", "department", "location", "assigned_by", "received_by")


@admin.register(AssetTransfer)
class AssetTransferAdmin(admin.ModelAdmin):
    list_display = ("asset", "from_department", "to_department", "transfer_date", "approved_by")
    search_fields = ("asset__asset_tag",)
    autocomplete_fields = ("asset", "from_department", "to_department", "from_location", "to_location", "from_user", "to_user", "approved_by", "processed_by")


@admin.register(MaintenanceRecord)
class MaintenanceRecordAdmin(admin.ModelAdmin):
    list_display = ("asset", "maintenance_type", "status", "date_reported", "cost")
    list_filter = ("maintenance_type", "status")
    search_fields = ("asset__asset_tag", "problem_description")
    autocomplete_fields = ("asset",)


@admin.register(AssetDisposal)
class AssetDisposalAdmin(admin.ModelAdmin):
    list_display = ("asset", "disposal_date", "disposal_method", "disposal_value", "approved_by")
    list_filter = ("disposal_method",)
    autocomplete_fields = ("asset", "approved_by")


@admin.register(AssetDocument)
class AssetDocumentAdmin(admin.ModelAdmin):
    list_display = ("asset", "document_type", "file_name", "uploaded_by", "uploaded_at")
    list_filter = ("document_type",)
    autocomplete_fields = ("asset", "uploaded_by")


@admin.register(AssetAudit)
class AssetAuditAdmin(admin.ModelAdmin):
    list_display = ("asset", "audit_date", "audited_by", "verified")
    list_filter = ("verified",)
    autocomplete_fields = ("asset", "audited_by", "expected_location", "actual_location", "expected_user", "actual_user")
