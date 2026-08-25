"""
Seeds baseline reference data matching the Technical Guide:
  - §5.2 roles
  - §5.3 example departments
  - §5.5 example asset categories with §21 tag prefixes
  - one ICT Administrator login so you can sign in immediately

Usage:
    python manage.py seed_demo_data
"""
from django.core.management.base import BaseCommand
from django.db import transaction

from accounts.models import Role, User
from org.models import AssetCategory, Department


class Command(BaseCommand):
    help = "Seed baseline roles, departments, categories, and an admin user."

    @transaction.atomic
    def handle(self, *args, **options):
        roles = {}
        for key, label in Role.ROLE_CHOICES:
            roles[key], _ = Role.objects.get_or_create(name=key, defaults={"description": label})
        self.stdout.write(self.style.SUCCESS(f"Roles ready: {len(roles)}"))

        departments = [
            ("ICT", "ICT"),
            ("Finance", "FIN"),
            ("Human Resources", "HR"),
            ("Administration", "ADM"),
            ("Procurement", "PROC"),
            ("Operations", "OPS"),
        ]
        for name, code in departments:
            Department.objects.get_or_create(name=name, code=code)
        self.stdout.write(self.style.SUCCESS(f"Departments ready: {len(departments)}"))

        categories = [
            ("Laptop", "LAP"), ("Desktop", "DES"), ("Monitor", "MON"),
            ("Printer", "PRN"), ("Router", "NET"), ("Switch", "NET-SW"),
            ("Server", "SRV"), ("UPS", "UPS"), ("Phone", "PHN"), ("Projector", "PRJ"),
        ]
        for name, prefix in categories:
            AssetCategory.objects.get_or_create(name=name, defaults={"tag_prefix": prefix})
        self.stdout.write(self.style.SUCCESS(f"Categories ready: {len(categories)}"))

        ict_dept = Department.objects.get(code="ICT")
        if not User.objects.filter(username="ictadmin").exists():
            admin = User.objects.create_superuser(
                username="ictadmin", email="ictadmin@example.org", password="ChangeMe!12345",
            )
            admin.role = roles[Role.SUPER_ADMIN]
            admin.department = ict_dept
            admin.save()
            self.stdout.write(self.style.SUCCESS("Created superuser 'ictadmin' / 'ChangeMe!12345' — change this password."))
        else:
            self.stdout.write("Superuser 'ictadmin' already exists — skipped.")
