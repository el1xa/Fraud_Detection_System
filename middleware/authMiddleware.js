const jwt = require('jsonwebtoken');
const { getUserRolesAndPermissions } = require('../models/userModel');
const { logEvent } = require('../models/auditModel');

async function authenticate(req, res, next) {
    try {
        // get token from header
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>"

        if (!token) {
            return res.status(401).json({ error: 'No token provided' });
        }

        // verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();

    } catch (err) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
}

// requirePermission('users', 'read') — call this on any protected route
function requirePermission(resource, action) {
    return async (req, res, next) => {
        try {
            const permissions = await getUserRolesAndPermissions(req.user.user_id);

            const hasPermission = permissions.some(p =>
                p.resources === resource && p.action === action
            );

            if (!hasPermission) {
                await logEvent({
                    user_id:    req.user.user_id,
                    username:   req.user.username,
                    event_type: 'permission_denied',
                    ip_address: req.ip,
                    user_agent: req.headers['user-agent'],
                    success:    false,
                    metadata:   { required: `${resource}:${action}` }
                });
                
		return res.status(403).json({ error: 'Permission denied' });
            }

            next();

        } catch (err) {
            console.error('Permission check error:', err);
            return res.status(500).json({ error: 'Internal server error' });
        }
    };
}

module.exports = { authenticate, requirePermission };
