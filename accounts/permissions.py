from rest_framework.permissions import SAFE_METHODS, BasePermission


class IsAdminRole(BasePermission):
    """Полный доступ только администраторам."""

    message = "Действие доступно только администратору."

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.is_admin_role)


class IsEditorRole(BasePermission):
    """Чтение — всем авторизованным, изменение — администраторы и кладовщики."""

    message = "Недостаточно прав. Требуется роль «Кладовщик» или «Администратор»."

    def has_permission(self, request, view):
        user = request.user
        if not (user and user.is_authenticated):
            return False
        if request.method in SAFE_METHODS:
            return True
        return user.can_edit
