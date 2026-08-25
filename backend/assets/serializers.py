from rest_framework import serializers

from .models import Asset, AssetComponent


class AssetComponentSerializer(serializers.ModelSerializer):
    class Meta:
        model = AssetComponent
        fields = [
            "id", "asset", "component_type", "manufacturer", "model", "serial_number",
            "capacity", "condition", "purchase_date", "replacement_date", "remarks",
        ]


class AssetListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views (Guide §19 asset register)."""

    category_name = serializers.CharField(source="category.name", read_only=True)
    department_name = serializers.CharField(source="department.name", read_only=True, default="")
    current_user_name = serializers.CharField(source="current_user.get_full_name", read_only=True, default="")
    location_name = serializers.CharField(source="location.name", read_only=True, default="")
    warranty_days_remaining = serializers.IntegerField(read_only=True)

    class Meta:
        model = Asset
        fields = [
            "id", "asset_tag", "asset_name", "category", "category_name", "brand", "model",
            "serial_number", "status", "condition", "department", "department_name",
            "current_user", "current_user_name", "location", "location_name",
            "warranty_end", "warranty_days_remaining",
        ]


class AssetDetailSerializer(serializers.ModelSerializer):
    """Full asset record, including nested components (Guide §5.6 + §14)."""

    components = AssetComponentSerializer(many=True, read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True)
    supplier_name = serializers.CharField(source="supplier.company_name", read_only=True, default="")
    department_name = serializers.CharField(source="department.name", read_only=True, default="")
    current_user_name = serializers.CharField(source="current_user.get_full_name", read_only=True, default="")
    location_name = serializers.CharField(source="location.name", read_only=True, default="")
    warranty_days_remaining = serializers.IntegerField(read_only=True)

    class Meta:
        model = Asset
        fields = [
            "id", "asset_tag", "asset_name", "category", "category_name", "brand", "model",
            "serial_number", "manufacturer", "description", "status", "condition",
            "purchase_date", "purchase_cost", "supplier", "supplier_name",
            "warranty_start", "warranty_end", "warranty_days_remaining",
            "location", "location_name", "department", "department_name",
            "current_user", "current_user_name",
            "operating_system", "ip_address", "mac_address", "hostname",
            "remarks", "components", "created_at", "updated_at",
        ]
        read_only_fields = ["asset_tag", "created_at", "updated_at"]
