from rest_framework import serializers

from .models import AssetCategory, Department, Location, Supplier


class DepartmentSerializer(serializers.ModelSerializer):
    manager_name = serializers.CharField(source="manager.get_full_name", read_only=True, default="")

    class Meta:
        model = Department
        fields = ["id", "name", "code", "description", "manager", "manager_name", "created_at"]


class LocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Location
        fields = ["id", "name", "building", "floor", "room", "description"]


class AssetCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = AssetCategory
        fields = ["id", "name", "description", "tag_prefix"]


class SupplierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Supplier
        fields = ["id", "company_name", "contact_person", "telephone", "email", "address", "tax_number", "created_at"]
