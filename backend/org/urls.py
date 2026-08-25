from rest_framework.routers import DefaultRouter

from .views import AssetCategoryViewSet, DepartmentViewSet, LocationViewSet, SupplierViewSet

router = DefaultRouter()
router.register("departments", DepartmentViewSet, basename="department")
router.register("locations", LocationViewSet, basename="location")
router.register("categories", AssetCategoryViewSet, basename="assetcategory")
router.register("suppliers", SupplierViewSet, basename="supplier")

urlpatterns = router.urls
