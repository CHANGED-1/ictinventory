# ICT Asset Inventory & Lifecycle Management System — Backend

This is the Phase 2/3 implementation (Database + Backend) of the
**ICT Asset Inventory Database Technical Guide**: a Django + Django REST
Framework backend on PostgreSQL, built strictly against the schema,
status/condition model, numbering convention, and API surface defined
in that guide.

Every model below cites the guide section it implements, so you can
trace any table straight back to the design document.

## 1. Project layout

```
config/         Django project settings, root urls, wsgi/asgi
accounts/       §5.1 users, §5.2 roles, §20 audit log + auth
org/            §5.3 departments, §5.4 locations, §5.5 categories, §7 suppliers
assets/         §5.6 assets (core table), §6 status/condition, §14 components, §17 QR
lifecycle/      §8 assignments, §9 transfers, §10 maintenance, §11 disposal,
                §12 documents, §13 audits
reports/        §18 dashboard, §19 reports
```

Each app owns its own `models.py`, `serializers.py`, `views.py`, `urls.py`,
and `admin.py` — this maps 1:1 onto the guide's §23 module list.

## 2. Requirements

- Python 3.11+
- PostgreSQL 14+ (SQLite is used automatically as a fallback if no
  `DB_ENGINE` is set, so you can try the project without installing
  Postgres first)

