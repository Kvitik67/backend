from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Пользователь системы с ролью, определяющей права доступа."""

    class Role(models.TextChoices):
        ADMIN = "admin", "Администратор"
        STOREKEEPER = "storekeeper", "Кладовщик"
        VIEWER = "viewer", "Наблюдатель"

    role = models.CharField(
        "Роль", max_length=20, choices=Role.choices, default=Role.VIEWER
    )

    class Meta:
        verbose_name = "Пользователь"
        verbose_name_plural = "Пользователи"
        ordering = ["username"]

    @property
    def display_name(self) -> str:
        return self.get_full_name() or self.username

    @property
    def is_admin_role(self) -> bool:
        return self.is_superuser or self.role == self.Role.ADMIN

    @property
    def can_edit(self) -> bool:
        return self.is_admin_role or self.role == self.Role.STOREKEEPER

    def __str__(self) -> str:
        return f"{self.display_name} ({self.get_role_display()})"
