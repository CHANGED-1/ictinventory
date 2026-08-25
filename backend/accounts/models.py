"""
accounts app
Guide §5.1 (users) and §5.2 (roles), §20 (Security & Access Control).
"""
from django.contrib.auth.models import AbstractUser
from django.db import models


class Role(models.Model):
    """Guide §5.2 — roles table."""

    SUPER_ADMIN = "SUPER_ADMIN"
    ICT_ADMIN = "ICT_ADMIN"
    ICT_OFFICER = "ICT_OFFICER"
    DEPT_MANAGER = "DEPT_MANAGER"
    AUDITOR = "AUDITOR"
    NORMAL_USER = "NORMAL_USER"

    ROLE_CHOICES = [
        (SUPER_ADMIN, "Super Administrator"),
        (ICT_ADMIN, "ICT Administrator"),
        (ICT_OFFICER, "ICT Officer"),
        (DEPT_MANAGER, "Department Manager"),
        (AUDITOR, "Auditor"),
        (NORMAL_USER, "Normal User"),
    ]

    name = models.CharField(max_length=50, choices=ROLE_CHOICES, unique=True)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.get_name_display()


class User(AbstractUser):
    """
    Guide §5.1 — users table.

    Extends Django's AbstractUser (which already provides username, email,
    password, first_name, last_name, is_active) with the role/department
    links called for in the guide.
    """

    role = models.ForeignKey(
        Role, on_delete=models.PROTECT, null=True, blank=True, related_name="users"
    )
    department = models.ForeignKey(
        "org.Department",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="staff",
    )
    phone_number = models.CharField(max_length=30, blank=True)

    # Guide §20 — 2FA flag for administrators
    two_factor_enabled = models.BooleanField(default=False)

    def __str__(self):
        return self.get_full_name() or self.username

    # ---- Convenience helpers used across the codebase & permission checks ----
    @property
    def is_ict_admin(self):
        return self.is_superuser or (self.role_id and self.role.name in {Role.SUPER_ADMIN, Role.ICT_ADMIN})

    @property
    def is_ict_officer(self):
        return self.role_id and self.role.name == Role.ICT_OFFICER

    @property
    def is_auditor(self):
        return self.role_id and self.role.name == Role.AUDITOR


class AuditLogEntry(models.Model):
    """
    Guide §20 — 'Full audit logging of create/update/delete actions'.
    Populated by accounts.middleware.AuditLogMiddleware and by
    signal handlers registered in the other apps.
    """

    ACTION_CREATE = "CREATE"
    ACTION_UPDATE = "UPDATE"
    ACTION_DELETE = "DELETE"
    ACTION_LOGIN = "LOGIN"
    ACTION_LOGOUT = "LOGOUT"

    ACTION_CHOICES = [
        (ACTION_CREATE, "Create"),
        (ACTION_UPDATE, "Update"),
        (ACTION_DELETE, "Delete"),
        (ACTION_LOGIN, "Login"),
        (ACTION_LOGOUT, "Logout"),
    ]

    user = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, blank=True, related_name="audit_log_entries"
    )
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    model_name = models.CharField(max_length=100, blank=True)
    object_id = models.CharField(max_length=100, blank=True)
    object_repr = models.CharField(max_length=255, blank=True)
    changes = models.JSONField(blank=True, null=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Audit log entry"
        verbose_name_plural = "Audit log entries"

    def __str__(self):
        return f"{self.created_at:%Y-%m-%d %H:%M} {self.user} {self.action} {self.model_name}"
