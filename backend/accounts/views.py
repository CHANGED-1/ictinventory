from rest_framework import generics, permissions, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import AuditLogEntry, Role, User
from .serializers import (
    AuditLogEntrySerializer, LoginSerializer, RoleSerializer, UserCreateSerializer,
    UserSerializer,
)


class IsICTAdmin(permissions.BasePermission):
    """Guide §20 — only ICT Administrators (or superusers) manage users/roles."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_ict_admin)


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        token, _ = Token.objects.get_or_create(user=user)
        AuditLogEntry.objects.create(
            user=user, action=AuditLogEntry.ACTION_LOGIN,
            model_name="User", object_id=str(user.pk), object_repr=str(user),
            ip_address=getattr(request, "client_ip", None),
        )
        return Response({"token": token.key, "user": UserSerializer(user).data})


class LogoutView(APIView):
    def post(self, request):
        AuditLogEntry.objects.create(
            user=request.user, action=AuditLogEntry.ACTION_LOGOUT,
            model_name="User", object_id=str(request.user.pk), object_repr=str(request.user),
            ip_address=getattr(request, "client_ip", None),
        )
        request.user.auth_token.delete()
        return Response(status=204)


class MeView(APIView):
    def get(self, request):
        return Response(UserSerializer(request.user).data)


class RoleViewSet(viewsets.ModelViewSet):
    queryset = Role.objects.all()
    serializer_class = RoleSerializer
    permission_classes = [IsICTAdmin]


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.select_related("role", "department").all()
    search_fields = ["username", "first_name", "last_name", "email"]
    filterset_fields = ["role", "department", "is_active"]

    def get_serializer_class(self):
        if self.action == "create":
            return UserCreateSerializer
        return UserSerializer

    def get_permissions(self):
        if self.action in {"create", "update", "partial_update", "destroy"}:
            return [IsICTAdmin()]
        return [permissions.IsAuthenticated()]


class AuditLogListView(generics.ListAPIView):
    """Guide §20 — read-only audit trail, auditors and admins only."""

    queryset = AuditLogEntry.objects.select_related("user").all()
    serializer_class = AuditLogEntrySerializer
    filterset_fields = ["action", "model_name", "user"]
    search_fields = ["object_repr", "model_name"]

    def get_permissions(self):
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if not (user.is_ict_admin or user.is_auditor):
            return AuditLogEntry.objects.none()
        return super().get_queryset()
