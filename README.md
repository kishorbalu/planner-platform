# Planner Platform

A personal productivity planner with task management, habit tracking, journaling, goals, calendar, and analytics.

## Stack

| Layer       | Technology                       |
|-------------|----------------------------------|
| Frontend    | Next.js 14, TypeScript, Tailwind |
| Backend     | FastAPI, SQLAlchemy, Pydantic    |
| Workers     | Celery + Redis                   |
| Database    | PostgreSQL                       |
| Auth        | JWT (python-jose + bcrypt)       |
| Deploy      | Docker + docker-compose          |

## Quick Start

```bash
cp .env.example .env          # already done
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Running Tests

```bash
cd backend
pip install -r requirements.txt
pytest ../tests -v
```

## Routes

| Path                | Description           |
|---------------------|-----------------------|
| /login              | Sign in               |
| /register           | Create account        |
| /dashboard          | Productivity overview |
| /tasks              | Task management       |
| /tasks/[id]         | Task detail + timer   |
| /calendar           | Calendar view         |
| /habits             | Habit tracking        |
| /goals              | Goal management       |
| /journal            | Write journal entry   |
| /journal/history    | Past entries          |
| /settings           | Account settings      |

## API Overview

All endpoints (except auth) require `Authorization: Bearer <token>`.

| Method | Endpoint              | Description              |
|--------|-----------------------|--------------------------|
| POST   | /auth/register        | Register                 |
| POST   | /auth/login           | Login → JWT token        |
| GET    | /tasks                | List tasks               |
| POST   | /tasks                | Create task              |
| PUT    | /tasks/{id}           | Update / complete task   |
| DELETE | /tasks/{id}           | Delete task              |
| POST   | /tasks/timer/start    | Start work timer         |
| POST   | /tasks/timer/stop     | Stop work timer          |
| GET    | /habits               | List habits              |
| POST   | /habits               | Create habit             |
| POST   | /habits/{id}/check    | Check in habit           |
| GET    | /goals                | List goals               |
| POST   | /goals                | Create goal              |
| PUT    | /goals/{id}           | Update goal              |
| GET    | /journal              | List entries             |
| POST   | /journal              | Create entry             |
| GET    | /journal/prompts      | Get prompts              |
| GET    | /calendar/events      | List events              |
| POST   | /calendar/events      | Create event             |
| GET    | /dashboard            | Dashboard data           |
