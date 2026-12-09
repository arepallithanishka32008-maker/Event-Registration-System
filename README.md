# Event Registration Management System

A simple full-stack lab project using React, Node.js, Express, MySQL, Postman and GitHub.

## 1. Requirements
- Node.js and npm
- MySQL Server and MySQL Workbench
- Postman
- VS Code

## 2. Database setup
1. Open MySQL Workbench and connect to your local MySQL server.
2. Open `database.sql`.
3. Execute the whole script (lightning button).
4. This creates the `event_management` database and `registrations` table.

## 3. Backend setup
Open a terminal in the `backend` folder:

```bash
npm install
```

Create a `.env` file by copying `.env.example`, then update `DB_PASSWORD` with your MySQL password.

```bash
copy .env.example .env
```

Start the backend:

```bash
npm run dev
```

Backend URL: http://localhost:5000

Test health endpoint: http://localhost:5000/api/health

## 4. Frontend setup
Open another terminal in the `frontend` folder:

```bash
npm install
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173).

## 5. Postman API tests
Base URL: `http://localhost:5000`

### Create registration
POST `/api/registrations`
Body -> raw -> JSON:
```json
{
  "student_id": "101",
  "student_name": "Rahul",
  "email": "rahul@gmail.com",
  "event_name": "Hackathon",
  "event_category": "Technical"
}
```

### Get all
GET `/api/registrations`

### Get one
GET `/api/registrations/1`

### Filter by event
GET `/api/registrations?event=Hackathon`

### Update
PUT `/api/registrations/1`
```json
{
  "student_id": "101",
  "student_name": "Rahul Kumar",
  "email": "rahul@gmail.com",
  "event_name": "Hackathon",
  "event_category": "Technical"
}
```

### Delete
DELETE `/api/registrations/1`

### Event counts
GET `/api/events/counts`

Duplicate rule: the same `student_id` cannot register for the same `event_name` twice. The same student may register for a different event.

## 6. Test cases
1. Valid registration -> 201 Created.
2. Missing field -> 400 Bad Request.
3. Invalid email -> 400 Bad Request.
4. Same student ID + same event -> 409 Conflict.
5. Same student ID + different event -> allowed.
6. Get all registrations -> 200 OK.
7. Get existing ID -> 200 OK.
8. Get unknown ID -> 404 Not Found.
9. Update existing registration -> 200 OK.
10. Update to duplicate student/event -> 409 Conflict.
11. Delete existing registration -> 200 OK.
12. Delete unknown ID -> 404 Not Found.
13. Filter event -> only matching event records.
14. Event counts -> count grouped by event name.

## 7. GitHub upload
From the main project folder:

```bash
git init
git add .
git commit -m "Initial Event Registration Management System"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/Event-Registration-System.git
git push -u origin main
```

Replace the remote URL with your own GitHub repository URL.

## Notes
- Do not upload your real `.env` file or database password to GitHub.
- The frontend expects the backend at `http://localhost:5000`.
- If MySQL connection fails, check that MySQL Server is running and the username/password in `.env` are correct.
