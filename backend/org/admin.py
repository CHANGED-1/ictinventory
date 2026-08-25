from django.contrib import admin

from .models import AssetCategory, Department, Location, Supplier


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ("name", "code", "manager")
    search_fields = ("name", "code")


@admin.register(Location)
class LocationAdmin(admin.ModelAdmin):
    list_display = ("name", "building", "floor", "room")
    search_fields = ("name", "building", "room")
    list_filter = ("building",)


@admin.register(AssetCategory)
class AssetCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "tag_prefix")
    search_fields = ("name",)


@admin.register(Supplier)
class SupplierAdmin(admin.ModelAdmin):
    list_display = ("company_name", "contact_person", "telephone", "email")
    search_fields = ("company_name", "contact_person", "tax_number")
