"""
Guide §20 — 'Full audit logging of create/update/delete actions'.

Generic post_save / post_delete listeners for every lifecycle-relevant
model, writing a row to AuditLogEntry. Kept intentionally simple (no
diffing of field-level changes) — swap in django-simple-history if
field-level diffs become a requirement.
"""
from django.db.models.signals import post_delete, post_save

from .models import AuditLogEntry

_TRACKED_APPS = {"assets", "lifecycle", "org"}


def _log(instance, action):
    AuditLogEntry.objects.create(
        action=action,
        model_name=instance.__class__.__name__,
        object_id=str(instance.pk),
        object_repr=str(instance)[:255],
    )


def _on_save(sender, instance, created, **kwargs):
    _log(instance, AuditLogEntry.ACTION_CREATE if created else AuditLogEntry.ACTION_UPDATE)


def _on_delete(sender, instance, **kwargs):
    _log(instance, AuditLogEntry.ACTION_DELETE)


def connect_audit_signals():
    from django.apps import apps

    for model in apps.get_models():
        if model._meta.app_label in _TRACKED_APPS and model.__name__ != "AuditLogEntry":
            post_save.connect(_on_save, sender=model, weak=False)
            post_delete.connect(_on_delete, sender=model, weak=False)
