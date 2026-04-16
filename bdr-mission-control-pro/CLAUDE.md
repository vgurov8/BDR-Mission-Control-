# BDR Mission Control Pro — Project Memory

> Last Updated: 2026-04-16
> Branch: `claude/init-bdr-mission-control-ODYZM`
> Repo: `vgurov8/bdr-mission-control-`

---

## Architecture Overview

```
bdr-mission-control-pro/
├── server/               # Node/Express API (port 3001)
│   ├── index.js          # Entry point, route wiring
│   ├── db.js             # SQLite + WAL setup, schema init
│   ├── seed.js           # Initial data load (run once)
│   └── routes/
│       ├── aes.js        # GET/PATCH /api/aes
│       ├── accounts.js   # CRUD /api/accounts
│       ├── stakeholders.js # CRUD /api/stakeholders
│       └── external.js   # POST /api/external-update (API key auth)
├── client/               # React 18 + Vite + Tailwind (port 5173)
│   └── src/
│       ├── App.jsx        # Router shell (3 routes)
│       ├── components/
│       │   ├── GlobalPulse.jsx       # 6-card AE command center
│       │   ├── AEDrillDown.jsx       # 120-account paginated table
│       │   ├── AccountView.jsx       # Account detail + stakeholder hierarchy
│       │   ├── StakeholderHierarchy.jsx  # C-Suite → IC visual tree
│       │   ├── CircularProgress.jsx  # SVG progress ring
│       │   ├── InlineEdit.jsx        # Click-to-edit fields
│       │   └── StatusBadge.jsx       # Clickable dropdown badges
│       └── hooks/
│           └── useApi.js  # fetch wrapper + apiPatch/Post/Delete helpers
├── mission.db            # SQLite database (committed to repo)
└── CLAUDE.md             # This file
```

---

## Database Schema

### `aes` — Account Executives
| Column         | Type    | Notes                          |
|----------------|---------|--------------------------------|
| id             | INTEGER | PK autoincrement               |
| name           | TEXT    | Unique. e.g. "Ross Lynch"      |
| avatar_initials| TEXT    | e.g. "RL"                      |
| color_accent   | TEXT    | Hex color for UI theming       |
| created_at     | TEXT    | ISO datetime                   |

**AEs loaded:** Becca Rees, Dominic Mcdonald, Freddie Underwood, Ross Lynch, Roshani Thomas, Anna Dutton

### `accounts` — Pipeline Accounts
| Column          | Type    | Notes                                             |
|-----------------|---------|---------------------------------------------------|
| id              | INTEGER | PK autoincrement                                  |
| ae_id           | INTEGER | FK → aes.id (CASCADE DELETE)                      |
| name            | TEXT    | Account/company name                              |
| macro_goal      | TEXT    | Strategic objective for the account               |
| priority        | TEXT    | ENUM: HIGH \| MEDIUM \| LOW                       |
| status          | TEXT    | ENUM: ACTIVE \| NURTURE \| STALLED \| CLOSED_WON \| CLOSED_LOST |
| next_step       | TEXT    | Current action item                               |
| next_step_date  | TEXT    | ISO date. Red glow if past today                  |
| notes           | TEXT    | Free-form intelligence notes                      |
| created_at      | TEXT    | ISO datetime                                      |
| updated_at      | TEXT    | Auto-updated on PATCH                             |

**Indexes:** ae_id, status, next_step_date

### `stakeholders` — Stakeholder Map
| Column          | Type    | Notes                                              |
|-----------------|---------|----------------------------------------------------|
| id              | INTEGER | PK autoincrement                                   |
| account_id      | INTEGER | FK → accounts.id (CASCADE DELETE)                  |
| name            | TEXT    | Contact name                                       |
| title           | TEXT    | Job title                                          |
| hierarchy_level | INTEGER | 1=C-Suite, 2=VP, 3=Director/Manager, 4=IC          |
| status          | TEXT    | ENUM: CHAMPION \| NEUTRAL \| BLOCKER \| UNKNOWN    |
| email           | TEXT    | Optional                                           |
| linkedin_url    | TEXT    | Optional                                           |
| notes           | TEXT    | Intelligence/relationship notes                    |
| created_at      | TEXT    | ISO datetime                                       |
| updated_at      | TEXT    | Auto-updated on PATCH                              |

**Indexes:** account_id, hierarchy_level

---

## SQLite Safety Configuration

```js
// db.js — applied on every connection
db.pragma('journal_mode = WAL');   // Write-Ahead Logging — crash safe
db.pragma('synchronous = NORMAL'); // Balanced durability/performance
db.pragma('foreign_keys = ON');    // Enforce referential integrity
db.pragma('cache_size = -16000');  // 16MB page cache
```

All multi-step writes use `db.transaction()` — never raw sequential writes.

---

## API Endpoints

