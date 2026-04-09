# Chicken_Coop_Website

A full-stack web application for managing a backyard chicken farm. Track individual chickens, monitor egg production, manage coops, log cleaning schedules, and view activity dashboards — all in one place.

---

## Project Structure

```
psu-chicken/
├── frontend/          # React + TypeScript + Vite
└── backend/           # Node.js + Express + MySQL
```

---

## Features

### Chickens
- View all registered chickens with photos, species, gender, weight, date of birth, and notes
- Add new chickens with RFID tag, coop assignment, and optional photo upload (JPEG, PNG, or WebP)
- Edit existing chicken records
- Delete chickens
- Log egg counts per chicken

### Dashboard
- Live summary stats: total chickens, total eggs, predator incidents, and movement events
- Charts for egg production over time, predator detections over time, and coop movement activity

### Coops
- View all coops with door open/close times and cleaning schedules
- Add new coops
- Update door open and close times per coop
- Set cleaning reminder dates and recurrence periods
- Log cleaning events with weight and notes

---

## Tech Stack

### Frontend
| Tool | Version | Purpose |
|---|---|---|
| React | 19 | UI framework |
| TypeScript | 5.9 | Type safety |
| Vite | 8 | Build tool and dev server |
| React Router DOM | 7 | Client-side routing |
| Recharts | 3 | Dashboard charts |

**Screens / Routes:**

| Route | Component | Description |
|---|---|---|
| `/` | `Home` | Landing / home screen |
| `/chicken` | `Chicken` | Chicken list and management |
| `/chicken_dashboard` | `Chicken_dashboard` | Stats and charts |
| `/coop` | `Coop` | Coop management |

### Backend
| Tool | Version | Purpose |
|---|---|---|
| Node.js | — | Runtime |
| Express | 5 | HTTP server and routing |
| mysql2 | 3 | MySQL database driver |
| dotenv | 17 | Environment variable management |
| cors | 2 | Cross-origin request handling |

---

## API Endpoints

### Chickens
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/chickenSelect` | Get all chickens (images returned as base64 data URIs) |
| `POST` | `/api/addChicken` | Add a new chicken |
| `PUT` | `/api/updateChicken` | Update a chicken record by RFID |
| `DELETE` | `/api/deleteChicken` | Delete a chicken by RFID |
| `GET` | `/api/getChickenNames` | Get RFID and name for all chickens (lightweight) |
| `POST` | `/api/addChickenEgg` | Log an egg count for a chicken |
| `GET` | `/api/getCoopIDs` | Get all coop IDs (for the add chicken form) |

### Dashboard
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/dashboard` | Summary stats (chicken count, total eggs, predator incidents, movement count) |
| `GET` | `/api/eggs` | Daily egg totals grouped by date |
| `GET` | `/api/predators` | Daily predator detection counts grouped by date |
| `GET` | `/api/movement` | Daily movement event counts grouped by date |

### Coops
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/coopSelect` | Get all coops |
| `POST` | `/api/addCoop` | Add a new coop |
| `PUT` | `/api/updateDoorTimes` | Update door open/close times for a coop |
| `PUT` | `/api/updateCleaningTimes` | Update cleaning reminder date and period for a coop |
| `POST` | `/api/addCleaningLog` | Log a cleaning event for a coop |

---

## Database

**MySQL** database named `chickentest5` (configurable via `.env`).

Expected tables:

| Table | Description |
|---|---|
| `chickens` | Chicken records — `rfid`, `coopId`, `chickenName`, `gender`, `dateOfBirth`, `species`, `weightKg`, `imageData` (BLOB), `registerDate`, `notes` |
| `chickenEggs` | Egg logs — `rfid`, `recordedAt`, `eggCount` |
| `coops` | Coop records — `coopId`, `name`, `doorOpen`, `doorClose`, `reminderDate`, `reminderPeriod` |
| `coopCleaningLogs` | Cleaning logs — `coopId`, `lastCleaned`, `nextCleanDue`, `weightKg`, `notes` |
| `coopActivityLogs` | Activity events — `eventType`, `takenAt` |
| `predatorLog` | Predator detection records — `timeOfDetection` |

---

## Setup

### Prerequisites
- Node.js (v18+)
- MySQL server running locally (or accessible remotely)

### 1. Clone the repository

```bash
git clone <repo-url>
cd psu-chicken
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
DB_HOST=localhost
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=your_database_name
PORT=3000
```

Start the backend:

```bash
node server.js
```

The server will run at `http://localhost:3000`.

### 3. Frontend setup

```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend/` directory:

```env
VITE_API_URL=http://localhost:3000/api
```

Start the dev server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173` (or whichever port Vite assigns).

### 4. Build for production

```bash
cd frontend
npm run build
```

The production-ready output will be in `frontend/dist/`.

---

## Notes

- Chicken images are stored as binary BLOBs in MySQL and served from the API as base64 data URIs. JPEG, PNG, and WebP formats are auto-detected.
- The request body size limit is set to **10 MB** to accommodate image uploads.
- The `BrowserRouter` in `main.tsx` may need to be moved to `App.tsx` when integrating this frontend into a larger project (noted in the source).
- The `/api/clear` endpoint deletes all eggs, predators, and movement data — use with caution.

