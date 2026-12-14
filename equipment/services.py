"""Бизнес-логика учёта: синхронизация статусов оборудования с операциями."""
from rest_framework.exceptions import ValidationError

from .models import Equipment, Movement, Repair, WriteOff


def apply_movement(movement: Movement) -> None:
    """Обновляет карточку оборудования по факту выдачи/возврата/перемещения."""
    equipment = movement.equipment
    if equipment.status == Equipment.Status.WRITTEN_OFF:
        raise ValidationError({"equipment": "Оборудование списано."})

    if movement.movement_type == Movement.MovementType.ISSUE:
        equipment.employee = movement.employee
        equipment.status = Equipment.Status.IN_USE
        if movement.location:
            equipment.location = movement.location
    elif movement.movement_type == Movement.MovementType.RETURN:
        equipment.employee = None
        equipment.status = Equipment.Status.IN_STOCK
        if movement.location:
            equipment.location = movement.location
    elif movement.movement_type == Movement.MovementType.TRANSFER:
        if movement.location:
            equipment.location = movement.location
        if movement.employee:
            equipment.employee = movement.employee
            equipment.status = Equipment.Status.IN_USE

    equipment.save()


def apply_repair(repair: Repair) -> None:
    """Ремонт переводит оборудование в статус «В ремонте» и возвращает обратно."""
    equipment = repair.equipment
    if equipment.status == Equipment.Status.WRITTEN_OFF:
        return

    if repair.status == Repair.Status.IN_PROGRESS:
        equipment.status = Equipment.Status.UNDER_REPAIR
    elif repair.status == Repair.Status.DONE:
        if equipment.employee:
            equipment.status = Equipment.Status.IN_USE
        else:
            equipment.status = Equipment.Status.IN_STOCK
    equipment.save()


def apply_write_off(write_off: WriteOff) -> None:
    """Списание закрывает карточку оборудования."""
    equipment = write_off.equipment
    equipment.status = Equipment.Status.WRITTEN_OFF
    equipment.employee = None
    equipment.save()
