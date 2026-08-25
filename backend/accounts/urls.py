from rest_framework.routers import DefaultRouter
from django.urls import path

from .views import AuditLogListView, LoginView, LogoutView, MeView, RoleViewSet, UserViewSet

router = DefaultRouter()
router.register("users", UserViewSet, basename="user")
router.register("roles", RoleViewSet, basename="role")

urlpatterns = [
    path("auth/login/", LoginView.as_view(), name="login"),
    path("auth/logout/", LogoutView.as_view(), name="logout"),
    path("auth/me/", MeView.as_view(), name="me"),
    path("audit-log/", AuditLogListView.as_view(), name="audit-log"),
] + router.urls
