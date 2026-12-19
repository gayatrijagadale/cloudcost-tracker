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
git clone https://github.com/<gayatrijagadale>/cloudcost-tracker.git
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
![Dashboard](Doc/Screenshot/Dashboard.png)
![Validation](Doc/Screenshot/validation.png)

Demo video: <add link>

## AI development experience (Code0)

I used Code0 throughout development to understand unfamiliar patterns, verify my implementation decisions, and identify missing test cases. In each case I read the relevant source file myself and cross-checked the output against the running app or test results before accepting it.

### Code0 tasks

**1. Understanding the MongoDB aggregation pipeline**
- Prompt: "Explain this MongoDB aggregation pipeline — what does each stage do and why are terminated resources excluded?"
- What Code0 produced: Explained $match (filters terminated), $group (sums monthlyCost per service, counts resources), $sort (highest cost first), and why terminated resources are excluded.
- What I verified myself: Opened resourceController.js and traced each stage; confirmed in resource.test.js that the terminated RDS resource costing 999 is absent from the 30 grand total.
- Outcome: Understood the pipeline well enough to explain every stage without notes.

**2. Why the error handler needs exactly 4 parameters**
- Prompt: "Explain how this middleware works and why it needs 4 parameters."
- What Code0 produced: Explained that Express identifies error-handling middleware solely by the 4-parameter signature (err, req, res, next), and listed how ValidationError / CastError / bad JSON / err.status / 500 each map to a response.
- What I verified myself: Read errorHandler.js and confirmed each branch; checked that it is registered after the routes in app.js.
- Outcome: Can explain the 4-parameter rule and the error-type branching from memory.

**3. Identifying missing test cases for the summary endpoint**
- Prompt: "What edge cases are missing here? Suggest 2 more test cases."
- What Code0 produced: (1) Empty summary should return { grandTotal: 0, byService: [] }. (2) Stopped resources should be included in the cost total (distinct from the terminated-exclusion case).
- What I verified myself: Checked resource.test.js to confirm neither case was already covered.
- Outcome: Two concrete test cases I can add if asked to extend the suite.

**4. Why runValidators: true is needed in update but not create**
- Prompt: "Why is runValidators: true needed in update but not in create?"
- What Code0 produced: create() runs validators automatically; findByIdAndUpdate skips them unless runValidators: true is passed explicitly.
- What I verified myself: Checked the update call in resourceController.js and confirmed both new: true and runValidators: true are present; ran the "validates on update" test to see it catch a negative cost.
- Outcome: Can explain this Mongoose behaviour clearly — it is a common gotcha.

**5. Understanding the useResources custom hook**
- Prompt: "Explain what this custom hook does and why this logic isn't directly in App.jsx."
- What Code0 produced: Described the state held (items, summary, filters, loading, error), concurrent loading with Promise.all, useCallback stabilising load so useEffect does not loop, and the separation of data concerns from rendering.
- What I verified myself: Read useResources.js and App.jsx side by side; confirmed the hook exposes reload() and that App.jsx only handles UI actions (edit, delete, form save).
- Outcome: Understood the separation of concerns and can explain the useCallback + useEffect dependency chain.

## Testing and known limitations

Tested manually: create, edit, delete, filtering, validation errors, server-down state, empty state. Automated tests cover the API (CRUD, validation, bad ids, filters, summary).

Known limitations:
- No authentication or per-user data
- No pagination (all resources load at once)
- Name search is a case-insensitive regex, not indexed
- Costs are entered manually (no cloud-provider integration)
