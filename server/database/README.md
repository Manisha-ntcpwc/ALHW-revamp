# Database scripts

SQL scripts for the tables added for sign-in security, roles, projects and drop requests. Use them when a DBA needs to review or apply the schema by hand, for example on a server where the application's database user may not create tables.

The application does the same on startup: `src/db/upgrade.js` updates an existing `users` table, and `sequelize.sync()` creates any missing table. You don't need the scripts for local development.

## SQL Server (`sqlserver/`)

Run them in this order:

| Script | What it does |
|---|---|
| `01_users.sql` | Updates `users`: removes the old two-role CHECK constraint, moves "Site Officer" users to "Nodal Officer", and adds `failed_login_count`, `locked_until`, `last_login_at` and `password_changed_at`. On an empty database it creates the table instead. |
| `02_auth_and_projects.sql` | Creates `user_sessions`, `password_reset_tokens`, `projects` and `project_drop_requests`, with their keys and indexes. |
| `03_seed_projects.sql` | Optional. Adds the 18 starting projects. It skips any project code that is already there. |

```bash
sqlcmd -S <host>,1433 -U <user> -d <database> -C -b -i database/sqlserver/01_users.sql
sqlcmd -S <host>,1433 -U <user> -d <database> -C -b -i database/sqlserver/02_auth_and_projects.sql
sqlcmd -S <host>,1433 -U <user> -d <database> -C -b -i database/sqlserver/03_seed_projects.sql
```

You can also open the scripts in SSMS or Azure Data Studio and run them there.

- You can run each script more than once. Each step checks first, and each script runs in a transaction, so a failure changes nothing.
- They create the same tables the application creates. Index names match the ones Sequelize uses, so the server doesn't add duplicate indexes when it starts.
- Allowed values (roles, stages, statuses, progress 0–100) are checked by the application, not by the database.

When a model in `src/models/` changes, update these scripts in the same commit.
