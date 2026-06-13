const pool = require('../config/postgres')

// finds one user by username — used during login
async function findUserByUsername(username) {
    const result = await pool.query(
        'SELECT * FROM users WHERE username = $1',
        [username]
    )
    return result.rows[0]
}

// finds one user by id — used during JWT verification
async function findUserById(userId) {
    const result = await pool.query(
        'SELECT * FROM users WHERE user_id = $1',
        [userId]
    )
    return result.rows[0]
}

// inserts a new user row — used during registration
async function createUser(userData) {
    const { user_id, first_name, last_name, username, email, password_hash } = userData
    const result = await pool.query(
        `INSERT INTO users 
            (user_id, first_name, last_name, username, email, password_hash, account_status)
         VALUES 
            ($1, $2, $3, $4, $5, $6, 'active')
         RETURNING *`,
        [user_id, first_name, last_name, username, email, password_hash]
    )
    return result.rows[0]
}

// adds 1 to failed_login_count — called on every wrong password
async function incrementFailedLogin(userId) {
    await pool.query(
        `UPDATE users 
         SET failed_login_count = failed_login_count + 1,
             user_updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $1`,
        [userId]
    )
}

// locks the account until a future timestamp — called after 5 failures
async function lockUser(userId, lockedUntil) {
    await pool.query(
        `UPDATE users 
         SET account_status = 'locked',
             locked_until = $2,
             user_updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $1`,
        [userId, lockedUntil]
    )
}

// resets failed count after successful login
async function resetFailedLogins(userId) {
    await pool.query(
        `UPDATE users 
         SET failed_login_count = 0,
             locked_until = NULL,
             account_status = 'active',
             user_updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $1`,
        [userId]
    )
}

// stamps last_login_at — called after every successful login
async function updateLastLogin(userId) {
    await pool.query(
        `UPDATE users 
         SET last_login_at = CURRENT_TIMESTAMP,
             user_updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $1`,
        [userId]
    )
}

// writes a new session row — called after JWT is issued
async function createSession(sessionData) {
    const { session_id, user_id, refresh_token_hash, ip_address, user_agent, expires_at } = sessionData
    const result = await pool.query(
        `INSERT INTO sessions
            (session_id, user_id, refresh_token_hash, ip_address, user_agent, expires_at)
         VALUES
            ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [session_id, user_id, refresh_token_hash, ip_address, user_agent, expires_at]
    )
    return result.rows[0]
}

// stamps revoked_at — called on logout
async function revokeSession(sessionId) {
    await pool.query(
        `UPDATE sessions 
         SET revoked_at = CURRENT_TIMESTAMP
         WHERE session_id = $1`,
        [sessionId]
    )
}

// fetches all roles and permissions for a user — used by RBAC middleware
async function getUserRolesAndPermissions(userId) {
    const result = await pool.query(
        `SELECT 
            r.role_name,
            p.resources,
            p.action,
            ur.active_hours_start,
            ur.active_hours_end
         FROM user_roles ur
         JOIN roles r ON ur.role_id = r.role_id
         JOIN role_permissions rp ON r.role_id = rp.role_id
         JOIN permissions p ON rp.permission_id = p.permission_id
         WHERE ur.user_id = $1
           AND (ur.ur_expires_at IS NULL OR ur.ur_expires_at > CURRENT_TIMESTAMP)`,
        [userId]
    )
    return result.rows
}

module.exports = {
    findUserByUsername,
    findUserById,
    createUser,
    incrementFailedLogin,
    lockUser,
    resetFailedLogins,
    updateLastLogin,
    createSession,
    revokeSession,
    getUserRolesAndPermissions
}
