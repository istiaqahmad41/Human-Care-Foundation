USE user_db;

-- Run only when importing accounts from the old PHP application's user_form table.
-- Legacy MD5 hashes are upgraded to bcrypt the first time each user signs in.
INSERT IGNORE INTO users (name, email, password_hash, role)
SELECT LEFT(TRIM(name), 120),
       LOWER(TRIM(email)),
       password,
       'member'
FROM user_form;
