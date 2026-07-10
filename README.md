# Notification System — Backend

A Node.js + Express.js REST API connected to PostgreSQL (Supabase).

## Tech Stack

- Node.js
- Express.js
- PostgreSQL (Supabase)
- pg library
- dotenv

## API Endpoints

| Method | Endpoint             | Description                 |
| ------ | -------------------- | --------------------------- |
| GET    | /tasks/overdue       | All overdue pending tasks   |
| GET    | /tasks/upcoming      | Tasks due in next 24 hours  |
| GET    | /tasks/high-priority | High priority overdue tasks |
| GET    | /users/pending       | Users with 3+ pending tasks |

## How to Run

1. Clone the repo
2. Run `npm install`
3. Create `.env` file with your Supabase credentials
4. Run `node server.js`
5. API runs at `http://localhost:3001`

## Environment Variables
