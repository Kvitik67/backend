from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone


class EquipmentType(models.Model):
    """Справочник типов (категорий) оборудования."""

    class Category(models.TextChoices):
        COMPUTER = "computer", "Компьютеры"
        LAPTOP = "laptop", "Ноутбуки"
        MONITOR = "monitor", "Мониторы"
        PERIPHERAL = "peripheral", "Периферия"
        NETWORK = "network", "Сетевое оборудование"
        OTHER = "other", "Прочее"

    name = models.CharField("Название", max_length=100, unique=True)
    category = models.CharField(
        "Категория", max_length=20, choices=Category.choices, default=Category.OTHER
    )
    description = models.TextField("Описание", blank=True)

    class Meta:
        verbose_name = "Тип оборудования"
        verbose_name_plural = "Типы оборудования"
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name


class Location(models.Model):
    """Помещение / место размещения оборудования."""

    name = models.CharField("Название", max_length=100, unique=True)
    building = models.CharField("Корпус", max_length=100, blank=True)
    room = models.CharField("Кабинет", max_length=50, blank=True)
    description = models.TextField("Примечание", blank=True)

    class Meta:
        verbose_name = "Помещение"
        verbose_name_plural = "Помещения"
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name


class Employee(models.Model):
    """Сотрудник — материально ответственное лицо."""

    full_name = models.CharField("ФИО", max_length=150)
    position = models.CharField("Должность", max_length=100, blank=True)
    department = models.CharField("Подразделение", max_length=100, blank=True)
    email = models.EmailField("E-mail", blank=True)
    phone = models.CharField("Телефон", max_length=30, blank=True)
    location = models.ForeignKey(
        Location,
        verbose_name="Рабочее помещение",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="employees",
    )
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        verbose_name="Учётная запись",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="employee",
    )
    is_active = models.BooleanField("Активен", default=True)

    class Meta:
        verbose_name = "Сотрудник"
        verbose_name_plural = "Сотрудники"
        ordering = ["full_name"]

    def __str__(self) -> str:
        return self.full_name


class Equipment(models.Model):
    """Единица компьютерного оборудования."""

    class Status(models.TextChoices):
        IN_STOCK = "in_stock", "На складе"
        IN_USE = "in_use", "В эксплуатации"
        UNDER_REPAIR = "under_repair", "В ремонте"
        WRITTEN_OFF = "written_off", "Списано"

    inventory_number = models.CharField(
        "Инвентарный номер", max_length=50, unique=True, db_index=True
    )
    name = models.CharField("Наименование", max_length=200)
    serial_number = models.CharField("Серийный номер", max_length=100, blank=True)
    type = models.ForeignKey(
        EquipmentType,
        verbose_name="Тип",
        on_delete=models.PROTECT,
        related_name="equipment",
    )
    manufacturer = models.CharField("Производитель", max_length=100, blank=True)
    model_name = models.CharField("Модель", max_length=150, blank=True)
    status = models.CharField(
        "Статус", max_length=20, choices=Status.choices, default=Status.IN_STOCK
    )
    purchase_date = models.DateField("Дата покупки", null=True, blank=True)
    price = models.DecimalField(
        "Стоимость, ₽",
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(0)],
    )
    warranty_until = models.DateField("Гарантия до", null=True, blank=True)
    location = models.ForeignKey(
        Location,
        verbose_name="Расположение",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="equipment",
    )
    employee = models.ForeignKey(
        Employee,
        verbose_name="Ответственный сотрудник",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="equipment",
    )
    notes = models.TextField("Примечание", blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name="Добавил",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_equipment",
    )
    created_at = models.DateTimeField("Создано", auto_now_add=True)
    updated_at = models.DateTimeField("Обновлено", auto_now=True)

    class Meta:
        verbose_name = "Оборудование"
        verbose_name_plural = "Оборудование"
        ordering = ["inventory_number"]

    def __str__(self) -> str:
        return f"{self.inventory_number} — {self.name}"

    @property
    def is_warranty_active(self) -> bool:
        return bool(self.warranty_until and self.warranty_until >= timezone.localdate())


class Movement(models.Model):
    """Журнал движений оборудования (выдача, возврат, перемещение)."""

    class MovementType(models.TextChoices):
        ISSUE = "issue", "Выдача"
        RETURN = "return", "Возврат"
        TRANSFER = "transfer", "Перемещение"

    equipment = models.ForeignKey(
        Equipment, verbose_name="Оборудование", on_delete=models.CASCADE, related_name="movements"
    )
    movement_type = models.CharField(
        "Операция", max_length=20, choices=MovementType.choices
    )
    employee = models.ForeignKey(
        Employee,
        verbose_name="Сотрудник",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="movements",
    )
    location = models.ForeignKey(
        Location,
        verbose_name="Помещение",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="movements",
    )
    moved_at = models.DateTimeField("Дата операции", default=timezone.now)
    comment = models.TextField("Комментарий", blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name="Создал",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="movements",
    )

    class Meta:
        verbose_name = "Перемещение"
        verbose_name_plural = "Перемещения"
        ordering = ["-moved_at", "-id"]

    def __str__(self) -> str:
        return f"{self.get_movement_type_display()}: {self.equipment}"


class Repair(models.Model):
    """Ремонт оборудования."""

    class Status(models.TextChoices):
        IN_PROGRESS = "in_progress", "В работе"
        DONE = "done", "Завершён"

    equipment = models.ForeignKey(
        Equipment, verbose_name="Оборудование", on_delete=models.CASCADE, related_name="repairs"
    )
    status = models.CharField(
        "Статус", max_length=20, choices=Status.choices, default=Status.IN_PROGRESS
    )
    started_at = models.DateField("Начало ремонта", default=timezone.localdate)
    finished_at = models.DateField("Окончание", null=True, blank=True)
    problem = models.TextField("Неисправность", blank=True)
    contractor = models.CharField("Сервисный центр", max_length=150, blank=True)
    cost = models.DecimalField(
        "Стоимость ремонта, ₽",
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(0)],
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name="Создал",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="repairs",
    )

    class Meta:
        verbose_name = "Ремонт"
        verbose_name_plural = "Ремонты"
        ordering = ["-started_at", "-id"]

    def __str__(self) -> str:
        return f"Ремонт {self.equipment} ({self.get_status_display()})"


class WriteOff(models.Model):
    """Акт списания оборудования."""

    equipment = models.OneToOneField(
        Equipment,
        verbose_name="Оборудование",
        on_delete=models.CASCADE,
        related_name="write_off",
    )
    written_off_at = models.DateField("Дата списания", default=timezone.localdate)
    reason = models.TextField("Причина списания")
    act_number = models.CharField("Номер акта", max_length=50, blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name="Создал",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="write_offs",
    )

    class Meta:
        verbose_name = "Списание"
        verbose_name_plural = "Списания"
        ordering = ["-written_off_at", "-id"]

    def __str__(self) -> str:
        return f"Списание {self.equipment}"
