"""
lifecycle app
Guide §8 (assignments), §9 (transfers), §10 (maintenance), §11 (disposal),
§12 (documents), §13 (audits).

Design principle (Guide §1, callout box): every lifecycle event is stored
as its own permanent row rather than overwriting a field on the asset —
this is what makes the system auditable.
"""
from django.db import models

from assets.models import AssetCondition, AssetStatus


class AssetAssignment(models.Model):
    """Guide §8 — assignment history (who has the asset, and since when)."""

    asset = models.ForeignKey("assets.Asset", on_delete=models.CASCADE, related_name="assignments")
    user = models.ForeignKey(
        "accounts.User", on_delete=models.PROTECT, related_name="asset_assignments_received"
    )
    department = models.ForeignKey(
        "org.Department", on_delete=models.SET_NULL, null=True, blank=True, related_name="asset_assignments"
    )
    location = models.ForeignKey(
        "org.Location", on_delete=models.SET_NULL, null=True, blank=True, related_name="asset_assignments"
    )

    assigned_date = models.DateField()
    returned_date = models.DateField(null=True, blank=True)

    assigned_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True,
        related_name="asset_assignments_processed",
    )
    received_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True,
        related_name="asset_assignments_acknowledged",
    )

    condition_at_assignment = models.CharField(max_length=20, choices=AssetCondition.choices)
    condition_at_return = models.CharField(max_length=20, choices=AssetCondition.choices, blank=True)

    remarks = models.TextField(blank=True)

    class Meta:
        ordering = ["-assigned_date"]
        constraints = [
            # Guide §8 — an asset can only have one *open* (not yet returned) assignment.
            models.UniqueConstraint(
                fields=["asset"],
                condition=models.Q(returned_date__isnull=True),
                name="unique_open_assignment_per_asset",
            )
        ]

    def __str__(self):
        return f"{self.asset.asset_tag} -> {self.user} ({self.assigned_date})"

    @property
    def is_active(self):
        return self.returned_date is None


class AssetTransfer(models.Model):
    """Guide §9 — administrative movement of an asset between departments/locations."""

    asset = models.ForeignKey("assets.Asset", on_delete=models.CASCADE, related_name="transfers")

    from_department = models.ForeignKey(
        "org.Department", on_delete=models.SET_NULL, null=True, blank=True, related_name="transfers_out"
    )
    to_department = models.ForeignKey(
        "org.Department", on_delete=models.SET_NULL, null=True, blank=True, related_name="transfers_in"
    )
    from_location = models.ForeignKey(
        "org.Location", on_delete=models.SET_NULL, null=True, blank=True, related_name="transfers_out"
    )
    to_location = models.ForeignKey(
        "org.Location", on_delete=models.SET_NULL, null=True, blank=True, related_name="transfers_in"
    )
    from_user = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True, related_name="transfers_out"
    )
    to_user = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True, related_name="transfers_in"
    )

    transfer_date = models.DateField()
    reason = models.TextField(blank=True)
    approved_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True, related_name="transfers_approved"
    )
    processed_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True, related_name="transfers_processed"
    )
    remarks = models.TextField(blank=True)

    class Meta:
        ordering = ["-transfer_date"]

    def __str__(self):
        return f"Transfer of {self.asset.asset_tag} on {self.transfer_date}"


class MaintenanceType(models.TextChoices):
    PREVENTIVE = "PREVENTIVE", "Preventive"
    CORRECTIVE = "CORRECTIVE", "Corrective"
    UPGRADE = "UPGRADE", "Upgrade"


class MaintenanceStatus(models.TextChoices):
    REPORTED = "REPORTED", "Reported"
    IN_PROGRESS = "IN_PROGRESS", "In Progress"
    COMPLETED = "COMPLETED", "Completed"


class MaintenanceRecord(models.Model):
    """Guide §10 — full service/repair history for an asset."""

    asset = models.ForeignKey("assets.Asset", on_delete=models.CASCADE, related_name="maintenance_records")
    maintenance_type = models.CharField(max_length=20, choices=MaintenanceType.choices)
    problem_description = models.TextField()
    service_provider = models.CharField(max_length=200, blank=True)
    technician = models.CharField(max_length=150, blank=True)

    date_reported = models.DateField()
    date_started = models.DateField(null=True, blank=True)
    date_completed = models.DateField(null=True, blank=True)

    cost = models.DecimalField(max_digits=15, decimal_places=2, null=True, blank=True)
    status = models.CharField(
        max_length=20, choices=MaintenanceStatus.choices, default=MaintenanceStatus.REPORTED
    )
    parts_replaced = models.TextField(blank=True)
    solution = models.TextField(blank=True)
    next_service_date = models.DateField(null=True, blank=True)
    remarks = models.TextField(blank=True)

    class Meta:
        ordering = ["-date_reported"]

    def __str__(self):
        return f"Maintenance on {self.asset.asset_tag} ({self.date_reported})"


