"""
Keeps the denormalized "current" pointers on Asset (current_user, department,
location) in sync whenever a new assignment or transfer is recorded — so
reads (e.g. the dashboard, QR-code lookup) never need to join through the
history tables to answer "who has this right now".
"""
from django.db.models.signals import post_save
from django.dispatch import receiver

from assets.models import Asset, AssetStatus
from .models import AssetAssignment, AssetTransfer


@receiver(post_save, sender=AssetAssignment)
def sync_asset_on_assignment(sender, instance, created, **kwargs):
    asset = instance.asset
    if instance.returned_date is None:
        # Active assignment: asset is now with this user.
        asset.current_user = instance.user
        if instance.department_id:
            asset.department = instance.department
        if instance.location_id:
            asset.location = instance.location
        if asset.status not in {AssetStatus.DISPOSED, AssetStatus.LOST, AssetStatus.STOLEN}:
            asset.status = AssetStatus.ASSIGNED
    else:
        # Returned: only clear current_user if this was the asset's active holder.
        if asset.current_user_id == instance.user_id:
            asset.current_user = None
            if asset.status == AssetStatus.ASSIGNED:
                asset.status = AssetStatus.AVAILABLE
    asset.save(update_fields=["current_user", "department", "location", "status", "updated_at"])


@receiver(post_save, sender=AssetTransfer)
def sync_asset_on_transfer(sender, instance, created, **kwargs):
    asset = instance.asset
    changed_fields = []
    if instance.to_department_id:
        asset.department = instance.to_department
        changed_fields.append("department")
    if instance.to_location_id:
        asset.location = instance.to_location
        changed_fields.append("location")
    if instance.to_user_id:
        asset.current_user = instance.to_user
        changed_fields.append("current_user")
    if changed_fields:
        asset.save(update_fields=changed_fields + ["updated_at"])
