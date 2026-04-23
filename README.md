# ReignedSupreme — Habit & Goal Tracking System

A full-stack productivity application that helps users build life-changing habits through a structured hierarchy: **Choices → Goals → Monthly Goals → Weekly Goals → Daily Habits**. Inspired by habit science authors like James Clear, Stephen Covey, and BJ Fogg.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Architecture & Data Hierarchy](#architecture--data-hierarchy)
- [Features](#features)
- [Project Structure](#project-structure)
- [API Reference](#api-reference)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)

---

## Project Overview

ReignedSupreme is a goal-management and habit-tracking platform built around the idea that lasting change requires a clear hierarchy of intention. Users define **what they want to become** (a Choice), break it into **goals**, then plan those goals across **monthly** and **weekly milestones**, and finally execute through **daily habits**.

The app includes a **3-Month Plan** feature that initialises an entire goal's monthly and weekly structure in one step, and a **Productivity** tracker to measure daily habit completion rates.

---

## Tech Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 18 | UI framework |
| TypeScript | 5 | Type safety |
| Vite | 5 | Build tool & dev server |
| MUI (Material UI) | 5 | Component library |
| Redux Toolkit | 2 | Global state management |
| React Router DOM | 6 | Client-side routing |
| Axios | 1.6 | HTTP client |
| Moment.js | 2.30 | Date formatting |
| React Query (TanStack) | 5 | Server state & caching |
| Chart.js / react-chartjs-2 | 4 / 5 | Productivity charts |

### Backend
| Technology | Purpose |
|---|---|
| Node.js + Express | REST API server |
| MongoDB + Mongoose | Database & ODM |
| JWT (jsonwebtoken) | Authentication |
| bcrypt | Password hashing |
| Joi | Request validation |
| moment-timezone | Date/timezone handling |
| morgan | HTTP request logging |
| cors | Cross-origin support |
| dotenv | Environment config |

---

## Architecture & Data Hierarchy

```
User
 └── Choice           (What do you want to become?)
      └── Goal        (What specific outcome do you want?)
           └── MonthlyGoal   (What will you achieve this month?)
                └── WeeklyGoal    (What will you achieve this week?)
                     └── Habit   (What will you do daily?)
```

Each level feeds into the next. The **3-Month Plan** API can scaffold an entire Goal → 3 MonthlyGoals → 12 WeeklyGoals tree in a single request.

### Data Models

| Model | Key Fields |
|---|---|
| **User** | name, email, password (hashed), timezone |
| **Choice** | userId, become (identity statement), description |
| **Goal** | userId, choiceId, goal, description, startDate, targetDate, status |
| **MonthlyGoal** | userId, goalId, title, description, startDate, targetDate, status |
| **WeeklyGoal** | userId, monthlyGoalId, title, description, startDate, targetDate, status |
| **Habit** | userId, weeklyGoalId, title, description, plannedPeriodInMinutes, startTime, endTime, location, isDone, productivity |
| **Observation** | userId, notes, date |
| **GoalUpdate** | userId, goalId, update notes, date |

---

## Features

### Authentication
- User signup and login with JWT-based authentication
- All routes protected by auth middleware

### Choices
- Create, read, update, delete personal identity choices
- Choices act as the top-level container for all goals

### Goals
- Full CRUD on goals linked to a choice
- Status tracking: `ToDo` → `InProgress` → `Done`
- Goal update log to track progress notes over time

### Monthly Goals
- Full CRUD on monthly goals linked to a goal
- Bulk creation support
- Auto-calculated 30-day target date

### Weekly Goals
- Full CRUD on weekly goals linked to a monthly goal
- Bulk creation support
- Productivity stats endpoint by date range

### Habits (Daily Tasks)
- Full CRUD on habits linked to a weekly goal
- Mark habits as done (`isDone`)
- Track productivity score per habit
- Recurring habits: create a habit across multiple weeks at once
- Time-range query to fetch habits within a date window
- **Today's Habits** view — shows habits scheduled for the current day

### 3-Month Plan (New)
- **Initialize Plan** (`POST /plan/init`): Given a goal and a start date, creates 3 monthly goals plus (optionally) 4 weekly slot placeholders per month — scaffolding 90 days of structure in one click
- **View Plan** (`GET /plan/:goalId`): Returns the full hierarchy (goal → months → weeks) with live habit progress percentages at every level

### Observations
- Personal journal/reflection entries with full CRUD

### Productivity Dashboard
- Visual chart of weekly habit completion rates
- Multiple layout versions available (v1, v2)

### Reference Library
- Curated list of habit science authors with book references (James Clear, Stephen Covey, BJ Fogg, Darren Hardy, Gretchen Rubin, Charles Duhigg, Jim Rohn, A.P.J. Abdul Kalam)

---

## Project Structure

```
d:/ReginedSupreme/
├── ReignedSupremeFrontend/          # React + TypeScript + Vite
│   └── src/
│       ├── App.tsx                  # Root router
│       ├── main.tsx                 # Entry point (Redux + QueryClient)
│       ├── store/
│       │   ├── index.ts             # Redux store config
│       │   ├── authSlice.ts         # Auth token state
│       │   ├── choiceSlice.ts       # Choices state
│       │   ├── goalsSlice.ts        # Goals state
│       │   ├── monthlyGoalsSlice.ts # Monthly goals state
│       │   ├── weeklyGoalsSlice.ts  # Weekly goals state
│       │   └── activePageSlice.ts   # Active nav page state
│       └── components/
│           ├── user/                # Login, Signup, Header, Home, Quote
│           ├── choices/             # ListChoices, AddChoice, UpdateChoice
│           ├── goals/               # ListGoals, AddGoal, UpdateGoal
│           │                        # InitPlanModal, ViewPlanModal  ← NEW
│           ├── monthlyGoals/        # ListMonthlyGoals, AddMonthlyGoal, UpdateMonthlyGoal
│           ├── weeklyGoals/         # ListWeeklyGoals, AddWeeklyGoal, UpdateWeeklyGoal
│           ├── habits/              # ListHabits, TodayHabits, Productivity, AddHabit, UpdateHabit
│           ├── observations/        # ListObservation, AddObservation, UpdateObservation
│           ├── alerts/              # Success, Failure, DeleteConfirmation, Note
│           └── UI/                  # GenericTable, GenericTableNav, Input, Button, Form, Container
│
└── ReignedSupremeBackend/           # Node.js + Express + MongoDB
    ├── server.js                    # App entry — mounts all routes
    ├── db.js                        # MongoDB connection
    ├── models/                      # Mongoose schemas
    │   ├── User.js
    │   ├── choices.js
    │   ├── Goals.js
    │   ├── monthlyGoals.js
    │   ├── weeklyGoals.js
    │   ├── habits.js
    │   ├── goalsUpdates.js
    │   └── Observation.js
    ├── controllers/                 # Business logic
    │   ├── userController.js
    │   ├── choicesController.js
    │   ├── goalsController.js
    │   ├── goalsUpdateController.js
    │   ├── monthlyGoalsController.js
    │   ├── weeklyGoalsController.js
    │   ├── habitsController.js
    │   ├── habitsRecurrning.js
    │   ├── observationController.js
    │   ├── planController.js        ← NEW
    │   └── habitSeeder.js
    ├── routes/                      # Express routers
    │   ├── user.js
    │   ├── choicesRoutes.js
    │   ├── goalsRoutes.js
    │   ├── goalsUpdateRoutes.js
    │   ├── monthlyGoalsRoutes.js
    │   ├── weeklyGoalsRoutes.js
    │   ├── habitRoutes.js
    │   ├── observationRoutes.js
    │   └── planRoutes.js            ← NEW
    ├── validations/                 # Joi request validators
    └── middleware/
        └── authMiddleware.js        # JWT verification
```

---

## API Reference

Base URL: `http://localhost:3000`

All routes (except `/signup` and `/login`) require the header:
```
Authorization: <jwt_token>
```

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/signup` | Register a new user |
| POST | `/login` | Login and receive JWT |

### Choices
| Method | Endpoint | Description |
|---|---|---|
| GET | `/choices` | Get all choices for the logged-in user |
| POST | `/choices` | Create a new choice |
| PUT | `/choices/:id` | Update a choice |
| DELETE | `/choices/:id` | Delete a choice |

### Goals
| Method | Endpoint | Description |
|---|---|---|
| GET | `/goals?choiceId=` | Get goals filtered by choice |
| POST | `/goals` | Create a goal |
| PUT | `/goals/:id` | Update a goal |
| DELETE | `/goals/:id` | Delete a goal |

### Monthly Goals
| Method | Endpoint | Description |
|---|---|---|
| GET | `/monthlyGoals?goalId=` | Get monthly goals for a goal |
| POST | `/monthlyGoals` | Create a monthly goal |
| POST | `/monthlyGoals/bulk` | Bulk create monthly goals |
| PUT | `/monthlyGoals/:id` | Update a monthly goal |
| DELETE | `/monthlyGoals/:id` | Delete a monthly goal |

### Weekly Goals
| Method | Endpoint | Description |
|---|---|---|
| GET | `/weeklyGoals?monthlyGoalId=` | Get weekly goals for a monthly goal |
| GET | `/weeklyGoals/productivity` | Get productivity stats by date |
| POST | `/weeklyGoals` | Create a weekly goal |
| POST | `/weeklyGoals/bulk` | Bulk create weekly goals |
| PUT | `/weeklyGoals/:id` | Update a weekly goal |
| DELETE | `/weeklyGoals/:id` | Delete a weekly goal |

### Habits
| Method | Endpoint | Description |
|---|---|---|
| GET | `/habits?weeklyGoalId=` | Get habits for a weekly goal |
| GET | `/habits/time-range` | Get habits within a date range |
| POST | `/habits` | Create a habit |
| POST | `/habitsRecurring` | Create recurring habits across multiple weeks |
| PUT | `/habits/:id` | Update a habit (including marking isDone) |
| DELETE | `/habits/:id` | Delete a habit |

### 3-Month Plan
| Method | Endpoint | Description |
|---|---|---|
| POST | `/plan/init` | Initialize a 3-month plan under a goal |
| GET | `/plan/:goalId` | Get full plan hierarchy with progress stats |

**POST `/plan/init` body:**
```json
{
  "goalId": "string",
  "startDate": "YYYY-MM-DD",
  "monthlyGoals": [
    { "title": "string", "description": "string" },
    { "title": "string", "description": "string" },
    { "title": "string", "description": "string" }
  ],
  "generateWeeks": true
}
```

### Observations
| Method | Endpoint | Description |
|---|---|---|
| GET | `/observation` | Get all observations for user |
| POST | `/observation` | Create an observation |
| PUT | `/observation/:id` | Update an observation |
| DELETE | `/observation/:id` | Delete an observation |

---

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas connection string)

### 1. Clone the repository
```bash
git clone <repo-url>
cd ReginedSupreme
```

### 2. Setup Backend
```bash
cd ReignedSupremeBackend
npm install
```

Create a `.env` file in `ReignedSupremeBackend/`:
```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/reigned-supreme
JWT_SECRET=your_jwt_secret_here
CORS_ORIGIN=http://localhost:5173
```

Start the backend:
```bash
npm start
```
Backend runs at `http://localhost:3000`

### 3. Setup Frontend
```bash
cd ReignedSupremeFrontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`

---

## Environment Variables

### Backend (`ReignedSupremeBackend/.env`)
| Variable | Description | Default |
|---|---|---|
| `PORT` | Server port | `3000` |
| `MONGO_URI` | MongoDB connection string | — |
| `JWT_SECRET` | Secret for signing JWT tokens | — |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:3000` |

---

## Frontend Routes

| Path | Component | Description |
|---|---|---|
| `/` | ReferenceBooks | Landing / home page |
| `/choices` | ListChoices | Manage identity choices |
| `/goals/:id` | ListGoals | Goals under a choice |
| `/monthlyGoals/:id` | ListMonthlyGoals | Monthly goals under a goal |
| `/weeklyGoals/:id` | ListWeeklyGoals | Weekly goals under a monthly goal |
| `/habits/:id` | ListHabits | Habits under a weekly goal |
| `/observations` | ListObservation | Personal journal entries |

---

## Key Workflows

### Starting from scratch
1. **Sign up** → create an account
2. **Choices** → define who you want to become (e.g., *"A disciplined software engineer"*)
3. **Goals** → add a specific goal under that choice (e.g., *"Master system design"*)
4. **Plan 3 Months** → click the purple button on the Goals page to scaffold 3 monthly milestones and 12 weekly slots automatically
5. **Habits** → add daily tasks to each weekly goal
6. **Today's Habits** → execute and mark habits done each day
7. **Productivity** → review your weekly completion rate on the chart

### Manual planning
Instead of the 3-Month Plan wizard, you can manually add monthly goals, then weekly goals, and attach habits at any granularity.
