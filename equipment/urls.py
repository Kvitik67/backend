from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    EmployeeViewSet,
    EquipmentExportView,
    EquipmentTypeViewSet,
    EquipmentViewSet,
    LocationViewSet,
    MovementViewSet,
    RepairViewSet,
    ReportView,
    StatsView,
    WriteOffViewSet,
)

router = DefaultRouter()
router.register("equipment-types", EquipmentTypeViewSet, basename="equipment-type")
router.register("locations", LocationViewSet, basename="location")
router.register("employees", EmployeeViewSet, basename="employee")
router.register("equipment", EquipmentViewSet, basename="equipment")
router.register("movements", MovementViewSet, basename="movement")
router.register("repairs", RepairViewSet, basename="repair")
router.register("write-offs", WriteOffViewSet, basename="write-off")

urlpatterns = [
    path("stats/", StatsView.as_view(), name="stats"),
    path("reports/", ReportView.as_view(), name="reports"),
    path("reports/export.csv", EquipmentExportView.as_view(), name="equipment-export"),
    path("", include(router.urls)),
]
