# CloudCost Tracker

A small MERN-stack app that helps teams keep track of their cloud resources (EC2, S3, RDS, Lambda...) and see what each service costs per month.

**Problem it solves:** cloud bills grow quietly because nobody has a single list of what is running and who owns it. CloudCost Tracker gives one place to record resources, filter them, and see total monthly spend per service.

## Features

- Add, edit and delete cloud resources (name, service, region, monthly cost, status, owner)
- Dashboard with total monthly cost and cost per service (MongoDB aggregation; terminated resources are excluded)
- Search by name and filter by service or status
- Validation on both client (instant feedback) and server (Mongoose schema rules)
- Consistent JSON error responses and friendly error / loading / empty states in the UI
- Automated API tests (Jest + Supertest)

## Tech stack

| Layer | Technology |
|---|---|
| Database | MongoDB (Atlas or local) with Mongoose |
| Backend | Node.js, Express.js |
| Frontend | React 18 (Vite), Axios |
| Testing | Jest, Supertest, mongodb-memory-server |

## Architecture

```
React (Vite)  --HTTP/JSON-->  Express REST API  --Mongoose-->  MongoDB
```

```
cloudcost-tracker/
├── server/
│   ├── src/
│   │   ├── config/db.js                 # DB connection
│   │   ├── models/Resource.js           # schema + validation rules
│   │   ├── controllers/resourceController.js
│   │   ├── routes/resourceRoutes.js
│   │   ├── middleware/errorHandler.js   # central error handling
│   │   ├── app.js                       # Express app (importable by tests)
│   │   └── server.js                    # connects DB and starts the server
│   └── tests/resource.test.js
└── client/
    └── src/
        ├── api/resources.js             # all HTTP calls
        ├── hooks/useResources.js        # data loading, filters, loading/error state
        ├── components/                  # SummaryCards, FilterBar, ResourceForm, ResourceTable
        └── App.jsx
```

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/resources?service=&status=&q=` | List resources (optional filters) |
| POST | `/api/resources` | Create a resource |
| PUT | `/api/resources/:id` | Update a resource |
| DELETE | `/api/resources/:id` | Delete a resource |
| GET | `/api/resources/summary` | Total cost and per-service totals |

Errors return JSON: `{ "message": "Validation failed", "errors": ["Monthly cost cannot be negative"] }` with status 400 (validation / bad id), 404 (not found) or 500.

## Setup and installation

**Prerequisites:** Node.js 18+, Git, and a MongoDB database (free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster or local MongoDB).

```bash
git clone https://github.com/<your-username>/cloudcost-tracker.git
cd cloudcost-tracker

# backend
cd server
npm install
cp .env.example .env        # Windows: copy .env.example .env
# edit .env and set MONGO_URI

# frontend (new terminal)
cd client
npm install
cp .env.example .env        # Windows: copy .env.example .env
```

## Running the application

```bash
# terminal 1 - API on http://localhost:5000
cd server
npm run dev

# terminal 2 - UI on http://localhost:5173
cd client
npm run dev
```

Open http://localhost:5173.

## Running tests

```bash
cd server
npm test
```

Tests use an in-memory MongoDB, so they do not touch your real database. (The first run downloads a MongoDB binary, which can take a minute.)

## Screenshots

<!-- Add your own screenshots to docs/screenshots/ and link them here -->
![Dashboard](docs/screenshots/dashboard.png)
![Validation](docs/screenshots/validation.png)

Demo video: <add link>

## AI development experience (Code0)

<!-- WRITE THIS IN YOUR OWN WORDS from your real usage. Describe overall how you used Code0
     (understanding code, generating drafts, debugging, refactoring, tests) and how you checked its output. -->

### Code0 tasks

<!-- Replace with 3-5 real entries from your notes. Suggested format: -->

**1. <task>**
- Prompt / what I asked Code0:
- What Code0 produced:
- What I verified or changed myself:
- Outcome:

## Testing and known limitations

Tested manually: create, edit, delete, filtering, validation errors, server-down state, empty state. Automated tests cover the API (CRUD, validation, bad ids, filters, summary).

Known limitations:
- No authentication or per-user data
- No pagination (all resources load at once)
- Name search is a case-insensitive regex, not indexed
- Costs are entered manually (no cloud-provider integration)
