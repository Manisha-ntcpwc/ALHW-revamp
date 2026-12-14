/*
  ALHW Portal - user table tbl_user (SQL Server)

  Brings the user table (tbl_user) up to date for sign-in security and the three roles
  (Nodal Officer, Admin, Super Admin), or creates it on an empty database.
  Safe to run more than once: every step checks before it changes anything.

  Run before 02_auth_and_projects.sql, which references tbl_user(id).
*/
SET XACT_ABORT ON;
SET NOCOUNT ON;
GO

BEGIN TRANSACTION;

-- Empty database: create the table as the application defines it
IF OBJECT_ID(N'dbo.tbl_user', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.tbl_user (
        id                  INT IDENTITY(1,1) NOT NULL,
        login_id            NVARCHAR(20)      NULL,
        password            NVARCHAR(100)     NOT NULL,   -- bcrypt hash, never plain text
        title               NVARCHAR(10)      NULL,
        user_name           NVARCHAR(120)     NOT NULL,
        designation         NVARCHAR(150)     NULL,
        role                NVARCHAR(30)      NOT NULL CONSTRAINT DF_tbl_user_role DEFAULT (N'Nodal Officer'),
        email               NVARCHAR(150)     NOT NULL,
        phone               NVARCHAR(20)      NULL,
        active              BIT               NOT NULL CONSTRAINT DF_tbl_user_active DEFAULT (1),
        failed_login_count  INT               NOT NULL CONSTRAINT DF_tbl_user_failed_login_count DEFAULT (0),
        locked_until        DATETIMEOFFSET    NULL,
        last_login_at       DATETIMEOFFSET    NULL,
        password_changed_at DATETIMEOFFSET    NULL,
        created_at          DATETIMEOFFSET    NOT NULL,
        updated_at          DATETIMEOFFSET    NOT NULL,
        CONSTRAINT PK_tbl_user PRIMARY KEY (id),
        CONSTRAINT UQ_tbl_user_login_id UNIQUE (login_id),
        CONSTRAINT UQ_tbl_user_email UNIQUE (email)
    );
    PRINT 'Created table tbl_user';
END
ELSE
BEGIN
    -- 1. The old role column allowed only 'Nodal Officer' and 'Site Officer'
    --    through a CHECK constraint. Drop it; the application checks roles.
    DECLARE @constraint SYSNAME, @sql NVARCHAR(400);
    DECLARE role_checks CURSOR LOCAL FAST_FORWARD FOR
        SELECT cc.name
        FROM sys.check_constraints cc
        JOIN sys.columns c ON c.object_id = cc.parent_object_id AND c.column_id = cc.parent_column_id
        WHERE cc.parent_object_id = OBJECT_ID(N'dbo.tbl_user') AND c.name = N'role';
    OPEN role_checks;
    FETCH NEXT FROM role_checks INTO @constraint;
    WHILE @@FETCH_STATUS = 0
    BEGIN
        SET @sql = N'ALTER TABLE dbo.tbl_user DROP CONSTRAINT ' + QUOTENAME(@constraint);
        EXEC sys.sp_executesql @sql;
        PRINT 'Dropped old role constraint ' + @constraint;
        FETCH NEXT FROM role_checks INTO @constraint;
    END
    CLOSE role_checks;
    DEALLOCATE role_checks;

    -- 2. 'Site Officer' is no longer a role
    UPDATE dbo.tbl_user SET role = N'Nodal Officer' WHERE role = N'Site Officer';
    IF @@ROWCOUNT > 0 PRINT 'Moved Site Officer users to Nodal Officer';

    -- 3. Columns for login security
    IF COL_LENGTH(N'dbo.tbl_user', N'failed_login_count') IS NULL
        ALTER TABLE dbo.tbl_user ADD failed_login_count INT NOT NULL
            CONSTRAINT DF_tbl_user_failed_login_count DEFAULT (0);
    IF COL_LENGTH(N'dbo.tbl_user', N'locked_until') IS NULL
        ALTER TABLE dbo.tbl_user ADD locked_until DATETIMEOFFSET NULL;
    IF COL_LENGTH(N'dbo.tbl_user', N'last_login_at') IS NULL
        ALTER TABLE dbo.tbl_user ADD last_login_at DATETIMEOFFSET NULL;
    IF COL_LENGTH(N'dbo.tbl_user', N'password_changed_at') IS NULL
        ALTER TABLE dbo.tbl_user ADD password_changed_at DATETIMEOFFSET NULL;
END

COMMIT TRANSACTION;
GO
