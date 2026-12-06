-- =====================================================================
-- Prescription Management System (PMS) — MySQL Database Initialization
-- =====================================================================
-- Execute this script as MySQL administrator (e.g. root) once:
-- mysql -u root -p < setup_mysql.sql

-- 1. Create database schema
CREATE DATABASE IF NOT EXISTS pms_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- 2. Create dedicated non-root application user
-- IMPORTANT: Replace 'change_this_password' with your secure local password
CREATE USER IF NOT EXISTS 'pms_user'@'localhost' IDENTIFIED BY 'change_this_password';

-- 3. Grant required privileges on pms_db to pms_user
GRANT ALL PRIVILEGES ON pms_db.* TO 'pms_user'@'localhost';

-- 4. Apply changes
FLUSH PRIVILEGES;

-- Verification query
SELECT User, Host FROM mysql.user WHERE User = 'pms_user';
