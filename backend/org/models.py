"""
org app
Guide §5.3 (departments), §5.4 (locations), §5.5 (asset_categories), §7 (suppliers).
"""
from django.db import models


class Department(models.Model):
    """Guide §5.3."""

    name = models.CharField(max_length=150, unique=True)
    code = models.CharField(max_length=20, unique=True, help_text="Short unique code, e.g. FIN")
    description = models.TextField(blank=True)
    manager = models.ForeignKey(
        "accounts.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="departments_managed",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} ({self.code})"


class Location(models.Model):
    """Guide §5.4 — building/floor/room granularity."""

    name = models.CharField(max_length=150)
    building = models.CharField(max_length=150, blank=True)
    floor = models.CharField(max_length=50, blank=True)
    room = models.CharField(max_length=100, blank=True)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["building", "floor", "room", "name"]
        unique_together = ("building", "floor", "room", "name")

    def __str__(self):
        parts = [p for p in [self.building, self.floor, self.room] if p]
        return f"{self.name} ({', '.join(parts)})" if parts else self.name


class AssetCategory(models.Model):
    """Guide §5.5 — e.g. Laptop, Router, Server."""

    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)

    # Guide §21 — asset tag category prefix, e.g. LAP, DES, MON, PRN, NET, SRV, UPS
    tag_prefix = models.CharField(
        max_length=10,
        unique=True,
        help_text="Prefix used when generating asset tags, e.g. LAP for Laptop.",
    )

    class Meta:
        ordering = ["name"]
        verbose_name_plural = "asset categories"

    def __str__(self):
        return self.name


class Supplier(models.Model):
    """Guide §7."""

    company_name = models.CharField(max_length=200, unique=True)
    contact_person = models.CharField(max_length=150, blank=True)
    telephone = models.CharField(max_length=50, blank=True)
    email = models.EmailField(blank=True)
    address = models.TextField(blank=True)
    tax_number = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["company_name"]

    def __str__(self):
        return self.company_name
