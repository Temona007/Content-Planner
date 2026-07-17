# ContentFlow — AI Content Planner MVP

A lightweight HTML/CSS/JS SaaS MVP for organizing content ideas, generating AI-assisted titles, and managing a publishing calendar.

## Quick start

Open `index.html` in a browser, or serve the folder locally:

```bash
# Python
python3 -m http.server 8080

# or Node
npx serve .
```

Then visit `http://localhost:8080`.

## Demo account

Sign-in is prefilled with a demo account (credentials shown as `***`). Click **Sign in** to enter.

Data is stored in `localStorage` (no backend). Use **Profile → Reset demo data** to restore the seed dataset.

## Features

- Auth: register, login, logout, protected routes, profile & password change (no email fields)
- Dashboard with project / idea / status stats
- Projects: create, edit, delete, archive, search, filter
- Content ideas: full CRUD, duplicate, search, sort, filter by status / platform / tags
- Mock AI title generator (topic, audience, tone)
- Calendar view of scheduled posts
- Custom tags with multi-assign and filtering

## Stack

HTML · CSS · Vanilla JavaScript · localStorage demo data
