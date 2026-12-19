# Human Care Foundation

A responsive charity-organization frontend for Human Care Foundation.

## Preview the frontend

Run a local static server from this folder:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8000/>.

The contribution form is a frontend demonstration only; it does not process payments.

## Enable contact form storage

The contact form uses PHP with MySQL/MariaDB, matching the existing project backend.

1. Start PHP and MySQL through a local stack such as XAMPP, and serve this folder from its web root.
2. Create the `user_db` database if it does not exist, then import [`contact_messages.sql`](./contact_messages.sql).
3. Configure the database connection in `config.php` and open `Contact.html` through the PHP web server, not Python's static server.

Submissions are stored in the `contact_messages` table. The static preview cannot execute PHP. Use a dedicated database account and password (not the MySQL `root` account) for a deployed site.

The PHP sign-in and account pages also need the PHP/MySQL environment to run.
