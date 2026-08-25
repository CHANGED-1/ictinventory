"""
assets app — the heart of the schema.
Guide §5.6 (assets), §6 (status/condition), §14 (components), §21 (numbering).
"""
from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone


class AssetStatus(models.TextChoices):
    """Guide §6.1 — operational lifecycle status."""

    AVAILABLE = "AVAILABLE", "Available"
    ASSIGNED = "ASSIGNED", "Assigned"
    IN_REPAIR = "IN_REPAIR", "In Repair"
    LOST = "LOST", "Lost"
    STOLEN = "STOLEN", "Stolen"
    DAMAGED = "DAMAGED", "Damaged"
    DISPOSED = "DISPOSED", "Disposed"
    RETIRED = "RETIRED", "Retired"
    IN_STORAGE = "IN_STORAGE", "In Storage"


class AssetCondition(models.TextChoices):
    """Guide §6.2 — physical condition, independent of status."""

    NEW = "NEW", "New"
    EXCELLENT = "EXCELLENT", "Excellent"
    GOOD = "GOOD", "Good"
    FAIR = "FAIR", "Fair"
    POOR = "POOR", "Poor"
    DAMAGED = "DAMAGED", "Damaged"


class Asset(models.Model):
    """
    Guide §5.6 — the central table. Almost every other table references this one.

    Note (Guide §21 — design decision): the primary key is the surrogate
    `id`, never the human-facing `asset_tag`. This keeps the schema stable
    even if the organization's tagging convention changes later.
    """

    asset_tag = models.CharField(max_length=50, unique=True, db_index=True)
    asset_name = models.CharField(max_length=200)

    category = models.ForeignKey(
        "org.AssetCategory", on_delete=models.PROTECT, related_name="assets"
    )

    brand = models.CharField(max_length=100, blank=True)
    model = models.CharField(max_length=100, blank=True)
    serial_number = models.CharField(max_length=150, blank=True, unique=True, null=True)
    manufacturer = models.CharField(max_length=150, blank=True)
    description = models.TextField(blank=True)

    status = models.CharField(
        max_length=20, choices=AssetStatus.choices, default=AssetStatus.AVAILABLE, db_index=True
    )
    condition = models.CharField(
        max_length=20, choices=AssetCondition.choices, default=AssetCondition.GOOD
    )

    purchase_date = models.DateField(null=True, blank=True)
    purchase_cost = models.DecimalField(
        max_digits=15, decimal_places=2, null=True, blank=True,
        validators=[MinValueValidator(0)],
    )
    supplier = models.ForeignKey(
        "org.Supplier", on_delete=models.SET_NULL, null=True, blank=True, related_name="assets"
    )

    warranty_start = models.DateField(null=True, blank=True)
    warranty_end = models.DateField(null=True, blank=True, db_index=True)

    location = models.ForeignKey(
        "org.Location", on_delete=models.SET_NULL, null=True, blank=True, related_name="assets"
    )
    department = models.ForeignKey(
        "org.Department", on_delete=models.SET_NULL, null=True, blank=True, related_name="assets"
    )
    current_user = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True, related_name="assigned_assets"
    )

    # Networked / computing device fields
    operating_system = models.CharField(max_length=100, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    mac_address = models.CharField(max_length=17, blank=True)
    hostname = models.CharField(max_length=150, blank=True)

    remarks = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["asset_tag"]
        indexes = [
            models.Index(fields=["status"]),
            models.Index(fields=["condition"]),
            models.Index(fields=["warranty_end"]),
        ]

    def __str__(self):
        return f"{self.asset_tag} — {self.asset_name}"

    # ------------------------------------------------------------------
    # Guide §21 — asset numbering convention: <ORG>-<CATEGORY>-NNNNNN
    # ------------------------------------------------------------------
    @classmethod
    def generate_asset_tag(cls, category, org_prefix="ICT"):
        """
        Generates the next sequential tag for a category, e.g. ICT-LAP-000001.
        Sequence is derived from the count of existing assets in that
        category, zero-padded to 6 digits, per Guide §21.
        """
        prefix = f"{org_prefix}-{category.tag_prefix.upper()}-"
        last = (
            cls.objects.filter(asset_tag__startswith=prefix)
            .order_by("-asset_tag")
            .first()
        )
        next_seq = 1
        if last:
            try:
                next_seq = int(last.asset_tag.replace(prefix, "")) + 1
            except ValueError:
                next_seq = cls.objects.filter(category=category).count() + 1
        return f"{prefix}{next_seq:06d}"

    def save(self, *args, **kwargs):
        if not self.asset_tag:
            self.asset_tag = self.generate_asset_tag(self.category)
        super().save(*args, **kwargs)

    # ------------------------------------------------------------------
    # Guide §18/§19 — warranty alert helper
    # ------------------------------------------------------------------
    @property
    def warranty_days_remaining(self):
        if not self.warranty_end:
            return None
        return (self.warranty_end - timezone.now().date()).days


class AssetComponent(models.Model):
    """
    Guide §14 — optional granular component tracking, e.g. for servers
    and desktops built from replaceable parts.
    """

    asset = models.ForeignKey(Asset, on_delete=models.CASCADE, related_name="components")
    component_type = models.CharField(max_length=100, help_text="e.g. RAM, SSD, PSU")
    manufacturer = models.CharField(max_length=150, blank=True)
    model = models.CharField(max_length=150, blank=True)
    serial_number = models.CharField(max_length=150, blank=True)
    capacity = models.CharField(max_length=50, blank=True, help_text="e.g. 16GB, 512GB")
    condition = models.CharField(
        max_length=20, choices=AssetCondition.choices, default=AssetCondition.GOOD
    )
    purchase_date = models.DateField(null=True, blank=True)
    replacement_date = models.DateField(null=True, blank=True)
    remarks = models.TextField(blank=True)

    class Meta:
        ordering = ["asset", "component_type"]

    def __str__(self):
        return f"{self.component_type} for {self.asset.asset_tag}"
