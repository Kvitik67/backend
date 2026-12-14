from django.contrib import admin

from .models import (
    Employee,
    Equipment,
    EquipmentType,
    Location,
    Movement,
    Repair,
    WriteOff,
)


@admin.register(EquipmentType)
class EquipmentTypeAdmin(admin.ModelAdmin):
    list_display = ("name", "category")
    list_filter = ("category",)
    search_fields = ("name",)


@admin.register(Location)
class LocationAdmin(admin.ModelAdmin):
    list_display = ("name", "building", "room")
    search_fields = ("name", "building", "room")


@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    list_display = ("full_name", "position", "department", "location", "is_active")
    list_filter = ("is_active", "department")
    search_fields = ("full_name", "position", "email", "phone")


@admin.register(Equipment)
class EquipmentAdmin(admin.ModelAdmin):
    list_display = (
        "inventory_number",
        "name",
        "type",
        "status",
        "employee",
        "location",
    )
    list_filter = ("status", "type", "location")
    search_fields = ("inventory_number", "name", "serial_number", "model_name")
    autocomplete_fields = ("type", "employee", "location")
    date_hierarchy = "purchase_date"


@admin.register(Movement)
class MovementAdmin(admin.ModelAdmin):
    list_display = ("equipment", "movement_type", "employee", "location", "moved_at")
    list_filter = ("movement_type",)
    search_fields = ("equipment__inventory_number", "comment")


@admin.register(Repair)
class RepairAdmin(admin.ModelAdmin):
    list_display = ("equipment", "status", "started_at", "finished_at", "cost")
    list_filter = ("status",)
    search_fields = ("equipment__inventory_number", "problem")


@admin.register(WriteOff)
class WriteOffAdmin(admin.ModelAdmin):
    list_display = ("equipment", "written_off_at", "act_number")
    search_fields = ("equipment__inventory_number", "act_number", "reason")
