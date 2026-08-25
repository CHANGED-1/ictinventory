from django.contrib import admin

from .models import Asset, AssetComponent


class AssetComponentInline(admin.TabularInline):
    model = AssetComponent
    extra = 0


@admin.register(Asset)
class AssetAdmin(admin.ModelAdmin):
    list_display = (
        "asset_tag", "asset_name", "category", "status", "condition",
        "department", "current_user", "location", "warranty_end",
    )
    list_filter = ("status", "condition", "category", "department")
    search_fields = ("asset_tag", "asset_name", "serial_number", "current_user__username")
    autocomplete_fields = ("category", "supplier", "location", "department", "current_user")
    readonly_fields = ("created_at", "updated_at")
    inlines = [AssetComponentInline]
    fieldsets = (
        ("Identification", {"fields": ("asset_tag", "asset_name", "category", "brand", "model", "serial_number", "manufacturer", "description")}),
        ("Status", {"fields": ("status", "condition")}),
        ("Financial", {"fields": ("purchase_date", "purchase_cost", "supplier", "warranty_start", "warranty_end")}),
        ("Assignment", {"fields": ("location", "department", "current_user")}),
        ("Network (if applicable)", {"fields": ("operating_system", "ip_address", "mac_address", "hostname")}),
        ("Other", {"fields": ("remarks", "created_at", "updated_at")}),
    )
