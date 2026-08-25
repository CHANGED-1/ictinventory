from django.urls import path

from .views import (
    AssetRegisterReportView, AssetsByConditionStatusReportView,
    AssetsByDepartmentReportView, DashboardView, DisposalReportView,
    MaintenanceExpenditureReportView, WarrantyReportView,
)

urlpatterns = [
    path("dashboard/", DashboardView.as_view(), name="dashboard"),
    path("asset-register/", AssetRegisterReportView.as_view(), name="report-asset-register"),
    path("assets-by-department/", AssetsByDepartmentReportView.as_view(), name="report-by-department"),
    path("assets-by-condition-status/", AssetsByConditionStatusReportView.as_view(), name="report-by-condition-status"),
    path("warranty/", WarrantyReportView.as_view(), name="report-warranty"),
    path("maintenance-expenditure/", MaintenanceExpenditureReportView.as_view(), name="report-maintenance-expenditure"),
    path("disposals/", DisposalReportView.as_view(), name="report-disposals"),
]
