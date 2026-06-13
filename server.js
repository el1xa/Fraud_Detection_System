// load packages
const express = require("express");
const dotenv = require("dotenv");

// config() reads .env files and loads all var into 'process.env'
dotenv.config();

// accessing code from other files
require('./config/postgres');
require('./config/mongo');

const app = express(); // express() creates web server application
app.use(express.json()); // lets Express read JSON from requests

// Use PORT env var if exists, otherwise default to 3000
const PORT = process.env.PORT || 3000;

// When browser sends a GET request to '/health', server receives it
// Sever sends back {"status": "Server is running"}
// Browser receives and displays it
app.get('/health', (req,res) => {
	res.json({status: 'Server is running'});
});

// .listen() starts server, "Open port ___ and begin accepting connections"
// Before .listen(), server exists but nobody can talk to it. .listen() allows communicayion between browser and server
app.listen(PORT, () => {
	console.log(`Server running on port ${PORT}`);
});

// authoRoutes
const authRoutes = require('./routes/auth');
app.use('/auth', authRoutes);

// protected route - Admin only
const { authenticate, requirePermission } = require('./middleware/authMiddleware');
const pool = require('./config/postgres');

app.get('/admin/users',
	authenticate,
	requirePermission('users', 'read'), 
	async (req, res) => {
		const result = await pool.query('SELECT user_id, username, email, account_status FROM users')
		res.json(result.rows)
	}
);
