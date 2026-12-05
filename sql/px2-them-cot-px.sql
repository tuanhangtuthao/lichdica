-- Thêm cột phân xưởng cho nhân viên (chạy 1 lần ở database Sản xuất / Cakip).
-- Nhân viên cũ tự thành PX1; PX2 nhập thêm sau.
alter table employees add column if not exists px text not null default 'PX1';
alter table employees drop constraint if exists employees_px_check;
alter table employees add constraint employees_px_check check (px in ('PX1','PX2'));
