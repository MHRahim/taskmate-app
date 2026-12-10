# TaskMate Edu

Aplikasi manajemen tugas mahasiswa berbasis web, dibuat dari class diagram dan desain PDF TaskMate.

## Tech Stack
- **Frontend**: React + Vite
- **Backend**: Node.js + Express (Dockerized)
- **Database**: MySQL 8 (Dockerized)
- **Infra**: Docker Compose

## Struktur
```text
taskmate-app/
├── backend/                 # Express API
├── frontend/                # React app
├── database/
│   └── init.sql             # Schema + seed data
├── docker-compose.yml
└── README.md
```

## Menjalankan dengan Docker (lokal)
Pastikan Docker dan Docker Compose terpasang.

```bash
docker compose up --build
```

Layanan:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- MySQL: localhost:3317 (user `root`, password `rootpassword`, db `taskmate`)

Database akan otomatis dibuat dan di-seed dari `database/init.sql` saat container MySQL pertama kali dibuat.

## Deploy di Vercel
- Repo ini dikonfigurasi sebagai Vercel project multi-service (`vercel.json`): `frontend` (Vite) dan `backend` (Express).
- Routing publik: `/api/*` -> `backend`, `/*` -> `frontend`.
- Database: gunakan managed MySQL eksternal (konvensional di Vercel; Docker/MySQL container lokal tidak dipakai di Vercel). Rekomendasi gratis: **TiDB Cloud Serverless** (MySQL-compatible, works with `mysql2` + `database/init.sql`).
  1. Buat cluster di https://tidbcloud.com (Serverless, free), lalu buat database (mis. `taskmate`) dan ambil connection string (MySQL).
  2. Di Vercel set env: `DATABASE_URL` (connection string TiDB), `JWT_SECRET` (random), `DB_SSL=true`.
  3. Jalankan `database/init.sql` sekali ke DB tersebut (TiDB SQL Editor / `mysql` client). Jika provider memakai nama DB fixed, sesuaikan 2 baris awal (`CREATE DATABASE`/`USE`).
- `VITE_API_URL` opsional; default frontend memakai same-origin `/api`.

## Akun Seed
- Email: `asya@student.ac.id`
- Password: `password123`

## Fitur
- Auth: register, login, profile update
- Dashboard: todo, schedule ringkas, due soon, project cards, countdown exam
- Schedule CRUD
- Assignment CRUD + filter completed
- Todo CRUD + toggle complete
- Group Projects CRUD + project tasks (To Do / In Progress / Completed)

## Catatan
- `database/init.sql` berisi schema yang mengikuti class diagram (User, Schedule, Assignment, Todo, Project, ProjectTask) plus tabel relasi `project_members` untuk relasi many-to-many User-Project.
- Jika ingin reset DB seed: `docker compose down -v && docker compose up --build`.