## 3. Setup

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env               # then edit .env with real values
python manage.py migrate
python manage.py seed_demo_data    # roles, departments, categories, admin login
python manage.py runserver
```

`seed_demo_data` creates:
- The six roles from Guide §5.2 (Super Administrator … Normal User)
- The six example departments from Guide §5.3
- Ten starter asset categories with their §21 tag prefixes (LAP, DES, MON, PRN, NET, SRV, UPS, PHN, PRJ)
- A superuser login: **`ictadmin` / `ChangeMe!12345`** — change this immediately.

### Switching to PostgreSQL

In `.env`, set:

```
DB_ENGINE=django.db.backends.postgresql
DB_NAME=ict_inventory
DB_USER=ict_inventory_user
DB_PASSWORD=<your password>
DB_HOST=localhost
DB_PORT=5432
```

Create the database and role first:

```sql
CREATE DATABASE ict_inventory;
CREATE USER ict_inventory_user WITH PASSWORD 'your password';
GRANT ALL PRIVILEGES ON DATABASE ict_inventory TO ict_inventory_user;
```

Then re-run `python manage.py migrate`.

## 4. What's implemented vs. the guide

| Guide section | Status |
|---|---|
| §5 Core tables (users, roles, departments, locations, categories, assets, suppliers) | ✅ Models + migrations |
| §6 Status vs. condition as separate constrained fields | ✅ `AssetStatus` / `AssetCondition` choices |
| §7 Suppliers | ✅ |
| §8 Assignment history (never overwritten) | ✅ + signal keeps `Asset.current_user`/status in sync automatically |
| §9 Transfers | ✅ + signal syncs `Asset.department`/`location` |
| §10 Maintenance records | ✅ |
| §11 Disposal — asset auto-flips to `DISPOSED` | ✅ enforced in `AssetDisposal.save()`, verified by test below |
| §12 Documents/attachments | ✅ file upload via `AssetDocument` |
| §13 Physical audits | ✅ `verified` flag auto-computed from expected vs. actual |
| §14 Components | ✅ |
| §17 QR code | ✅ `GET /api/assets/{id}/qr_code/` returns a PNG; `GET /api/assets/lookup/{tag}/` is the scan-to-detail endpoint |
| §18 Dashboard | ✅ `GET /api/reports/dashboard/` |
| §19 Reports (register, by department, by condition/status, warranty, maintenance spend, disposal) | ✅ one endpoint each, see below |
| §20 Security — RBAC, audit logging, session timeout | ✅ role-permission checks on sensitive viewsets; generic create/update/delete audit log via signals; 2-hour session timeout |
| §21 Numbering convention, surrogate PK ≠ asset tag | ✅ `Asset.generate_asset_tag()` auto-assigns `ICT-<PREFIX>-NNNNNN` on save if left blank |
| Frontend (React), Flutter mobile, QR label printing UI | ⏳ Not in this delivery — see "Next steps" |

## 5. Authentication

Token-based auth (`rest_framework.authtoken`).

```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"ictadmin","password":"ChangeMe!12345"}'
# => {"token": "...", "user": {...}}
```

Send `Authorization: Token <token>` on every subsequent request.
`POST /api/auth/logout/` invalidates the token. `GET /api/auth/me/`
returns the current user.

## 6. API surface

All endpoints are namespaced under `/api/`. Interactive docs (Swagger UI)
are at **`/api/docs/`**, raw OpenAPI schema at `/api/schema/`.

| Resource | Endpoint |
|---|---|
| Users | `/api/users/` |
| Roles | `/api/roles/` |
| Audit log | `/api/audit-log/` (ICT Admin / Auditor only) |
| Departments | `/api/departments/` |
| Locations | `/api/locations/` |
| Categories | `/api/categories/` |
| Suppliers | `/api/suppliers/` |
| Assets | `/api/assets/` — supports `?search=`, `?status=`, `?condition=`, `?category=`, `?department=`, `?location=`, `?current_user=`, `?warranty_expiring_within_days=` |
| Asset QR code | `/api/assets/{id}/qr_code/` |
| Asset lookup by tag | `/api/assets/lookup/{asset_tag}/` |
| Asset components | `/api/asset-components/` |
| Assignments | `/api/assignments/` |
| Transfers | `/api/transfers/` |
| Maintenance | `/api/maintenance/` |
| Disposals | `/api/disposals/` |
| Documents | `/api/documents/` (multipart upload) |
| Audits | `/api/audits/` |
| Dashboard | `/api/reports/dashboard/` |
| Asset register | `/api/reports/asset-register/` |
| Assets by department | `/api/reports/assets-by-department/` |
| Assets by condition/status | `/api/reports/assets-by-condition-status/` |
| Warranty report | `/api/reports/warranty/` |
| Maintenance expenditure | `/api/reports/maintenance-expenditure/` |
| Disposal report | `/api/reports/disposals/` |

All list endpoints are paginated (25/page), filterable, searchable, and
orderable per DRF `django-filter` conventions — this is what satisfies
the guide's objective of instant lookup by serial number, asset tag, or
assigned user.

## 7. Verified behaviors (smoke-tested during build)

These aren't just written — they were exercised end-to-end against a
running instance before this was handed to you:

1. Creating an asset with no `asset_tag` auto-generates one, e.g.
   `ICT-LAP-000001`, exactly matching Guide §5.6's worked example format.
2. Creating an `AssetAssignment` automatically sets the asset's
   `current_user` and flips `status` to `ASSIGNED` — no manual sync step.
3. `GET /api/assets/{id}/qr_code/` returns a real, scannable PNG.
4. Creating an `AssetDisposal` automatically flips the asset's `status`
   to `DISPOSED`, per Guide §11.
5. `/api/reports/dashboard/` correctly aggregates status/category counts
   and warranty alert windows (30/60/90 days).

## 8. Security notes (Guide §20)

- Passwords: Django's default hasher (PBKDF2) + a 10-character minimum
  via `AUTH_PASSWORD_VALIDATORS`.
- RBAC: `User.is_ict_admin` / `is_ict_officer` / `is_auditor` helper
  properties gate the sensitive viewsets (user management, audit log).
  Extend `accounts.views.IsICTAdmin`-style permission classes per
  resource as you flesh out the frontend's permission matrix.
- Audit log: every create/update/delete on `assets`, `lifecycle`, and
  `org` models is written to `AuditLogEntry` automatically via signals
  in `accounts/signals.py` — no per-view boilerplate needed.
- 2FA: `User.two_factor_enabled` flag is modeled; wiring an actual TOTP
  flow (e.g. `django-otp`) is flagged as a next step below, since it's
  a genuine architectural choice best made with your auth provider in
  mind (self-hosted TOTP vs. SSO).
- CSRF/SQL injection: covered by Django defaults + exclusive use of the ORM
  (no raw SQL anywhere in this codebase).

## 9. Deployment (Guide §22 Phase 7)

```
Ubuntu/AlmaLinux → Nginx/Apache (reverse proxy) → Gunicorn → Django → PostgreSQL
```

```bash
pip install -r requirements.txt
python manage.py collectstatic --noinput
python manage.py migrate
gunicorn -c gunicorn.conf.py config.wsgi:application
```

Put Nginx/Apache in front of Gunicorn's `127.0.0.1:8000`, terminate TLS
there, and serve `/static/` and `/media/` directly from the web server
for performance.

## 10. Next steps (not yet built)

Per the guide's own phase order, these come after the backend is stable:

- **Phase 4 — Frontend**: React + TypeScript SPA consuming this API
  (Login, Dashboard, Asset Register, Assign/Transfer flows, Reports).
- **Phase 5 — QR workflow polish**: printable label sheet generation
  (the QR PNG endpoint already exists; this is templating/print-CSS work).
- **Phase 6 — Testing**: this delivery was smoke-tested manually; add a
  `pytest-django` suite (`tests/` per app) covering the permission
  matrix, duplicate serial-number rejection, and the assignment/transfer
  sync signals.
- **2FA**: wire `django-otp` or an SSO provider against the existing
  `two_factor_enabled` flag.
- **Flutter mobile app** (optional, Guide §4.1) for QR scanning in the field.
