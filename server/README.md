# SecureNote Server

CommonJS Express API backed by PostgreSQL and Sequelize.

## Setup

1. Copy `.env.example` to `.env`.
2. Create the configured database with `npm run db:create`.
3. Enter the database and security settings in `.env`.
4. Install packages with `npm install`.
5. Create or update the Sequelize tables with `npm run db:sync`.
6. Start development mode with `npm run dev`.

## Administrator account

Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env`, then run
`npm run seed`. The password must contain at least 12 characters, uppercase,
lowercase, a number, and a symbol. The command creates the administrator or
promotes an existing account with the same email.

The server authenticates the PostgreSQL connection before listening. It does not
alter the schema automatically during startup. Run `npm run db:sync` after adding
or changing models. The health endpoint is available at `GET /api/health`.

## Security

The API implements password history and expiry, passwordless email-code login,
revocable device-bound sessions, CSRF protection, global and endpoint-specific
throttling, IP blocking/allow-listing, role-based access control, and AES-256-GCM
encryption for note content. See `../docs/security.md` for deployment settings
and the control rationale.
