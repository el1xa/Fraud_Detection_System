-----------------------------------------
-- Creating the Users table
-- (mfa not implemented yet)
-----------------------------------------
CREATE TABLE users (
	user_id UUID PRIMARY KEY,
	first_name VARCHAR(50),
	last_name VARCHAR(50),
	
	username VARCHAR(50) UNIQUE NOT NULL,
	email VARCHAR(255) UNIQUE NOT NULL,
	password_hash VARCHAR(255) NOT NULL,
	
	mfa_enabled BOOLEAN DEFAULT FALSE,
	account_status VARCHAR(20) CHECK (account_status IN ('active', 'suspended', 'locked')),

	failed_login_count INTEGER DEFAULT 0,
	locked_until TIMESTAMP NULL,
	
	last_login_at TIMESTAMP NULL,
	last_password_change TIMESTAMP NULL,

	user_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	user_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);




-----------------------------------------
-- Creating the User_Identities table (not implemented yet)
-----------------------------------------
CREATE TABLE user_identities (
	identity_id UUID PRIMARY KEY,
	user_id UUID NOT NULL,
	provider VARCHAR(50) NOT NULL, 
	provider_uid VARCHAR(255) NOT NULL,
	email VARCHAR(255),
	linked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
	UNIQUE (provider, provider_uid) -- same person can't link twice
);



-----------------------------------------
-- Creating the Roles table
-----------------------------------------
CREATE TABLE roles (
	role_id UUID PRIMARY KEY,
	role_name VARCHAR(50) UNIQUE NOT NULL,
	role_desc VARCHAR(255)
);



-----------------------------------------
-- Creating the User_Roles Table (bridge)
-----------------------------------------
CREATE TABLE user_roles (
	user_id UUID,
	role_id UUID,
	ur_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	ur_expires_at TIMESTAMP NULL,
	ur_assigned_by UUID NULL,
	active_hours_start TIME NULL,
	active_hours_end TIME NULL,

	PRIMARY KEY (user_id, role_id),

	FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
	FOREIGN KEY (role_id) REFERENCES roles(role_id) ON DELETE CASCADE,
	FOREIGN KEY (ur_assigned_by) REFERENCES users(user_id) ON DELETE SET NULL
);



-----------------------------------------
-- Creating the Permissions Table
-----------------------------------------
CREATE TABLE permissions (
	permission_id UUID PRIMARY KEY,
	resources VARCHAR(100),
	action VARCHAR(100),
	perm_desc VARCHAR(100),
	perm_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);



-----------------------------------------
-- Creating the Role_Permissions
-----------------------------------------
CREATE TABLE role_permissions (
	role_id UUID,
	permission_id UUID,
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	updated_at TIMESTAMP NULL,
	PRIMARY KEY (role_id, permission_id),
	FOREIGN KEY (role_id) REFERENCES roles(role_id) ON DELETE CASCADE,
	FOREIGN KEY (permission_id) REFERENCES permissions(permission_id) ON DELETE CASCADE
);



-----------------------------------------
-- Creating the Sessions Table
-----------------------------------------
CREATE TABLE sessions (
	session_id UUID PRIMARY KEY,
	user_id UUID,
	refresh_token_hash VARCHAR(255),
	ip_address INET,
	user_agent TEXT,
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	revoked_at TIMESTAMP NULL,
	expires_at TIMESTAMP NULL,
	FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
