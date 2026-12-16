# Notes App (`cohort-10-mern-18513-zain`)

Cohort 10 — Full-stack Notes Application for Zain Ul Abidin.

## Tech Stack
- **Backend**: Node.js, Express 5, MySQL (`mysql2`), Pino Logger, JWT (HTTP-only cookies), `bcryptjs`, `sanitize-html`
- **Frontend**: React.js (Vite), React Router, Axios, Tiptap Rich Text Editor, DOMPurify, PropTypes
- **Testing**: Mocha, Chai, Sinon, c8 (backend) · Jest, React Testing Library (frontend)
- **Code Quality**: SonarQube, CodeRabbit

## Project Structure
```text
├── server/                 # Node.js + Express + MySQL API
│   ├── src/
│   │   ├── config/         # env, logger (Pino), MySQL pool
│   │   ├── db/             # schema.sql & migrate.js
│   │   ├── errors/         # AppError
│   │   ├── middleware/     # auth, notFound, errorHandler
│   │   ├── repositories/   # SQL data access layer
│   │   ├── services/       # Business logic & validation
│   │   ├── controllers/    # HTTP request/response handlers
│   │   └── routes/         # /api/auth & /api/notes
│   └── test/               # Mocha + Chai unit tests
├── client/                 # React + Vite frontend
│   └── src/
│       ├── api/            # Axios client & API helpers
│       ├── context/        # AuthContext
│       ├── components/     # Layout, Navbar, ProtectedRoute, NoteCard, RichTextEditor
│       ├── pages/          # Home, Login, Signup, Dashboard, NoteEditor, Profile
│       └── __tests__/      # Jest + React Testing Library tests
└── sonar-project.properties
```

## Local Setup

### 1. Backend
```bash
cd server
npm install
cp .env.example .env
# Update server/.env with your MySQL credentials and JWT_SECRET
npm run db:migrate
npm run dev
```

### 2. Frontend
```bash
cd client
npm install
cp .env.example .env
npm run dev
```

## Running Unit Tests & Coverage

### Backend (Mocha + Chai + c8)
```bash
cd server
npm test
npm run test:coverage
```

### Frontend (Jest + React Testing Library)
```bash
cd client
npm test
npm run test:coverage
```

## Running SonarQube Analysis
1. Generate both coverage reports first (`server/coverage/lcov.info` and `client/coverage/lcov.info`).
2. Run `sonar-scanner` from the repository root:
```bash
sonar-scanner \
  -Dsonar.host.url=http://localhost:9000 \
  -Dsonar.token=YOUR_SONAR_TOKEN
```
