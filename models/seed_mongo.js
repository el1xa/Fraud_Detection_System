// loading libraries
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// loading env varibles to process.env
dotenv.config();

const { logEvent } = require('./models/auditModel');

async function seedMongo() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    await logEvent({
        username:   'alice_admin',
        event_type: 'login_success',
        ip_address: '192.168.1.10',
        user_agent: 'Mozilla/5.0',
        success:    true,
        metadata:   { note: 'seed test' }
    });

    await logEvent({
        username:   'unknown',
        event_type: 'login_failed',
        ip_address: '10.0.0.1',
        user_agent: 'curl/7.68',
        success:    false,
        metadata:   { reason: 'user_not_found' }
    });

    await logEvent({
        username:   'dave_user',
        event_type: 'account_locked',
        ip_address: '10.0.0.1',
        user_agent: 'curl/7.68',
        success:    false,
        metadata:   { failed_attempts: 5 }
    });

    console.log('MongoDB seeded — 3 events written');
    await mongoose.disconnect();;
}

seedMongo();
