import csv
from datetime import timedelta

from django.db.models import Count, Q, Sum
from django.http import HttpResponse
from django.utils import timezone
from rest_framework import mixins, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsEditorRole

from .models import (
    Employee,
    Equipment,
    EquipmentType,
    Location,
    Movement,
    Repair,
    WriteOff,
)
from .serializers import (
    EmployeeSerializer,
    EquipmentSerializer,
    EquipmentTypeSerializer,
    LocationSerializer,
    MovementSerializer,
    RepairSerializer,
    WriteOffSerializer,
)
from .services import apply_movement, apply_repair, apply_write_off


class EquipmentTypeViewSet(viewsets.ModelViewSet):
    queryset = EquipmentType.objects.annotate(equipment_count=Count("equipment")).order_by("name")
    serializer_class = EquipmentTypeSerializer
    permission_classes = [IsEditorRole]
    search_fields = ["name", "description"]
    filterset_fields = ["category"]


class LocationViewSet(viewsets.ModelViewSet):
    queryset = Location.objects.annotate(equipment_count=Count("equipment")).order_by("name")
    serializer_class = LocationSerializer
    permission_classes = [IsEditorRole]
    search_fields = ["name", "building", "room"]
    filterset_fields = []


class EmployeeViewSet(viewsets.ModelViewSet):
    queryset = (
        Employee.objects.select_related("location", "user")
        .annotate(equipment_count=Count("equipment"))
        .order_by("full_name")
    )
    serializer_class = EmployeeSerializer
    permission_classes = [IsEditorRole]
    search_fields = ["full_name", "position", "department", "email", "phone"]
    filterset_fields = ["is_active", "department", "location"]


class EquipmentViewSet(viewsets.ModelViewSet):
    queryset = (
        Equipment.objects.select_related("type", "location", "employee")
        .all()
        .order_by("inventory_number")
    )
    serializer_class = EquipmentSerializer
    permission_classes = [IsEditorRole]
    search_fields = ["inventory_number", "name", "serial_number", "manufacturer", "model_name"]
    filterset_fields = ["status", "type", "location", "employee"]
    ordering_fields = ["inventory_number", "name", "price", "purchase_date", "created_at"]
    ordering = ["inventory_number"]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    def get_queryset(self):
        qs = super().get_queryset()
        ordering = self.request.query_params.get("ordering")
        allowed = set(self.ordering_fields)
        if ordering and ordering.lstrip("-") in allowed:
            qs = qs.order_by(ordering)
        return qs

    @action(detail=True, methods=["get"])
    def history(self, request, pk=None):
        equipment = self.get_object()
        write_off = getattr(equipment, "write_off", None)
        return Response(
            {
                "movements": MovementSerializer(
                    equipment.movements.select_related("employee", "location", "created_by"),
                    many=True,
                ).data,
                "repairs": RepairSerializer(equipment.repairs.all(), many=True).data,
                "write_off": WriteOffSerializer(write_off).data if write_off else None,
            }
        )


class MovementViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    queryset = Movement.objects.select_related(
        "equipment", "employee", "location", "created_by"
    ).all()
    serializer_class = MovementSerializer
    permission_classes = [IsEditorRole]
    search_fields = ["equipment__inventory_number", "equipment__name", "comment"]
    filterset_fields = ["equipment", "movement_type", "employee", "location"]

    def perform_create(self, serializer):
        movement = serializer.save(created_by=self.request.user)
        apply_movement(movement)


class RepairViewSet(viewsets.ModelViewSet):
    queryset = Repair.objects.select_related("equipment", "created_by").all()
    serializer_class = RepairSerializer
    permission_classes = [IsEditorRole]
    search_fields = ["equipment__inventory_number", "equipment__name", "problem", "contractor"]
    filterset_fields = ["status", "equipment"]

    def perform_create(self, serializer):
        repair = serializer.save(created_by=self.request.user)
        apply_repair(repair)

    def perform_update(self, serializer):
        repair = serializer.save()
        apply_repair(repair)


class WriteOffViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    queryset = WriteOff.objects.select_related("equipment", "created_by").all()
    serializer_class = WriteOffSerializer
    permission_classes = [IsEditorRole]
    search_fields = ["equipment__inventory_number", "equipment__name", "act_number", "reason"]
    filterset_fields = ["equipment"]

    def perform_create(self, serializer):
        write_off = serializer.save(created_by=self.request.user)
        apply_write_off(write_off)


