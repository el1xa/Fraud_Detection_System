# Fraud Detection & Secure Identity Engine

A backend security engine implementing IAM (Identity & Access Management) and SIEM (Security Information and Event Management) principles, built with Node.js, Express, PostgreSQL, and MongoDB.

This project is Incomplete, my initial idea was to build a fraud detection engine. So far, only the IAM backend is complete.

## Overview

This project simulates two real-world enterprise security systems:

- **IAM Core** (PostgreSQL) — manages user identities, roles, permissions, and sessions with strict relational integrity
- **SIEM Audit Log** (MongoDB) — records every security event for threat detection and compliance auditing

## Features

- JWT authentication with 1-hour expiry
- bcrypt password hashing (12 salt rounds)
- Account lockout after 5 failed login attempts (30-minute lockout)
- RBAC (Role-Based Access Control) enforced in middleware
- ABAC time-based access restrictions (schema-ready)
- MongoDB SIEM logging of all security events
- Session management with revocation support
- Parameterised queries throughout (SQL injection prevention)
- Principle of least privilege applied to all roles

## Tech Stack

- **Runtime:** Node.js v24
- **Framework:** Express.js
- **IAM Database:** PostgreSQL
- **SIEM Database:** MongoDB
- **Auth:** JSON Web Tokens (JWT) + bcrypt
- **ODM:** Mongoose

## Architecture

```
Request → Routes → Middleware (JWT + RBAC) → Controllers → Models → Database
                                                              ↓
                                                    MongoDB Audit Log
```

### IAM Schema (PostgreSQL)

```
users ──────────── user_roles ──────── roles
                       │                 │
                  user_identities   role_permissions
                       │                 │
                   sessions         permissions
```

### RBAC Permission Matrix

| Permission | admin | auditor | user |
|---|---|---|---|
| users:read | ✅ | ✅ | ❌ |
| users:delete | ✅ | ❌ | ❌ |
| sessions:revoke | ✅ | ❌ | ❌ |
| sessions:read | ✅ | ✅ | ❌ |
| audit:read | ✅ | ✅ | ❌ |
| roles:assign | ✅ | ❌ | ❌ |
| profile:read | ✅ | ✅ | ✅ |

## Project Structure

```
fraud-detection-engine/
├── config/
│   ├── postgres.js        # PostgreSQL connection pool
│   └── mongo.js           # MongoDB connection
├── controllers/
│   └── authController.js  # Login, register logic
├── middleware/
│   └── authMiddleware.js  # JWT verification + RBAC enforcement
├── models/
│   ├── userModel.js       # PostgreSQL queries
│   └── auditModel.js      # MongoDB security event schema
├── routes/
│   └── auth.js            # Auth endpoints
├── sql               
│   └── iam_schema.js      # PostgreSQL schema (IAM tables)
│   └── iam_schema.js      # Default roles, permissions, users
└── server.js              # Entry point
```

## Getting Started

### Prerequisites
- Node.js v18+
- PostgreSQL
- MongoDB

### Installation

```bash
git clone https://github.com/yourusername/fraud-detection-engine
cd fraud-detection-engine
npm install
```

### Environment Variables

Create a `.env` file in the root directory:

```
PORT=3000
PG_HOST=localhost
PG_PORT=5432
PG_USER=your_postgres_user
PG_PASSWORD=your_postgres_password
PG_DATABASE=fraud_detection
MONGO_URI=mongodb://localhost:27017/siem_logs
JWT_SECRET=your_long_random_secret
```

### Database Setup

```bash
# In pgAdmin or psql, create the database
CREATE DATABASE fraud_detection;

# Then run schema and seed files
psql -U postgres -d fraud_detection -f schema.sql
psql -U postgres -d fraud_detection -f seed.sql
```

### Run

```bash
node server.js
```

## API Endpoints

### Auth Routes

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| POST | /auth/register | Register new user | No |
| POST | /auth/login | Login, returns JWT | No |
| GET | /admin/users | List all users | Yes (users:read) |
| GET | /health | Health check | No |

### Example Requests

**Register:**
```bash
curl -X POST http://localhost:3000/auth/register \
-H "Content-Type: application/json" \
-d '{"first_name":"John","last_name":"Doe","username":"johndoe","email":"john@example.com","password":"SecurePass123!"}'
```

**Login:**
```bash
curl -X POST http://localhost:3000/auth/login \
-H "Content-Type: application/json" \
-d '{"username":"johndoe","password":"SecurePass123!"}'
```

**Protected Route:**
```bash
curl http://localhost:3000/admin/users \
-H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Security Events Logged to MongoDB

Every security-relevant action is recorded:

| Event | Trigger |
|---|---|
| `register` | New user created |
| `login_success` | Successful authentication |
| `login_failed` | Wrong password or unknown user |
| `account_locked` | 5 failed attempts reached |
| `permission_denied` | RBAC check failed |
| `session_revoked` | User logged out |

## Planned Improvements

- [ ] Google OAuth / SSO (user_identities table is schema-ready)
- [ ] ABAC time-based enforcement in middleware (columns already in user_roles)
- [ ] Refresh token rotation
- [ ] IP-based rate limiting
- [ ] Brute force detection across IPs via MongoDB aggregation
- [ ] Threat detection dashboard

## Key Security Concepts Applied

- **Bcrypt** — one-way password hashing, cannot be reversed
- **JWT** — stateless authentication tokens with expiry
- **RBAC** — role-based access control enforced server-side in middleware
- **ABAC** — attribute-based time restrictions (schema-designed)
- **Parameterised queries** — SQL injection prevention throughout
- **Least privilege** — each role has minimum necessary permissions
- **Audit logging** — every security event recorded with full context
- **Account lockout** — brute force protection with timed lockout
- **Session revocation** — JWT + database sessions for immediate logout

## Author

Built as a cybersecurity portfolio project demonstrating IAM and SIEM engineering principles.
