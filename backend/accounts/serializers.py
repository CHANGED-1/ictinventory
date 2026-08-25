from django.contrib.auth import authenticate
from rest_framework import serializers

from .models import AuditLogEntry, Role, User


class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Role
        fields = ["id", "name", "description"]


class UserSerializer(serializers.ModelSerializer):
    role_name = serializers.CharField(source="role.get_name_display", read_only=True, default="")
    department_name = serializers.CharField(source="department.name", read_only=True, default="")
    full_name = serializers.CharField(source="get_full_name", read_only=True)

    class Meta:
        model = User
        fields = [
            "id", "username", "first_name", "last_name", "full_name", "email",
            "role", "role_name", "department", "department_name",
            "phone_number", "is_active", "two_factor_enabled", "date_joined",
        ]
        read_only_fields = ["date_joined"]


class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=10)

    class Meta:
        model = User
        fields = ["id", "username", "first_name", "last_name", "email", "role", "department", "phone_number", "password"]

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = authenticate(username=attrs["username"], password=attrs["password"])
        if not user:
            raise serializers.ValidationError("Invalid username or password.")
        if not user.is_active:
            raise serializers.ValidationError("This account is disabled.")
        attrs["user"] = user
        return attrs


class AuditLogEntrySerializer(serializers.ModelSerializer):
    user_display = serializers.CharField(source="user.get_full_name", read_only=True, default="")

    class Meta:
        model = AuditLogEntry
        fields = [
            "id", "user", "user_display", "action", "model_name", "object_id",
            "object_repr", "changes", "ip_address", "created_at",
        ]