class DisposalMethod(models.TextChoices):
    """Guide §11."""

    SALE = "SALE", "Sale"
    DONATION = "DONATION", "Donation"
    RECYCLE = "RECYCLE", "Recycle"
    SCRAP = "SCRAP", "Scrap"
    RETURN_TO_SUPPLIER = "RETURN_TO_SUPPLIER", "Return to Supplier"
    DESTRUCTION = "DESTRUCTION", "Destruction"


class AssetDisposal(models.Model):
    """
    Guide §11 — disposal is a formal, approved event, not a delete.
    On save, the linked asset's status is automatically set to DISPOSED.
    """

    asset = models.OneToOneField("assets.Asset", on_delete=models.PROTECT, related_name="disposal")
    disposal_date = models.DateField()
    disposal_method = models.CharField(max_length=30, choices=DisposalMethod.choices)
    reason = models.TextField(blank=True)
    approved_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True, related_name="disposals_approved"
    )
    disposal_value = models.DecimalField(max_digits=15, decimal_places=2, null=True, blank=True)
    recipient = models.CharField(max_length=200, blank=True)
    certificate_number = models.CharField(max_length=100, blank=True)
    remarks = models.TextField(blank=True)

    class Meta:
        ordering = ["-disposal_date"]

    def __str__(self):
        return f"Disposal of {self.asset.asset_tag} on {self.disposal_date}"

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        # Guide §11: "The asset should then automatically become status = DISPOSED"
        if self.asset.status != AssetStatus.DISPOSED:
            self.asset.status = AssetStatus.DISPOSED
            self.asset.save(update_fields=["status", "updated_at"])


class DocumentType(models.TextChoices):
    """Guide §12."""

    INVOICE = "INVOICE", "Purchase Invoice"
    WARRANTY_CERT = "WARRANTY_CERT", "Warranty Certificate"
    DELIVERY_NOTE = "DELIVERY_NOTE", "Delivery Note"
    HANDOVER_FORM = "HANDOVER_FORM", "Asset Handover Form"
    MAINTENANCE_RECEIPT = "MAINTENANCE_RECEIPT", "Maintenance Receipt"
    DISPOSAL_CERT = "DISPOSAL_CERT", "Disposal Certificate"
    PROCUREMENT_DOC = "PROCUREMENT_DOC", "Procurement Document"
    OTHER = "OTHER", "Other"


def asset_document_upload_path(instance, filename):
    return f"asset_documents/{instance.asset.asset_tag}/{filename}"


class AssetDocument(models.Model):
    """Guide §12 — attachments (invoices, warranty certs, handover forms, etc.)."""

    asset = models.ForeignKey("assets.Asset", on_delete=models.CASCADE, related_name="documents")
    document_type = models.CharField(max_length=30, choices=DocumentType.choices)
    file = models.FileField(upload_to=asset_document_upload_path)
    file_name = models.CharField(max_length=255, blank=True)
    uploaded_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True, related_name="documents_uploaded"
    )
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-uploaded_at"]

    def __str__(self):
        return f"{self.get_document_type_display()} for {self.asset.asset_tag}"

    def save(self, *args, **kwargs):
        if not self.file_name and self.file:
            self.file_name = self.file.name
        super().save(*args, **kwargs)


class AssetAudit(models.Model):
    """
    Guide §13 — periodic physical verification. Compares what the system
    expects against what is physically found.
    """

    asset = models.ForeignKey("assets.Asset", on_delete=models.CASCADE, related_name="audits")
    audit_date = models.DateField()
    audited_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True, related_name="audits_performed"
    )

    expected_location = models.ForeignKey(
        "org.Location", on_delete=models.SET_NULL, null=True, blank=True, related_name="audits_expected"
    )
    actual_location = models.ForeignKey(
        "org.Location", on_delete=models.SET_NULL, null=True, blank=True, related_name="audits_actual"
    )
    expected_user = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True, related_name="audits_expected_user"
    )
    actual_user = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True, related_name="audits_actual_user"
    )

    condition_found = models.CharField(max_length=20, choices=AssetCondition.choices, blank=True)
    status_found = models.CharField(max_length=20, choices=AssetStatus.choices, blank=True)
    verified = models.BooleanField(default=False)
    remarks = models.TextField(blank=True)

    class Meta:
        ordering = ["-audit_date"]

    def __str__(self):
        return f"Audit of {self.asset.asset_tag} on {self.audit_date}"

    def save(self, *args, **kwargs):
        # Auto-compute `verified`: does actual match expected on both axes?
        self.verified = (
            self.expected_location_id == self.actual_location_id
            and self.expected_user_id == self.actual_user_id
        )
        super().save(*args, **kwargs)
