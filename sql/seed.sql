-- schema.sql defines the structure of database (CREATE TABLE, ALTER TABLE, PRIMARY KEY, FOREIGN KEY , and constraint definitions. The blueprint
-- seed.sql: provides initial data to populate the schema



-- Insert default roles
INSERT INTO roles (role_id, role_name, role_desc)
VALUES
    (gen_random_uuid(), 'admin', 'Full system access'),
    (gen_random_uuid(), 'user', 'Standard account'),
    (gen_random_uuid(), 'auditor', 'Read-only access for compliance');

-- Insert default permissions
INSERT INTO permissions (permission_id, resources, action, perm_desc, perm_created_at)
VALUES
    (gen_random_uuid(), 'users', 'read', 'View user accounts', CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'users', 'delete', 'Delete user accounts', CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'roles', 'assign', 'Assign roles to users', CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'sessions', 'revoke', 'Revoke active sessions', CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'audit', 'read', 'View audit and SIEM logs', CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'profile', 'read', 'View own account only', CURRENT_TIMESTAMP);


-- Insert sample users
INSERT INTO users (user_id, first_name, last_name, username, email, password_hash, account_status, user_created_at, user_updated_at)
VALUES
    (gen_random_uuid(), 'Alice', 'Admin', 'alice_admin', 'alice@gmail.com', '$2b$12$qbwM8lX6Sgdgt3V30yJdEeZDXlwBrkAKbhEhUbjSSeUO1shfd4J/S', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'Bob', 'User', 'bob_user', 'bob@gmail.com', '$2b$12$gzt.Zn9R/fBNMZLJ99RCteyJZG8VFRelUFq3c.age5Ytv6pgGz4bK', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'Charlie', 'Auditor', 'charlie_auditor', 'charlie@gmail.com', '$2b$12$vep27C2XeFpf0DmpUMi3jOy7ZnJnVUxv98EOpVwi2kmFNtVJmO9re', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (gen_random_uuid(), 'Dave', 'User', 'dave_user', 'dave@gmail.com', '$2b$12$gzt.Zn9R/fBNMZLJ99RCteyJZG8VFRelUFq3c.age5Ytv6pgGz4bK', 'locked', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);


-- Assign roles to users
-- Alice is admin
INSERT INTO user_roles (user_id, role_id, ur_created_at, ur_expires_at, ur_assigned_by, active_hours_start, active_hours_end)
SELECT u.user_id, r.role_id, CURRENT_TIMESTAMP, NULL, u.user_id, '08:00', '18:00'
FROM users u, roles r
WHERE u.username = 'alice_admin' AND r.role_name = 'admin';

-- Bob is standard user
INSERT INTO user_roles (user_id, role_id, ur_created_at, ur_expires_at, ur_assigned_by, active_hours_start, active_hours_end)
SELECT u.user_id, r.role_id, CURRENT_TIMESTAMP, NULL, (SELECT user_id FROM users WHERE username = 'alice_admin'), '08:00', '18:00'
FROM users u, roles r
WHERE u.username = 'bob_user' AND r.role_name = 'user';

-- Dave is also standard user
INSERT INTO user_roles (user_id, role_id, ur_created_at, ur_expires_at, ur_assigned_by, active_hours_start, active_hours_end)
SELECT u.user_id, r.role_id, CURRENT_TIMESTAMP, NULL, (SELECT user_id FROM users WHERE username = 'alice_admin'), '08:00', '18:00'
FROM users u, roles r
WHERE u.username = 'dave_user' AND r.role_name = 'user';

-- Charlie is auditor
INSERT INTO user_roles (user_id, role_id, ur_created_at, ur_expires_at, ur_assigned_by, active_hours_start, active_hours_end)
SELECT u.user_id, r.role_id, CURRENT_TIMESTAMP, NULL, (SELECT user_id FROM users WHERE username = 'alice_admin'), '08:00', '18:00'
FROM users u, roles r
WHERE u.username = 'charlie_auditor' AND r.role_name = 'auditor';




-- Map permissions to roles
-- Admin gets all permissions
INSERT INTO role_permissions (role_id, permission_id, created_at)
SELECT r.role_id, p.permission_id, CURRENT_TIMESTAMP
FROM roles r, permissions p
WHERE r.role_name = 'admin';

-- User gets only read permission
INSERT INTO role_permissions (role_id, permission_id, created_at)
SELECT r.role_id, p.permission_id, CURRENT_TIMESTAMP
FROM roles r, permissions p
WHERE r.role_name = 'user' 
AND p.action = 'read' 
AND p.resources = 'profile';

-- Auditor gets only read permission
INSERT INTO role_permissions (role_id, permission_id, created_at)
SELECT r.role_id, p.permission_id, CURRENT_TIMESTAMP
FROM roles r, permissions p
WHERE r.role_name = 'auditor' 
AND p.action = 'read';





-- Insert sample sessions
INSERT INTO sessions (
    session_id, user_id, refresh_token_hash,
    ip_address, user_agent,
    created_at, revoked_at, expires_at
)
SELECT gen_random_uuid(), u.user_id, 'hashed_refresh_token',
       '192.168.1.10', 'Mozilla/5.0',
       CURRENT_TIMESTAMP, NULL, CURRENT_TIMESTAMP + INTERVAL '1 day'
FROM users u
WHERE u.username = 'alice_admin';
