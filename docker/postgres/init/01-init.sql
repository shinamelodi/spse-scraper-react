-- docker/postgres/init/01-init.sql
-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create schemas
CREATE SCHEMA IF NOT EXISTS procurement;

-- Set default schema
SET search_path TO procurement;

-- Create tables (if needed for initialization)
-- Note: Your Flask app will create tables via migrations