class StatsView(APIView):
    """Сводные показатели для дашборда."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        today = timezone.localdate()
        equipment = Equipment.objects.all()
        active = equipment.exclude(status=Equipment.Status.WRITTEN_OFF)

        by_status = {
            row["status"]: row["count"]
            for row in equipment.values("status").annotate(count=Count("id"))
        }
        status_labels = dict(Equipment.Status.choices)
        status_stats = [
            {"status": key, "label": label, "count": by_status.get(key, 0)}
            for key, label in status_labels.items()
        ]

        by_type = list(
            EquipmentType.objects.annotate(
                count=Count("equipment", filter=Q(equipment__status__in=[
                    Equipment.Status.IN_STOCK,
                    Equipment.Status.IN_USE,
                    Equipment.Status.UNDER_REPAIR,
                ])),
                total_price=Sum("equipment__price", filter=Q(equipment__status__in=[
                    Equipment.Status.IN_STOCK,
                    Equipment.Status.IN_USE,
                    Equipment.Status.UNDER_REPAIR,
                ])),
            )
            .filter(count__gt=0)
            .order_by("-count")
            .values("id", "name", "count", "total_price")
        )

        recent_movements = MovementSerializer(
            Movement.objects.select_related(
                "equipment", "employee", "location", "created_by"
            )[:8],
            many=True,
        ).data

        recent_repairs = RepairSerializer(
            Repair.objects.select_related("equipment").filter(
                status=Repair.Status.IN_PROGRESS
            )[:5],
            many=True,
        ).data

        total_price = active.aggregate(total=Sum("price"))["total"] or 0
        warranty_soon = active.filter(
            warranty_until__range=(today, today + timedelta(days=30))
        ).count()

        return Response(
            {
                "total_equipment": equipment.count(),
                "active_equipment": active.count(),
                "total_price": total_price,
                "employees": Employee.objects.filter(is_active=True).count(),
                "locations": Location.objects.count(),
                "repairs_in_progress": Repair.objects.filter(
                    status=Repair.Status.IN_PROGRESS
                ).count(),
                "warranty_soon": warranty_soon,
                "by_status": status_stats,
                "by_type": by_type,
                "recent_movements": recent_movements,
                "recent_repairs": recent_repairs,
            }
        )


class ReportView(APIView):
    """Данные для страницы отчётов."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        active_statuses = [
            Equipment.Status.IN_STOCK,
            Equipment.Status.IN_USE,
            Equipment.Status.UNDER_REPAIR,
        ]
        equipment = Equipment.objects.all()

        by_type = list(
            EquipmentType.objects.annotate(
                total=Count("equipment"),
                active=Count("equipment", filter=Q(equipment__status__in=active_statuses)),
                total_price=Sum("equipment__price"),
            )
            .filter(total__gt=0)
            .order_by("-total")
            .values("id", "name", "total", "active", "total_price")
        )

        by_location = list(
            Location.objects.annotate(
                total=Count("equipment"),
                active=Count("equipment", filter=Q(equipment__status__in=active_statuses)),
                total_price=Sum("equipment__price"),
            )
            .filter(total__gt=0)
            .order_by("-total")
            .values("id", "name", "building", "room", "total", "active", "total_price")
        )

        by_status = [
            {
                "status": key,
                "label": label,
                "count": equipment.filter(status=key).count(),
                "total_price": equipment.filter(status=key).aggregate(t=Sum("price"))["t"] or 0,
            }
            for key, label in Equipment.Status.choices
        ]

        totals = {
            "count": equipment.count(),
            "price": equipment.aggregate(t=Sum("price"))["t"] or 0,
            "active_price": equipment.filter(status__in=active_statuses).aggregate(
                t=Sum("price")
            )["t"]
            or 0,
            "repair_cost": Repair.objects.aggregate(t=Sum("cost"))["t"] or 0,
            "written_off": equipment.filter(status=Equipment.Status.WRITTEN_OFF).count(),
        }

        return Response(
            {
                "by_type": by_type,
                "by_location": by_location,
                "by_status": by_status,
                "totals": totals,
            }
        )


class EquipmentExportView(APIView):
    """Экспорт реестра оборудования в CSV (Excel-совместимый)."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        response = HttpResponse(content_type="text/csv; charset=utf-8-sig")
        response["Content-Disposition"] = 'attachment; filename="equipment.csv"'
        response.write("\ufeff")
        writer = csv.writer(response, delimiter=";")
        writer.writerow(
            [
                "Инвентарный номер",
                "Наименование",
                "Тип",
                "Производитель",
                "Модель",
                "Серийный номер",
                "Статус",
                "Сотрудник",
                "Помещение",
                "Дата покупки",
                "Стоимость",
                "Гарантия до",
            ]
        )
        qs = Equipment.objects.select_related("type", "employee", "location")
        status = request.query_params.get("status")
        if status:
            qs = qs.filter(status=status)
        for item in qs:
            writer.writerow(
                [
                    item.inventory_number,
                    item.name,
                    item.type.name,
                    item.manufacturer,
                    item.model_name,
                    item.serial_number,
                    item.get_status_display(),
                    item.employee.full_name if item.employee else "",
                    item.location.name if item.location else "",
                    item.purchase_date.strftime("%d.%m.%Y") if item.purchase_date else "",
                    str(item.price).replace(".", ",") if item.price is not None else "",
                    item.warranty_until.strftime("%d.%m.%Y") if item.warranty_until else "",
                ]
            )
        return response
