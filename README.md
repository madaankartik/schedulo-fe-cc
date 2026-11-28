# Schedulo Frontend

React app for Schedulo: a school coordinator sets up classes, teachers and
subjects, generates a clash-free weekly timetable, edits it safely, and
arranges cover when a teacher is absent.

## What it does

- **Guided setup** for classes, sections, periods, subjects, teachers and
  teaching assignments.
- **Rooms page**: classrooms, labs and the ground, a home room and student
  count per section, and which subjects need a special room.
- **Timetable generation and review**, with class, teacher and room views rendered
  from the same master timetable.
- **Safe edits**: a move or swap that would cause a clash is rejected.
- **Absence cover**: pick a date and an absent teacher, review ranked
  substitutes, and save the plan for that day.
- **Online mode**: publish the timetable with meeting links.
- **Teacher and student views** of the day's classes.

## Tech stack

React, Vite, lucide-react. Talks to the Schedulo backend API over HTTP.

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

The app runs at `http://localhost:5173` and expects the backend at the URL in
`VITE_API_URL`.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | URL of the backend API. |
| `VITE_SALES_URL` | Optional contact link shown on the home page. |

## Routes

- `/` home page
- `/login`, `/signup` coordinator sign-in
- `/app` scheduling workspace
- `/teacher` teacher view
- `/student` student calendar
