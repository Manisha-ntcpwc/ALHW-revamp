/*
  ALHW Portal - lists that used to be written in the code (SQL Server)

  1. Creates and fills mmt_criticality, mmt_quarter and mmt_title.
  2. mmt_project_stage: adds stage_key, project_stage (the value
     tbl_project.stage holds), step_label and step_hint.
  3. Creates and fills mmt_project_substage, the rows of the sub-stage date
     tables. not_applicable_label is the label of the row's "not applicable"
     tick box; NULL when the sub-stage always applies.
  4. tbl_project_substage and tbl_project_file: replaces the text column
     substage with substage_id. Stops, changing nothing, if a row has a sub-stage that is not in
     mmt_project_substage.

  5. mmt_user_role: adds sort_order when missing and corrects the name
     "SUPER ADMIN" to "Super Admin", as the permission rules spell it.

  stage_key and substage_key are used by the application: do not change them.
  Names, labels, order and status may be changed.

  Safe to run more than once. Run after 06_spec_columns.sql. Back up first:
  step 4 drops a column.
*/
SET XACT_ABORT ON;
SET NOCOUNT ON;
GO

BEGIN TRANSACTION;

-- ── 1. Name lists ────────────────────────────────────────────

IF OBJECT_ID(N'dbo.mmt_criticality', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.mmt_criticality (
        criticality_id INT IDENTITY(1,1) NOT NULL,
        criticality_name NVARCHAR(200) NOT NULL,
        sort_order INT NOT NULL CONSTRAINT DF_mmt_criticality_sort_order DEFAULT (0),
        status BIT NOT NULL CONSTRAINT DF_mmt_criticality_status DEFAULT (1),
        created_by INT NULL,
        updated_by INT NULL,
        created_at DATETIMEOFFSET NOT NULL,
        updated_at DATETIMEOFFSET NOT NULL,
        CONSTRAINT PK_mmt_criticality PRIMARY KEY (criticality_id),
        CONSTRAINT UQ_mmt_criticality_name UNIQUE (criticality_name)
    );
    PRINT 'Created table mmt_criticality';
END
IF NOT EXISTS (SELECT 1 FROM dbo.mmt_criticality)
BEGIN
    INSERT INTO dbo.mmt_criticality (criticality_name, sort_order, status, created_at, updated_at)
    SELECT v.name, v.sort_order, 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET()
    FROM (VALUES
        (N'High Critical', 1),
        (N'Medium Critical', 2),
        (N'Low Critical', 3),
        (N'Not Available', 4),
        (N'Project Completed', 5)
    ) AS v (name, sort_order);
    PRINT 'Filled mmt_criticality';
END

IF OBJECT_ID(N'dbo.mmt_quarter', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.mmt_quarter (
        quarter_id INT IDENTITY(1,1) NOT NULL,
        quarter_name NVARCHAR(200) NOT NULL,
        sort_order INT NOT NULL CONSTRAINT DF_mmt_quarter_sort_order DEFAULT (0),
        status BIT NOT NULL CONSTRAINT DF_mmt_quarter_status DEFAULT (1),
        created_by INT NULL,
        updated_by INT NULL,
        created_at DATETIMEOFFSET NOT NULL,
        updated_at DATETIMEOFFSET NOT NULL,
        CONSTRAINT PK_mmt_quarter PRIMARY KEY (quarter_id),
        CONSTRAINT UQ_mmt_quarter_name UNIQUE (quarter_name)
    );
    PRINT 'Created table mmt_quarter';
END
IF NOT EXISTS (SELECT 1 FROM dbo.mmt_quarter)
BEGIN
    INSERT INTO dbo.mmt_quarter (quarter_name, sort_order, status, created_at, updated_at)
    SELECT v.name, v.sort_order, 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET()
    FROM (VALUES
        (N'Q1', 1),
        (N'Q2', 2),
        (N'Q3', 3),
        (N'Q4', 4)
    ) AS v (name, sort_order);
    PRINT 'Filled mmt_quarter';
END

IF OBJECT_ID(N'dbo.mmt_title', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.mmt_title (
        title_id INT IDENTITY(1,1) NOT NULL,
        title_name NVARCHAR(200) NOT NULL,
        sort_order INT NOT NULL CONSTRAINT DF_mmt_title_sort_order DEFAULT (0),
        status BIT NOT NULL CONSTRAINT DF_mmt_title_status DEFAULT (1),
        created_by INT NULL,
        updated_by INT NULL,
        created_at DATETIMEOFFSET NOT NULL,
        updated_at DATETIMEOFFSET NOT NULL,
        CONSTRAINT PK_mmt_title PRIMARY KEY (title_id),
        CONSTRAINT UQ_mmt_title_name UNIQUE (title_name)
    );
    PRINT 'Created table mmt_title';
END
IF NOT EXISTS (SELECT 1 FROM dbo.mmt_title)
BEGIN
    INSERT INTO dbo.mmt_title (title_name, sort_order, status, created_at, updated_at)
    SELECT v.name, v.sort_order, 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET()
    FROM (VALUES
        (N'Mr.', 1),
        (N'Mrs.', 2),
        (N'Ms.', 3),
        (N'Dr.', 4),
        (N'Er.', 5)
    ) AS v (name, sort_order);
    PRINT 'Filled mmt_title';
END

-- ── 2. Stages ────────────────────────────────────────────────

IF COL_LENGTH(N'dbo.mmt_project_stage', N'stage_key') IS NULL ALTER TABLE dbo.mmt_project_stage ADD stage_key NVARCHAR(30) NULL;
IF COL_LENGTH(N'dbo.mmt_project_stage', N'project_stage') IS NULL ALTER TABLE dbo.mmt_project_stage ADD project_stage NVARCHAR(40) NULL;
IF COL_LENGTH(N'dbo.mmt_project_stage', N'step_label') IS NULL ALTER TABLE dbo.mmt_project_stage ADD step_label NVARCHAR(100) NULL;
IF COL_LENGTH(N'dbo.mmt_project_stage', N'step_hint') IS NULL ALTER TABLE dbo.mmt_project_stage ADD step_hint NVARCHAR(150) NULL;

EXEC sp_executesql N'
UPDATE s SET stage_key = v.stage_key, project_stage = v.project_stage, step_label = v.step_label, step_hint = v.step_hint
FROM dbo.mmt_project_stage s
JOIN (VALUES
    (0, N''details'',        NULL,                      N''Project Details'',      N''Details & location''),
    (1, N''planning'',       N''Under Detailed Study'', N''Project Planning (Prefeasibility)'', N''Prefeasibility & DPR preparation''),
    (2, N''tendering'',      N''Under Tendering'',      N''Under Tendering'',      N''Tender & award of contract''),
    (3, N''implementation'', N''Under Implementation'', N''Under Implementation'', N''Progress, expenditure, outcomes''),
    (4, N''completion'',     N''Project Completed'',    N''Project Completion'',   N''Completion date & certificate'')
) v (stage_id, stage_key, project_stage, step_label, step_hint) ON v.stage_id = s.stage_id
WHERE s.stage_key IS NULL;';

-- Databases filled before this stage was relabelled
EXEC sp_executesql N'
UPDATE dbo.mmt_project_stage SET step_label = N''Project Planning (Prefeasibility)''
WHERE stage_key = N''planning'' AND step_label = N''Prefeasibility / DPR'';
UPDATE dbo.mmt_project_stage SET step_hint = N''Prefeasibility & DPR preparation''
WHERE stage_key = N''planning'' AND step_hint = N''Survey & DPR preparation'';
UPDATE dbo.mmt_project_stage SET step_label = N''Under Tendering''
WHERE stage_key = N''tendering'' AND step_label = N''Tendering / Award'';';

-- ── 3. Sub-stages ────────────────────────────────────────────

IF OBJECT_ID(N'dbo.mmt_project_substage', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.mmt_project_substage (
        substage_id          INT IDENTITY(1,1) NOT NULL,
        substage_name        NVARCHAR(200)     NOT NULL,
        substage_key         NVARCHAR(30)      NOT NULL,
        stage_id             INT               NOT NULL,   -- the stage whose screen shows it
        not_applicable_label NVARCHAR(100)     NULL,
        sort_order           INT               NOT NULL CONSTRAINT DF_mmt_project_substage_sort_order DEFAULT (0),
        status               BIT               NOT NULL CONSTRAINT DF_mmt_project_substage_status DEFAULT (1),
        created_by           INT               NULL,
        updated_by           INT               NULL,
        created_at           DATETIMEOFFSET    NOT NULL,
        updated_at           DATETIMEOFFSET    NOT NULL,
        CONSTRAINT PK_mmt_project_substage PRIMARY KEY (substage_id),
        CONSTRAINT UQ_mmt_project_substage_name UNIQUE (substage_name),
        CONSTRAINT UQ_mmt_project_substage_key UNIQUE (substage_key),
        CONSTRAINT FK_mmt_project_substage_stage FOREIGN KEY (stage_id) REFERENCES dbo.mmt_project_stage (stage_id)
    );
    PRINT 'Created table mmt_project_substage';
END
IF NOT EXISTS (SELECT 1 FROM dbo.mmt_project_substage)
BEGIN
    INSERT INTO dbo.mmt_project_substage (substage_key, substage_name, stage_id, sort_order, not_applicable_label, status, created_at, updated_at)
    VALUES
        (N'prefeasibility', N'Pre-feasibility Survey', 1, 1, NULL,                   1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET()),
        (N'dpr',            N'DPR Preparation',        1, 2, N'DPR Not Applicable',  1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET()),
        (N'tendering',      N'Under Tendering',        2, 1, NULL,                   1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET()),
        (N'award',          N'Award of Contract',      2, 2, NULL,                   1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET());
    PRINT 'Filled mmt_project_substage';
END

-- ── 4. Sub-stage text to id ──────────────────────

IF COL_LENGTH(N'dbo.tbl_project_substage', N'substage') IS NOT NULL
BEGIN
    IF COL_LENGTH(N'dbo.tbl_project_substage', N'substage_id') IS NULL
        ALTER TABLE dbo.tbl_project_substage ADD substage_id INT NULL;

    EXEC sp_executesql N'
        UPDATE p SET substage_id = m.substage_id
        FROM dbo.tbl_project_substage p
        JOIN dbo.mmt_project_substage m ON m.substage_key = p.substage;
        IF EXISTS (SELECT 1 FROM dbo.tbl_project_substage WHERE substage_id IS NULL)
            THROW 50001, ''tbl_project_substage has sub-stages that are not in mmt_project_substage. Nothing was changed.'', 1;';

    ALTER TABLE dbo.tbl_project_substage ALTER COLUMN substage_id INT NOT NULL;
    IF EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.tbl_project_substage') AND name = N'tbl_project_substage_project_substage')
        DROP INDEX tbl_project_substage_project_substage ON dbo.tbl_project_substage;
    ALTER TABLE dbo.tbl_project_substage DROP COLUMN substage;
    EXEC sp_executesql N'
        ALTER TABLE dbo.tbl_project_substage ADD CONSTRAINT FK_tbl_project_substage_substage
            FOREIGN KEY (substage_id) REFERENCES dbo.mmt_project_substage (substage_id);
        CREATE UNIQUE INDEX tbl_project_substage_project_substage_id ON dbo.tbl_project_substage (project_id, substage_id);';
    PRINT 'tbl_project_substage: replaced substage with substage_id';
END

-- Files: only those of category substage have one
IF COL_LENGTH(N'dbo.tbl_project_file', N'substage') IS NOT NULL
BEGIN
    IF COL_LENGTH(N'dbo.tbl_project_file', N'substage_id') IS NULL
        ALTER TABLE dbo.tbl_project_file ADD substage_id INT NULL;

    EXEC sp_executesql N'
        UPDATE f SET substage_id = m.substage_id
        FROM dbo.tbl_project_file f
        JOIN dbo.mmt_project_substage m ON m.substage_key = f.substage;
        IF EXISTS (SELECT 1 FROM dbo.tbl_project_file WHERE substage IS NOT NULL AND substage_id IS NULL)
            THROW 50002, ''tbl_project_file has sub-stages that are not in mmt_project_substage. Nothing was changed.'', 1;';

    ALTER TABLE dbo.tbl_project_file DROP COLUMN substage;
    EXEC sp_executesql N'
        ALTER TABLE dbo.tbl_project_file ADD CONSTRAINT FK_tbl_project_file_substage
            FOREIGN KEY (substage_id) REFERENCES dbo.mmt_project_substage (substage_id);';
    PRINT 'tbl_project_file: replaced substage with substage_id';
END

-- ── 5. Roles ─────────────────────────────────────────────────

IF COL_LENGTH(N'dbo.mmt_user_role', N'sort_order') IS NULL
    ALTER TABLE dbo.mmt_user_role ADD sort_order INT NOT NULL CONSTRAINT DF_mmt_user_role_sort_order DEFAULT (0);
UPDATE dbo.mmt_user_role SET role_name = N'Super Admin'
WHERE role_name = N'SUPER ADMIN' COLLATE Latin1_General_CS_AS;

COMMIT TRANSACTION;
GO
