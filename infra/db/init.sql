-- Создание роли и базы данных PostgreSQL для системы учёта.
-- Выполнить под суперпользователем postgres:
--   psql -U postgres -h 127.0.0.1 -f infra/db/init.sql
-- Пароль роли можно изменить ниже или через ALTER ROLE.

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'equipment_user') THEN
        CREATE ROLE equipment_user LOGIN PASSWORD 'equipment_pass';
    END IF;
END
$$;

SELECT 'CREATE DATABASE equipment_db OWNER equipment_user ENCODING ''UTF8'''
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = 'equipment_db')
\gexec
