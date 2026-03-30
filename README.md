# LeetCode Tracker

A collaborative tracker for the NeetCode 150 journey with daily retention, accountability, and penalty tracking.

## Features

- **Daily Planning**: Automatic day rollover with 1 review question + 2 new explanation tasks
- **Retention System**: Random review from solved pool to maintain knowledge
- **Accountability**: Track missed explanations with automatic sandwich penalty generation
- **Shared Access**: Simple passcode-based authentication for team collaboration
- **Beautiful UI**: LeetCode-styled dark theme with modern UX

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **UI Components**: shadcn/ui + Radix UI
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Validation**: Zod

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Database

Create a PostgreSQL database and update your `.env` file:

```bash
cp .env.example .env
```

Edit `.env` with your database credentials:

```
DATABASE_URL="postgresql://user:password@localhost:5432/leetcode_tracker?schema=public"
SHARED_PASSCODE="your-secure-passcode-here"
APP_TIMEZONE="Asia/Karachi"
```

### 3. Run Prisma Migrations

```bash
npx prisma migrate dev --name init
```

### 4. Seed the Database

```bash
npx prisma db seed
```

This will create:
- 3 default members (A, B, C)
- 150 NeetCode questions
- 5 initially solved questions

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. First Login

Use the passcode you set in `.env` to access the application.

### 7. Start Your First Day

Click the "Start New Day" button to create your first daily plan.

## Usage

### Main Dashboard
- View today's review question (everyone must complete)
- See explanation tasks with assignees
- Mark tasks as DONE or MISSED
- View penalty board

### Unsolved Pool
- Browse all unsolved and pending questions
- Track progress through the 150 questions

### Solved Pool
- View all completed questions
- See last review dates

### People Tab
- Manage team members
- View active/inactive status

## Daily Workflow

1. **Start of Day**: Click "Start New Day" (or set up cron for automatic)
   - Yesterday's explained questions move to SOLVED pool
   - 1 random question selected from SOLVED pool for review
   - 2 new questions selected from UNSOLVED pool for explanation
   - Review completions created for all active members

2. **During Day**: 
   - Everyone completes the review question (individual checkboxes)
   - Assigned members explain their questions
   - Mark tasks as DONE when complete

3. **Missed Explanations**:
   - Mark task as MISSED if not completed
   - System automatically creates penalty (sandwich debt)
   - Random active member selected as recipient

## Database Schema

- `people`: Team members with active/inactive status
- `questions`: All 150 questions with pool status tracking
- `day_plans`: Daily plan records (one per date)
- `day_tasks`: Individual tasks (review + explanations)
- `review_completions`: Per-person review tracking
- `penalties`: Sandwich debt tracking

## API Endpoints

- `POST /api/auth/verify`: Authenticate with passcode
- `POST /api/day/start`: Start new day (manual or cron)
- `GET /api/day/today`: Get today's plan
- `PATCH /api/tasks/:id`: Update task status
- `PATCH /api/review-completions`: Toggle review completion
- `GET /api/questions`: List all questions
- `PATCH /api/questions/:id`: Update question
- `GET /api/people`: List all people
- `PATCH /api/people/:id`: Update person
- `PATCH /api/penalties/:id`: Settle penalty
- `POST /api/bootstrap/seed`: One-time database seed

## Development

```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed database
npx prisma db seed

# Start dev server
npm run dev

# View database in Prisma Studio
npx prisma studio
```

## Production Deployment

For Vercel deployment, see the separate Vercel configuration guide (to be added later).
