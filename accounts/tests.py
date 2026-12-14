from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User


class AuthApiTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            username="root", password="Admin12345", role=User.Role.ADMIN
        )
        self.viewer = User.objects.create_user(
            username="reader", password="Reader12345", role=User.Role.VIEWER
        )

    def test_login_returns_tokens_and_profile(self):
        response = self.client.post(
            "/api/auth/login/",
            {"username": "reader", "password": "Reader12345"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)
        self.assertEqual(response.data["user"]["role"], User.Role.VIEWER)

    def test_login_rejects_wrong_password(self):
        response = self.client.post(
            "/api/auth/login/",
            {"username": "reader", "password": "wrong"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_me_requires_authentication(self):
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 401)
        self.client.force_authenticate(self.viewer)
        response = self.client.get("/api/auth/me/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["username"], "reader")

    def test_change_password(self):
        self.client.force_authenticate(self.viewer)
        response = self.client.post(
            "/api/auth/change-password/",
            {"old_password": "Reader12345", "new_password": "NewReader12345"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.viewer.refresh_from_db()
        self.assertTrue(self.viewer.check_password("NewReader12345"))

    def test_only_admin_can_manage_users(self):
        self.client.force_authenticate(self.viewer)
        self.assertEqual(self.client.get("/api/users/").status_code, 403)

        self.client.force_authenticate(self.admin)
        response = self.client.post(
            "/api/users/",
            {"username": "newuser", "password": "NewUser12345", "role": User.Role.STOREKEEPER},
            format="json",
        )
        self.assertEqual(response.status_code, 201, response.data)
        created = User.objects.get(username="newuser")
        self.assertTrue(created.check_password("NewUser12345"))
        self.assertEqual(created.role, User.Role.STOREKEEPER)
