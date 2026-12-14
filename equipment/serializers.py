from rest_framework import serializers

from .models import (
    Employee,
    Equipment,
    EquipmentType,
    Location,
    Movement,
    Repair,
    WriteOff,
)


class EquipmentTypeSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source="get_category_display", read_only=True)
    equipment_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = EquipmentType
        fields = [
            "id",
            "name",
            "category",
            "category_display",
            "description",
            "equipment_count",
        ]


class LocationSerializer(serializers.ModelSerializer):
    equipment_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Location
        fields = ["id", "name", "building", "room", "description", "equipment_count"]


class EmployeeSerializer(serializers.ModelSerializer):
    location_name = serializers.CharField(source="location.name", read_only=True, default=None)
    equipment_count = serializers.IntegerField(read_only=True)
    username = serializers.CharField(source="user.username", read_only=True, default=None)

    class Meta:
        model = Employee
        fields = [
            "id",
            "full_name",
            "position",
            "department",
            "email",
            "phone",
            "location",
            "location_name",
            "user",
            "username",
            "is_active",
            "equipment_count",
        ]


class EquipmentSerializer(serializers.ModelSerializer):
    type_name = serializers.CharField(source="type.name", read_only=True)
    type_category = serializers.CharField(source="type.category", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    location_name = serializers.CharField(source="location.name", read_only=True, default=None)
    employee_name = serializers.CharField(source="employee.full_name", read_only=True, default=None)
    is_warranty_active = serializers.BooleanField(read_only=True)

    class Meta:
        model = Equipment
        fields = [
            "id",
            "inventory_number",
            "name",
            "serial_number",
            "type",
            "type_name",
            "type_category",
            "manufacturer",
            "model_name",
            "status",
            "status_display",
            "purchase_date",
            "price",
            "warranty_until",
            "is_warranty_active",
            "location",
            "location_name",
            "employee",
            "employee_name",
            "notes",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]

    def get_fields(self):
        fields = super().get_fields()
        # Статус меняется только бизнес-операциями (выдача, ремонт, списание),
        # поэтому при редактировании он доступен только для чтения.
        if self.instance is not None:
            fields["status"].read_only = True
        return fields

    def validate_inventory_number(self, value):
        return value.strip().upper()

    def validate(self, attrs):
        employee = attrs.get("employee", getattr(self.instance, "employee", None))
        location = attrs.get("location", getattr(self.instance, "location", None))
        if employee and not location and employee.location:
            attrs["location"] = employee.location
        status = attrs.get("status", getattr(self.instance, "status", Equipment.Status.IN_STOCK))
        if status == Equipment.Status.IN_USE and not employee:
            raise serializers.ValidationError(
                {"employee": "Для статуса «В эксплуатации» нужно указать сотрудника."}
            )
        return attrs


class MovementSerializer(serializers.ModelSerializer):
    equipment_name = serializers.CharField(source="equipment.name", read_only=True)
    inventory_number = serializers.CharField(
        source="equipment.inventory_number", read_only=True
    )
    employee_name = serializers.CharField(source="employee.full_name", read_only=True, default=None)
    location_name = serializers.CharField(source="location.name", read_only=True, default=None)
    movement_type_display = serializers.CharField(
        source="get_movement_type_display", read_only=True
    )
    created_by_name = serializers.CharField(source="created_by.display_name", read_only=True, default=None)

    class Meta:
        model = Movement
        fields = [
            "id",
            "equipment",
            "equipment_name",
            "inventory_number",
            "movement_type",
            "movement_type_display",
            "employee",
            "employee_name",
            "location",
            "location_name",
            "moved_at",
            "comment",
            "created_by_name",
        ]

    def validate(self, attrs):
        movement_type = attrs.get("movement_type")
        equipment = attrs.get("equipment")
        employee = attrs.get("employee")
        location = attrs.get("location")

        if equipment and equipment.status == Equipment.Status.WRITTEN_OFF:
            raise serializers.ValidationError(
                {"equipment": "Оборудование списано — операции недоступны."}
            )
        if movement_type == Movement.MovementType.ISSUE and not employee:
            raise serializers.ValidationError(
                {"employee": "Для выдачи укажите сотрудника."}
            )
        if movement_type == Movement.MovementType.RETURN and employee:
            raise serializers.ValidationError(
                {"employee": "При возврате сотрудник не указывается."}
            )
        if movement_type == Movement.MovementType.TRANSFER and not (location or employee):
            raise serializers.ValidationError(
                "Для перемещения укажите помещение и/или сотрудника."
            )
        return attrs


class RepairSerializer(serializers.ModelSerializer):
    equipment_name = serializers.CharField(source="equipment.name", read_only=True)
    inventory_number = serializers.CharField(
        source="equipment.inventory_number", read_only=True
    )
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    created_by_name = serializers.CharField(source="created_by.display_name", read_only=True, default=None)

    class Meta:
        model = Repair
        fields = [
            "id",
            "equipment",
            "equipment_name",
            "inventory_number",
            "status",
            "status_display",
            "started_at",
            "finished_at",
            "problem",
            "contractor",
            "cost",
            "created_by_name",
        ]

    def validate(self, attrs):
        status_value = attrs.get("status", getattr(self.instance, "status", Repair.Status.IN_PROGRESS))
        equipment = attrs.get("equipment", getattr(self.instance, "equipment", None))
        if equipment and equipment.status == Equipment.Status.WRITTEN_OFF:
            raise serializers.ValidationError(
                {"equipment": "Оборудование списано — ремонт невозможен."}
            )
        if status_value == Repair.Status.DONE and not attrs.get(
            "finished_at", getattr(self.instance, "finished_at", None)
        ):
            raise serializers.ValidationError(
                {"finished_at": "Укажите дату окончания ремонта."}
            )
        return attrs


class WriteOffSerializer(serializers.ModelSerializer):
    equipment_name = serializers.CharField(source="equipment.name", read_only=True)
    inventory_number = serializers.CharField(
        source="equipment.inventory_number", read_only=True
    )
    created_by_name = serializers.CharField(source="created_by.display_name", read_only=True, default=None)

    class Meta:
        model = WriteOff
        fields = [
            "id",
            "equipment",
            "equipment_name",
            "inventory_number",
            "written_off_at",
            "reason",
            "act_number",
            "created_by_name",
        ]

    def validate_equipment(self, value):
        if value.status == Equipment.Status.WRITTEN_OFF:
            raise serializers.ValidationError("Оборудование уже списано.")
        return value
