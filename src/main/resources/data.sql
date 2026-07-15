INSERT INTO employee (employee_code, full_name, email, role, department)
VALUES
    ('EMP001', 'Tuan Ho Anh', 'tuanha@company.com', 'Senior Java Developer', 'FSOFT-Q1'),
    ('EMP002', 'Nguyen Van A', 'nguyenvana@company.com', 'Backend Developer', 'FSOFT-Q1'),
    ('EMP003', 'Tran Thi B', 'tranthib@company.com', 'QA Engineer', 'FSOFT-Q2'),
    ('EMP004', 'Le Van C', 'levanc@company.com', 'Java Developer', 'FSOFT-Q2'),
    ('EMP005', 'Pham Thi D', 'phamthid@company.com', 'Frontend Developer', 'FSOFT-Q1'),
    ('EMP006', 'Hoang Van E', 'hoangvane@company.com', 'Senior Java Developer', 'FSOFT-Q3'),
    ('EMP007', 'Vu Thi F', 'vuthif@company.com', 'Business Analyst', 'FSOFT-Q2'),
    ('EMP008', 'Dang Van G', 'dangvang@company.com', 'DevOps Engineer', 'FSOFT-Q3'),
    ('EMP009', 'Bui Thi H', 'buithih@company.com', 'Java Developer', 'FSOFT-Q1'),
    ('EMP010', 'Do Van I', 'dovani@company.com', 'Solution Architect', 'FSOFT-Q3'),
    ('EMP011', 'Ngo Thi K', 'ngothik@company.com', 'QA Engineer', 'FSOFT-Q2'),
    ('EMP012', 'Ly Van L', 'lyvanl@company.com', 'Fullstack Developer', 'FSOFT-Q1')
ON CONFLICT (employee_code) DO NOTHING;

INSERT INTO project (project_code, project_name, customer, start_date, end_date, status)
VALUES
    ('NCG', 'Next Core Gateway', 'NCG Customer', '2026-01-01', '2026-12-31', 'ACTIVE'),
    ('GRID', 'Grid Modernization', 'Grid Customer', '2026-02-01', '2026-10-31', 'PLANNING'),
    ('INTAI', 'Internal AI', 'Internal', '2026-03-01', '2026-09-30', 'COMPLETED'),
    ('PAY', 'Payment Hub', 'FinBank', '2026-01-15', '2026-11-30', 'ACTIVE'),
    ('CRM', 'CRM Revamp', 'RetailCo', '2026-02-01', '2026-12-15', 'ACTIVE'),
    ('DWH', 'Data Warehouse', 'InsureX', '2026-04-01', '2026-12-31', 'PLANNING'),
    ('LEGACY', 'Legacy Migration', 'OldSystem Corp', '2025-06-01', '2026-01-31', 'COMPLETED')
ON CONFLICT (project_code) DO NOTHING;

-- Allocations are seeded by employee_code / project_code lookups so the script stays
-- portable across environments, and the NOT EXISTS guard keeps it idempotent on restart.
-- Only non-COMPLETED projects receive allocations (business rule 3).
INSERT INTO allocation (employee_id, project_id, allocation_percent, role_in_project, start_date, end_date)
SELECT e.employee_id, p.project_id, v.pct, v.role_in_project, v.start_date, v.end_date
FROM (
    VALUES
        ('EMP001', 'NCG',  60, 'Backend Developer',     DATE '2026-01-01', DATE '2026-06-30'),
        ('EMP001', 'PAY',  40, 'Backend Developer',     DATE '2026-02-01', DATE '2026-08-31'),
        ('EMP002', 'NCG',  50, 'Backend Developer',     DATE '2026-01-01', DATE '2026-06-30'),
        ('EMP002', 'CRM',  45, 'Backend Developer',     DATE '2026-02-01', DATE '2026-07-31'),
        ('EMP003', 'NCG',  30, 'QA Engineer',           DATE '2026-01-01', DATE '2026-06-30'),
        ('EMP003', 'GRID', 30, 'QA Engineer',           DATE '2026-03-01', DATE '2026-08-31'),
        ('EMP004', 'CRM',  50, 'Java Developer',        DATE '2026-02-01', DATE '2026-09-30'),
        ('EMP005', 'CRM',  40, 'Frontend Developer',    DATE '2026-02-01', DATE '2026-08-31'),
        ('EMP005', 'PAY',  40, 'Frontend Developer',    DATE '2026-01-15', DATE '2026-07-31'),
        ('EMP006', 'NCG',  45, 'Senior Java Developer', DATE '2026-01-01', DATE '2026-07-31'),
        ('EMP006', 'PAY',  45, 'Senior Java Developer', DATE '2026-02-01', DATE '2026-08-31'),
        ('EMP007', 'GRID', 20, 'Business Analyst',      DATE '2026-03-01', DATE '2026-07-31'),
        ('EMP008', 'PAY',  60, 'DevOps Engineer',       DATE '2026-01-15', DATE '2026-11-30'),
        ('EMP008', 'NCG',  40, 'DevOps Engineer',       DATE '2026-01-01', DATE '2026-09-30'),
        ('EMP009', 'CRM',  30, 'Java Developer',        DATE '2026-02-01', DATE '2026-08-31'),
        ('EMP010', 'NCG',  25, 'Solution Architect',    DATE '2026-01-01', DATE '2026-12-31'),
        ('EMP010', 'GRID', 25, 'Solution Architect',    DATE '2026-02-01', DATE '2026-10-31'),
        ('EMP010', 'DWH',  25, 'Solution Architect',    DATE '2026-04-01', DATE '2026-12-31'),
        ('EMP012', 'PAY',  50, 'Fullstack Developer',   DATE '2026-01-15', DATE '2026-09-30')
) AS v(emp_code, proj_code, pct, role_in_project, start_date, end_date)
JOIN employee e ON e.employee_code = v.emp_code
JOIN project p ON p.project_code = v.proj_code
WHERE NOT EXISTS (
    SELECT 1 FROM allocation a
    WHERE a.employee_id = e.employee_id AND a.project_id = p.project_id
);
