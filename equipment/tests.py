from decimal import Decimal

from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from equipment.models import Employee, Equipment, EquipmentType, Location, Movement, Repair, WriteOff


class EquipmentApiTests(APITestCase):
    def setUp(self):
        self.storekeeper = User.objects.create_user(
            username="keeper", password="Keeper12345", role=User.Role.STOREKEEPER
        )
        self.viewer = User.objects.create_user(
            username="viewer1", password="Viewer12345", role=User.Role.VIEWER
        )
        self.type = EquipmentType.objects.create(
            name="Ноутбук", category=EquipmentType.Category.LAPTOP
        )
        self.location = Location.objects.create(name="Склад", room="101")
        self.employee = Employee.objects.create(
            full_name="Петров Пётр", position="Инженер", location=self.location
        )
        self.equipment = Equipment.objects.create(
            inventory_number="INV-T-001",
            name="Ноутбук тестовый",
            type=self.type,
            location=self.location,
            price=Decimal("50000.00"),
        )
        self.client.force_authenticate(self.storekeeper)

    def test_issue_and_return_movement(self):
        response = self.client.post(
            "/api/movements/",
            {
                "equipment": self.equipment.id,
                "movement_type": Movement.MovementType.ISSUE,
                "employee": self.employee.id,
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201, response.data)
        self.equipment.refresh_from_db()
        self.assertEqual(self.equipment.status, Equipment.Status.IN_USE)
        self.assertEqual(self.equipment.employee, self.employee)

        response = self.client.post(
            "/api/movements/",
            {
                "equipment": self.equipment.id,
                "movement_type": Movement.MovementType.RETURN,
                "location": self.location.id,
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201, response.data)
        self.equipment.refresh_from_db()
        self.assertEqual(self.equipment.status, Equipment.Status.IN_STOCK)
        self.assertIsNone(self.equipment.employee)

    def test_issue_requires_employee(self):
        response = self.client.post(
            "/api/movements/",
            {
                "equipment": self.equipment.id,
                "movement_type": Movement.MovementType.ISSUE,
            },
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_repair_cycle_changes_status(self):
        issue = self.client.post(
            "/api/movements/",
            {
                "equipment": self.equipment.id,
                "movement_type": Movement.MovementType.ISSUE,
                "employee": self.employee.id,
            },
            format="json",
        )
        self.assertEqual(issue.status_code, 201)

        response = self.client.post(
            "/api/repairs/",
            {"equipment": self.equipment.id, "problem": "Не включается"},
            format="json",
        )
        self.assertEqual(response.status_code, 201, response.data)
        self.equipment.refresh_from_db()
        self.assertEqual(self.equipment.status, Equipment.Status.UNDER_REPAIR)

        response = self.client.patch(
            f"/api/repairs/{response.data['id']}/",
            {"status": Repair.Status.DONE, "finished_at": "2026-02-01"},
            format="json",
        )
        self.assertEqual(response.status_code, 200, response.data)
        self.equipment.refresh_from_db()
        self.assertEqual(self.equipment.status, Equipment.Status.IN_USE)

    def test_write_off_closes_equipment(self):
        response = self.client.post(
            "/api/write-offs/",
            {"equipment": self.equipment.id, "reason": "Износ", "act_number": "АКТ-1"},
            format="json",
        )
        self.assertEqual(response.status_code, 201, response.data)
        self.equipment.refresh_from_db()
        self.assertEqual(self.equipment.status, Equipment.Status.WRITTEN_OFF)
        self.assertIsNone(self.equipment.employee)

        again = self.client.post(
            "/api/write-offs/",
            {"equipment": self.equipment.id, "reason": "Повторно"},
            format="json",
        )
        self.assertEqual(again.status_code, 400)

        blocked = self.client.post(
            "/api/movements/",
            {"equipment": self.equipment.id, "movement_type": Movement.MovementType.RETURN},
            format="json",
        )
        self.assertEqual(blocked.status_code, 400)

    def test_inventory_number_is_unique(self):
        response = self.client.post(
            "/api/equipment/",
            {"inventory_number": "INV-T-001", "name": "Дубль", "type": self.type.id},
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("inventory_number", response.data)

    def test_viewer_cannot_modify_equipment(self):
        self.client.force_authenticate(self.viewer)
        self.assertEqual(self.client.get("/api/equipment/").status_code, 200)
        response = self.client.post(
            "/api/equipment/",
            {"inventory_number": "INV-T-002", "name": "Новый", "type": self.type.id},
            format="json",
        )
        self.assertEqual(response.status_code, 403)

    def test_stats_and_reports(self):
        self.client.force_authenticate(self.viewer)
        stats = self.client.get("/api/stats/")
        self.assertEqual(stats.status_code, 200)
        self.assertEqual(stats.data["total_equipment"], 1)

        report = self.client.get("/api/reports/")
        self.assertEqual(report.status_code, 200)
        self.assertEqual(report.data["totals"]["count"], 1)

    def test_history_endpoint(self):
        self.client.post(
            "/api/movements/",
            {
                "equipment": self.equipment.id,
                "movement_type": Movement.MovementType.ISSUE,
                "employee": self.employee.id,
                "comment": "Выдача",
            },
            format="json",
        )
        response = self.client.get(f"/api/equipment/{self.equipment.id}/history/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data["movements"]), 1)
        self.assertIsNone(response.data["write_off"])

    def test_filtering_and_search(self):
        self.assertEqual(
            self.client.get("/api/equipment/?status=in_stock").data["count"], 1
        )
        self.assertEqual(
            self.client.get("/api/equipment/?status=written_off").data["count"], 0
        )
        self.assertEqual(
            self.client.get("/api/equipment/?search=INV-T").data["count"], 1
        )