| Method | Path                    | Auth     | Description                          |
|--------|-------------------------|----------|--------------------------------------|
| GET    | /api/aes                | None     | All AEs with aggregated stats        |
| GET    | /api/aes/:id            | None     | Single AE                            |
| PATCH  | /api/aes/:id            | None     | Update AE fields                     |
| GET    | /api/accounts           | None     | Accounts (filterable by ae_id/status/search, paginated) |
| GET    | /api/accounts/:id       | None     | Single account with stakeholders     |
| POST   | /api/accounts           | None     | Create account                       |
| PATCH  | /api/accounts/:id       | None     | Update account fields                |
| DELETE | /api/accounts/:id       | None     | Delete account                       |
| GET    | /api/stakeholders       | None     | Stakeholders by account_id           |
| POST   | /api/stakeholders       | None     | Add stakeholder                      |
| PATCH  | /api/stakeholders/:id   | None     | Update stakeholder                   |
| DELETE | /api/stakeholders/:id   | None     | Delete stakeholder                   |
| POST   | /api/external-update    | API KEY  | Clawbot/agent integration endpoint   |
| GET    | /api/health             | None     | Health check                         |

### External Update API (Clawbot Integration)

**Header:** `x-api-key: <API_KEY from .env>`

**Actions:**
```json
{ "action": "update_account",    "payload": { "id": 1, "status": "CLOSED_WON" } }
{ "action": "update_stakeholder","payload": { "id": 5, "status": "BLOCKER" } }
{ "action": "add_account",       "payload": { "ae_id": 4, "name": "New Corp", "priority": "HIGH" } }
{ "action": "add_stakeholder",   "payload": { "account_id": 1, "name": "Jane Doe", "title": "CTO", "hierarchy_level": 1 } }
```

---

## Code Style

- **React:** Functional components only. State via `useState`/`useApi`. No Redux.
- **API calls:** Always through `useApi`, `apiPatch`, `apiPost`, `apiDelete` in `hooks/useApi.js`
- **Optimistic updates:** Local state overrides API data; `refetch()` to hard reset
- **Tailwind:** Use `glass-card`, `inline-edit-field`, `status-badge`, `overdue-glow` utility classes from `index.css`
- **Colors:** Cyber-noir palette defined in `tailwind.config.js` — always use `neon-*` and `noir-*` tokens
- **Server:** Express routes in `server/routes/`. Validate inputs at route level. Use `db.transaction()` for writes.
- **Error handling:** `try/catch` in async functions. Log errors to console. Return meaningful HTTP status codes.

---

## Running the Project

```bash
# Install all deps (first time)
cd bdr-mission-control-pro && npm run install:all

# Development (runs both server + client concurrently)
npm run dev

# Seed database (first time only — idempotent)
npm run seed

# Build production client
cd client && npm run build

# Production (serves React from Express)
NODE_ENV=production cd server && node index.js
```

### Environment Variables

Copy `server/.env.example` to `server/.env` and set:
```
PORT=3001
API_KEY=your-secure-random-key-here
NODE_ENV=development
```

---

## Backup Commands

### Manual backup (run from repo root):
```bash
git add -A
git commit -m "backup: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
git push -u origin claude/init-bdr-mission-control-ODYZM
```

### Via npm script:
```bash
cd bdr-mission-control-pro && npm run backup
```

**CRITICAL:** The `mission.db` file is committed to the repo.
This is intentional — it ensures data survives sandbox resets.
The `.gitignore` must NOT exclude `*.db` for this project.

---

## Initial Data

### Ross Lynch — "Ross Plan" Accounts (10 named + 110 filler = 120 total)
Key named accounts: Aspen Pumps, Ardent Energy, Sterling Logistics, Meridian Healthcare, Corvus Systems, BlueWave Marine, Titan Composites, Halcyon Biotech, Westfield Capital, Noctua Robotics

### Dominic Mcdonald — Xaar PLC Stakeholder Hierarchy (12 contacts)
- **Level 1 (C-Suite):** David Sherwood (CEO), Karen Fitzroy (CFO, BLOCKER), Marcus Trent (CTO, CHAMPION)
- **Level 2 (VP):** Sophie Wren (VP Eng, CHAMPION), Amir Khalil (VP Ops), Rachel Ng (Head Digital, CHAMPION)
- **Level 3 (Director):** Tom Barker (Architect, CHAMPION), Priya Sharma (Data Eng), James Okafor (IT Security), Lucy Carmichael (Procurement)
- **Level 4 (IC):** Ben Walsh (Engineer, CHAMPION), Faye Morton (BA)

---

## UI Feature Reference

| Feature | Component | Notes |
|---------|-----------|-------|
| Global Pulse Grid | `GlobalPulse.jsx` | 6 AE cards with SVG ring progress |
| Circular Progress | `CircularProgress.jsx` | SVG-based, animated, neon glow |
| AE Drill-Down | `AEDrillDown.jsx` | Paginated table, 25/page, filterable |
| Account Detail | `AccountView.jsx` | Full account view with stakeholder tree |
| Stakeholder Hierarchy | `StakeholderHierarchy.jsx` | C-Suite → IC, add new contacts |
| Inline Editing | `InlineEdit.jsx` | Click any text field to edit in-place |
| Status Toggle | `StatusBadge.jsx` | Click badge → dropdown → instant save |
| Red Glow Alert | `overdue-glow` CSS class | Applied when `next_step_date` < today |

---

## Session Recovery Checklist

If context is lost between sessions, this file has everything needed:
1. `git pull origin claude/init-bdr-mission-control-ODYZM` — get latest code + DB
2. `cd bdr-mission-control-pro/server && npm install` — ensure deps
3. `npm run dev` from `bdr-mission-control-pro/` — start app
4. DB is pre-seeded — no need to re-run seed unless DB is lost
5. Check `server/.env` — needs `API_KEY` set for external endpoint
