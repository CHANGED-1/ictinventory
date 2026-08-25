from rest_framework.routers import DefaultRouter

from .views import (
    AssetAssignmentViewSet, AssetAuditViewSet, AssetDisposalViewSet,
    AssetDocumentViewSet, AssetTransferViewSet, MaintenanceRecordViewSet,
)

router = DefaultRouter()
router.register("assignments", AssetAssignmentViewSet, basename="assetassignment")
router.register("transfers", AssetTransferViewSet, basename="assettransfer")
router.register("maintenance", MaintenanceRecordViewSet, basename="maintenancerecord")
router.register("disposals", AssetDisposalViewSet, basename="assetdisposal")
router.register("documents", AssetDocumentViewSet, basename="assetdocument")
router.register("audits", AssetAuditViewSet, basename="assetaudit")

urlpatterns = router.urls
