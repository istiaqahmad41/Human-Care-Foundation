# Human Care Foundation

A responsive charity site prepared for Netlify, with Netlify Functions and a hosted MySQL/MariaDB database for contact submissions and member accounts.

## What runs on Netlify

- Static pages and assets are served from `public/`.
- Functions in `netlify/functions/` handle contact submissions, registration, login, sessions, and the admin inbox.
- Contact messages are stored in `user_db.contact_messages`.
- New accounts are members. Admin accounts must be promoted separately; public registration cannot grant admin access.
- The legacy PHP files in the repository root are not published or executed by Netlify.

## Configure MySQL

1. Provision a hosted MySQL/MariaDB database that permits TLS connections from Netlify Functions.
2. Run [`database/schema.sql`](./database/schema.sql) against that database.
3. If migrating existing PHP accounts, run [`database/migrate-legacy-users.sql`](./database/migrate-legacy-users.sql) after the schema. Legacy MD5 password hashes are upgraded to bcrypt after a successful login. Imported accounts are members; the old public signup allowed self-selecting admin, so old roles are intentionally not trusted.
4. Promote a trusted account to administrator in the database:

   ```sql
   UPDATE users SET role = 'admin' WHERE email = 'admin@example.org';
   ```

5. In Netlify, add these environment variables under **Site configuration → Environment variables**:

   - `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
   - `DB_SSL=true`
   - `AUTH_SECRET` (at least 32 random bytes; generate one with `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`)

Never commit real credentials or put them in the `public/` folder. Use a database user restricted to this database, not the MySQL `root` account.

## Deploy

Connect this repository to Netlify and deploy from the repository root. `netlify.toml` sets the publish directory and Functions routes. The database and environment variables must be configured before the backend can accept messages or accounts.

For local development, copy `.env.example` to `.env` and fill in values for a reachable MySQL database. Install the Netlify CLI if you want to run the functions locally, then start the site:

```powershell
npm install
npm install --global netlify-cli
netlify dev
```

For a local MySQL instance without TLS, set `DB_SSL=false` in `.env`. Run the tests with `npm test`.

The contribution page remains a demo and does not process payments.
