-- TaskMate schema (aligned with class diagram + backend queries)
CREATE DATABASE IF NOT EXISTS taskmate;
USE taskmate;

DROP TABLE IF EXISTS project_tasks;
DROP TABLE IF EXISTS project_members;
DROP TABLE IF EXISTS projects;
DROP TABLE IF EXISTS assignments;
DROP TABLE IF EXISTS schedules;
DROP TABLE IF EXISTS todos;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  nickname VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  prodi VARCHAR(150) NULL,
  exam_start_date DATE NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE todos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  task_name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL DEFAULT 'Personal',
  due_date DATE NULL,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_todos_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE schedules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  course VARCHAR(150) NOT NULL,
  day VARCHAR(20) NOT NULL,
  time_start TIME NOT NULL,
  time_end TIME NOT NULL,
  room VARCHAR(100) NOT NULL,
  lecturer VARCHAR(150) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_schedules_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  course VARCHAR(150) NOT NULL,
  title VARCHAR(255) NOT NULL,
  due_date DATETIME NOT NULL,
  notes TEXT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'pending',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_assignments_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT NULL,
  due_date DATE NULL,
  lecturer VARCHAR(150) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE project_members (
  project_id INT NOT NULL,
  user_id INT NOT NULL,
  PRIMARY KEY (project_id, user_id),
  CONSTRAINT fk_pm_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  CONSTRAINT fk_pm_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE project_tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  assignee_id INT NULL,
  task_title VARCHAR(255) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'todo',
  due_date DATE NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pt_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  CONSTRAINT fk_pt_assignee FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Seed data (password for all users: pass123)
-- bcrypt hash for "pass123"
SET @pw = '$2b$10$p1KUEYHlaGoR5JqCSdtEN.gWDhCktJoiP5sjquwRoLhBNMUeeJ7gq';

INSERT INTO users (id, first_name, last_name, nickname, email, password, prodi, exam_start_date) VALUES
(1, 'Budi',   'Santoso',  'budi',  'budi@mail.com',  @pw, 'Informatika', '2026-04-06'),
(2, 'Siti',   'Aminah',   'siti',  'siti@mail.com',  @pw, 'Informatika', '2026-04-06'),
(3, 'Andi',   'Pratama',  'andi',  'andi@mail.com',  @pw, 'Sistem Informasi', '2026-04-13'),
(4, 'Rina',   'Lestari',  'rina',  'rina@mail.com',  @pw, 'Informatika', '2026-04-06');

INSERT INTO todos (user_id, task_name, category, due_date, is_completed) VALUES
(1, 'Beli binder kuliah',        'Personal', '2026-12-07', FALSE),
(1, 'Review materi basis data',  'Kuliah',   '2026-12-08', FALSE),
(1, 'Bayar UKT',                 'Personal', '2026-12-10', TRUE),
(2, 'Kerjakan latihan SQL',      'Kuliah',   '2026-12-07', FALSE),
(2, 'Rapat kelompok RPL',        'Kuliah',   '2026-12-09', FALSE),
(3, 'Baca jurnal HCI',           'Kuliah',   '2026-12-11', FALSE),
(4, 'Siapkan slide presentasi',  'Kuliah',   '2026-12-08', FALSE);

INSERT INTO schedules (user_id, course, day, time_start, time_end, room, lecturer) VALUES
(1, 'Rekayasa Perangkat Lunak', 'Senin',  '08:00:00', '10:30:00', 'Ruang 301', 'Pak Dimas'),
(1, 'Basis Data',               'Selasa', '10:00:00', '12:30:00', 'Lab DB',    'Bu Rani'),
(1, 'Pemrograman Web',          'Rabu',   '13:00:00', '15:30:00', 'Lab 2',     'Pak Andra'),
(2, 'Rekayasa Perangkat Lunak', 'Senin',  '08:00:00', '10:30:00', 'Ruang 301', 'Pak Dimas'),
(2, 'Basis Data',               'Selasa', '10:00:00', '12:30:00', 'Lab DB',    'Bu Rani'),
(3, 'Interaksi Manusia Komputer','Kamis','09:00:00', '11:30:00', 'Ruang 204', 'Bu Maya'),
(4, 'Rekayasa Perangkat Lunak', 'Senin',  '08:00:00', '10:30:00', 'Ruang 301', 'Pak Dimas');

INSERT INTO assignments (user_id, course, title, due_date, notes, status) VALUES
(1, 'Basis Data',               'ERD & Normalisasi',           '2026-12-10 23:59:00', 'Kerjakan individu, kumpulkan PDF', 'pending'),
(1, 'Rekayasa Perangkat Lunak', 'SRS Dokumen',                 '2026-12-15 23:59:00', 'Bab 1-3',                           'in_progress'),
(1, 'Pemrograman Web',          'Tugas CRUD',                  '2026-12-05 23:59:00', 'Sudah lewat deadline',              'pending'),
(2, 'Basis Data',               'ERD & Normalisasi',           '2026-12-10 23:59:00', 'Kerjakan individu',                 'pending'),
(2, 'Rekayasa Perangkat Lunak', 'SRS Dokumen',                 '2026-12-15 23:59:00', 'Bagian use case',                   'pending'),
(3, 'Interaksi Manusia Komputer','Prototype Figma',             '2026-12-12 23:59:00', 'High fidelity',                     'in_progress'),
(4, 'Rekayasa Perangkat Lunak', 'SRS Dokumen',                 '2026-12-15 23:59:00', 'Bagian class diagram',              'completed');

INSERT INTO projects (id, title, description, due_date, lecturer) VALUES
(1, 'TaskMate App',       'Aplikasi manajemen tugas mahasiswa',           '2026-12-20', 'Pak Dimas'),
(2, 'Sistem Perpustakaan','Aplikasi peminjaman buku perpustakaan kampus', '2026-12-28', 'Bu Rani');

INSERT INTO project_members (project_id, user_id) VALUES
(1, 1), (1, 2), (1, 4),
(2, 1), (2, 3);

INSERT INTO project_tasks (project_id, assignee_id, task_title, status, due_date) VALUES
(1, 1, 'Setup project & database', 'done',        '2026-12-06'),
(1, 2, 'Desain UI dashboard',      'in_progress', '2026-12-10'),
(1, 4, 'Buat dokumentasi SRS',     'todo',        '2026-12-15'),
(1, 1, 'Integrasi API',            'todo',        '2026-12-18'),
(2, 3, 'Desain ERD',               'in_progress', '2026-12-12'),
(2, 1, 'Implementasi login',       'todo',        '2026-12-14');
