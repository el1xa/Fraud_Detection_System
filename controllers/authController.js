// loading libraries
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const {
    findUserByUsername,
    createUser,
    incrementFailedLogin,
    lockUser,
    resetFailedLogins,
    updateLastLogin,
    createSession,
    revokeSession
} = require('../models/userModel');
const { logEvent } = require('../models/auditModel');

// POST /auth/register
async function register(req, res) {
    try {
        const { first_name, last_name, username, email, password } = req.body;

        // check if username already exists
        const existing = await findUserByUsername(username);
        if (existing) {
            return res.status(409).json({ error: 'Username already taken' });
        }

        // hash the password — 12 rounds is production standard
        const password_hash = await bcrypt.hash(password, 12);

        const newUser = await createUser({
            user_id: uuidv4(),
            first_name,
            last_name,
            username,
            email,
            password_hash
        });

        // log to MongoDB SIEM
        await logEvent({
            user_id:    newUser.user_id,
            username:   newUser.username,
            event_type: 'register',
            ip_address: req.ip,
            user_agent: req.headers['user-agent'],
            success:    true,
            metadata:   { email: newUser.email }
        });

        res.status(201).json({ message: 'User registered successfully' });

    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
}

// POST /auth/login
async function login(req, res) {
    try {
        const { username, password } = req.body;

        // step 1 — does user exist?
        const user = await findUserByUsername(username);
        
	if (!user) {
            await logEvent({
                user_id:    null,
                username:   username,
                event_type: 'login_failed',
                ip_address: req.ip,
                user_agent: req.headers['user-agent'],
                success:    false,
                metadata:   { reason: 'user_not_found' }
            });
            return res.status(401).json({ error: 'Invalid credentials' })
        }

        // step 2 — is account locked?
        if (user.account_status === 'locked') {
            const now = new Date();
            
	if (user.locked_until && user.locked_until > now) {
                await logEvent({
                    user_id:    user.user_id,
                    username:   user.username,
                    event_type: 'login_failed',
                    ip_address: req.ip,
                    user_agent: req.headers['user-agent'],
                    success:    false,
                    metadata:   { reason: 'account_locked', locked_until: user.locked_until }
                });
                return res.status(403).json({ error: 'Account locked. Try again later.' })
            }
        }

        // step 3 — does password match?
        const passwordMatch = await bcrypt.compare(password, user.password_hash);
        if (!passwordMatch) {
            await incrementFailedLogin(user.user_id);

            // lock after 5 failed attempts
            if (user.failed_login_count + 1 >= 5) {
                const lockedUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 mins
                await lockUser(user.user_id, lockedUntil);
                await logEvent({
                    user_id:    user.user_id,
                    username:   user.username,
                    event_type: 'account_locked',
                    ip_address: req.ip,
                    user_agent: req.headers['user-agent'],
                    success:    false,
                    metadata:   { failed_attempts: user.failed_login_count + 1 }
                });
                
		return res.status(403).json({ error: 'Account locked after too many attempts' })
            }

            await logEvent({
                user_id:    user.user_id,
                username:   user.username,
                event_type: 'login_failed',
                ip_address: req.ip,
                user_agent: req.headers['user-agent'],
                success:    false,
                metadata:   { reason: 'wrong_password', attempts: user.failed_login_count + 1 }
            });
            return res.status(401).json({ error: 'Invalid credentials' });
        }

       // step 4 — successful login, reset failed count
        await resetFailedLogins(user.user_id);
        await updateLastLogin(user.user_id);

        // step 5 — issue JWT
        const token = jwt.sign(
            { user_id: user.user_id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        // step 6 — save session to postgres
        await createSession({
            session_id:          uuidv4(),
            user_id:             user.user_id,
            refresh_token_hash:  'none',
            ip_address:          req.ip,
            user_agent:          req.headers['user-agent'],
            expires_at:          new Date(Date.now() + 60 * 60 * 1000)
        });

        // step 7 — log success to MongoDB
        await logEvent({
            user_id:    user.user_id,
            username:   user.username,
            event_type: 'login_success',
            ip_address: req.ip,
            user_agent: req.headers['user-agent'],
            success:    true,
            metadata:   {}
        });

        res.status(200).json({ message: 'Login successful', token });

    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
}

module.exports = { register, login };
