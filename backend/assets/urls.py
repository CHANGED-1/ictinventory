from rest_framework.routers import DefaultRouter

from .views import AssetComponentViewSet, AssetViewSet

router = DefaultRouter()
router.register("assets", AssetViewSet, basename="asset")
router.register("asset-components", AssetComponentViewSet, basename="assetcomponent")

urlpatterns = router.urls
