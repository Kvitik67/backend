"""Демонстрационные данные: пользователи, справочники, оборудование, операции.

Запуск: python manage.py seed_demo
Команда идемпотентна — повторный запуск не создаёт дубликаты.
"""
from datetime import timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.utils import timezone

from accounts.models import User
from equipment.models import (
    Employee,
    Equipment,
    EquipmentType,
    Location,
    Movement,
    Repair,
    WriteOff,
)


class Command(BaseCommand):
    help = "Заполняет базу демонстрационными данными"

    def handle(self, *args, **options):
        self.stdout.write("Создание пользователей...")
        users = {}
        demo_users = [
            ("admin", "admin12345", "admin", "Администратор", "Системы", True),
            ("sklad", "sklad12345", "storekeeper", "Ольга", "Кладовщик", False),
            ("viewer", "viewer12345", "viewer", "Наблюдатель", "Отчётов", False),
        ]
        for username, password, role, first, last, is_superuser in demo_users:
            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    "role": role,
                    "first_name": first,
                    "last_name": last,
                    "is_staff": is_superuser,
                    "is_superuser": is_superuser,
                },
            )
            if created:
                user.set_password(password)
                user.save()
            users[username] = user
        self.stdout.write(
            self.style.SUCCESS("  admin / admin12345, sklad / sklad12345, viewer / viewer12345")
        )

        self.stdout.write("Создание справочников...")
        types = {}
        for name, category in [
            ("Системный блок", EquipmentType.Category.COMPUTER),
            ("Ноутбук", EquipmentType.Category.LAPTOP),
            ("Монитор", EquipmentType.Category.MONITOR),
            ("Принтер", EquipmentType.Category.PERIPHERAL),
            ("МФУ", EquipmentType.Category.PERIPHERAL),
            ("Клавиатура", EquipmentType.Category.PERIPHERAL),
            ("Коммутатор", EquipmentType.Category.NETWORK),
            ("ИБП", EquipmentType.Category.OTHER),
        ]:
            types[name], _ = EquipmentType.objects.get_or_create(
                name=name, defaults={"category": category}
            )

        locations = {}
        for name, building, room in [
            ("Склад ИТ", "Корпус А", "101"),
            ("Бухгалтерия", "Корпус А", "102"),
            ("Отдел разработки", "Корпус Б", "203"),
            ("Дирекция", "Корпус А", "301"),
            ("Серверная", "Корпус Б", "104"),
            ("Отдел продаж", "Корпус Б", "205"),
        ]:
            locations[name], _ = Location.objects.get_or_create(
                name=name, defaults={"building": building, "room": room}
            )

        employees_data = [
            ("Иванов Иван Иванович", "Генеральный директор", "Дирекция", "Дирекция"),
            ("Петрова Анна Сергеевна", "Главный бухгалтер", "Бухгалтерия", "Бухгалтерия"),
            ("Сидоров Пётр Алексеевич", "Программист", "Отдел разработки", "Отдел разработки"),
            ("Кузнецова Мария Викторовна", "Менеджер по продажам", "Отдел продаж", "Отдел продаж"),
            ("Смирнов Алексей Николаевич", "Системный администратор", "ИТ-отдел", "Серверная"),
        ]
        employees = {}
        for full_name, position, department, location_name in employees_data:
            employees[full_name], _ = Employee.objects.get_or_create(
                full_name=full_name,
                defaults={
                    "position": position,
                    "department": department,
                    "location": locations[location_name],
                    "email": full_name.split()[0].lower() + "@example.ru",
                    "phone": "+7 (900) 000-00-00",
                },
            )

        self.stdout.write("Создание оборудования...")
        today = timezone.localdate()
        equipment_rows = [
            # инв. номер, наименование, тип, производитель, модель, серийный, цена, покупка, сотрудник, помещение, статус
            ("INV-0001", "Системный блок офисный", "Системный блок", "Dell", "OptiPlex 7010", "DL7010-001", 68000, 800, "Сидоров Пётр Алексеевич", "Отдел разработки", "in_use"),
            ("INV-0002", "Ноутбук", "Ноутбук", "Lenovo", "ThinkPad T14", "LN-T14-778", 95000, 400, "Иванов Иван Иванович", "Дирекция", "in_use"),
            ("INV-0003", "Ноутбук", "Ноутбук", "Apple", "MacBook Air M2", "AP-MBA-552", 130000, 200, "Сидоров Пётр Алексеевич", "Отдел разработки", "in_use"),
            ("INV-0004", "Монитор 27\"", "Монитор", "Samsung", "S27R650", "SM-27-0091", 23000, 600, "Петрова Анна Сергеевна", "Бухгалтерия", "in_use"),
            ("INV-0005", "МФУ лазерное", "МФУ", "HP", "LaserJet M428", "HP-M428-341", 41000, 700, None, "Бухгалтерия", "in_stock"),
            ("INV-0006", "Принтер ч/б", "Принтер", "Brother", "HL-L2350", "BR-2350-118", 17500, 500, "Кузнецова Мария Викторовна", "Отдел продаж", "in_use"),
            ("INV-0007", "Монитор 24\"", "Монитор", "LG", "24MK430", "LG-24-6677", 14500, 350, None, "Склад ИТ", "in_stock"),
            ("INV-0008", "Коммутатор 24 порта", "Коммутатор", "Cisco", "SG350-24", "CS-350-0901", 72000, 900, None, "Серверная", "under_repair"),
            ("INV-0009", "Клавиатура проводная", "Клавиатура", "Logitech", "K120", "LG-K120-5541", 1900, 730, None, "Склад ИТ", "in_stock"),
            ("INV-0010", "ИБП 1500ВА", "ИБП", "APC", "BR1500GI", "APC-1500-330", 31000, 620, None, "Серверная", "in_use"),
            ("INV-0011", "Ноутбук", "Ноутбук", "HP", "ProBook 450", "HP-450-889", 78000, 300, "Кузнецова Мария Викторовна", "Отдел продаж", "in_use"),
            ("INV-0012", "Системный блок", "Системный блок", "HP", "ProDesk 400", "HP-400-221", 55000, 120, None, "Склад ИТ", "in_stock"),
            ("INV-0013", "Монитор 22\"", "Монитор", "Acer", "V226HQL", "AC-22-4402", 11000, 1400, None, "Склад ИТ", "in_stock"),
            ("INV-0014", "Принтер струйный", "Принтер", "Canon", "PIXMA G3411", "CN-G3411-002", 21000, 1500, None, "Склад ИТ", "written_off"),
        ]

        equipment = {}
        for (
            inv, name, type_name, manufacturer, model, serial, price, days_ago,
            employee_name, location_name, status,
        ) in equipment_rows:
            item, _ = Equipment.objects.get_or_create(
                inventory_number=inv,
                defaults={
                    "name": name,
                    "type": types[type_name],
                    "manufacturer": manufacturer,
                    "model_name": model,
                    "serial_number": serial,
                    "price": Decimal(str(price)),
                    "purchase_date": today - timedelta(days=days_ago),
                    "warranty_until": today - timedelta(days=days_ago) + timedelta(days=730),
                    "employee": employees.get(employee_name) if employee_name else None,
                    "location": locations[location_name],
                    "status": status,
                    "created_by": users["admin"],
                },
            )
            equipment[inv] = item

        self.stdout.write("Создание операций...")
        movements_data = [
            ("INV-0001", "issue", "Сидоров Пётр Алексеевич", "Отдел разработки", 60, "Выдача для работы"),
            ("INV-0002", "issue", "Иванов Иван Иванович", "Дирекция", 55, "Выдача руководителю"),
            ("INV-0003", "issue", "Сидоров Пётр Алексеевич", "Отдел разработки", 40, "Замена старого ноутбука"),
            ("INV-0004", "issue", "Петрова Анна Сергеевна", "Бухгалтерия", 35, "Оборудование рабочего места"),
            ("INV-0006", "issue", "Кузнецова Мария Викторовна", "Отдел продаж", 30, "Печать договоров"),
            ("INV-0011", "issue", "Кузнецова Мария Викторовна", "Отдел продаж", 20, "Выдача для командировок"),
            ("INV-0008", "transfer", None, "Серверная", 15, "Перенос в серверную"),
            ("INV-0014", "return", None, "Склад ИТ", 10, "Возврат перед списанием"),
        ]
        for inv, mtype, employee_name, location_name, days_ago, comment in movements_data:
            Movement.objects.get_or_create(
                equipment=equipment[inv],
                movement_type=mtype,
                comment=comment,
                defaults={
                    "employee": employees.get(employee_name) if employee_name else None,
                    "location": locations[location_name],
                    "moved_at": timezone.now() - timedelta(days=days_ago),
                    "created_by": users["sklad"],
                },
            )

        Repair.objects.get_or_create(
            equipment=equipment["INV-0008"],
            problem="Не включается после скачка напряжения, неисправен блок питания",
            defaults={
                "status": Repair.Status.IN_PROGRESS,
                "started_at": today - timedelta(days=3),
                "contractor": "ООО «Сервис-ИТ»",
                "created_by": users["sklad"],
            },
        )

        Repair.objects.get_or_create(
            equipment=equipment["INV-0007"],
            problem="Мерцание подсветки",
            defaults={
                "status": Repair.Status.DONE,
                "started_at": today - timedelta(days=45),
                "finished_at": today - timedelta(days=40),
                "contractor": "ИП Ремонт-Монитор",
                "cost": Decimal("2500.00"),
                "created_by": users["sklad"],
            },
        )

        WriteOff.objects.get_or_create(
            equipment=equipment["INV-0014"],
            defaults={
                "written_off_at": today - timedelta(days=5),
                "reason": "Физический износ, ремонт экономически нецелесообразен",
                "act_number": "АКТ-2026/03",
                "created_by": users["admin"],
            },
        )

        self.stdout.write(self.style.SUCCESS("Демо-данные успешно загружены."))
