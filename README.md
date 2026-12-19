# Eventify

Eventify is a simple event-management app with a React frontend, an Express API, and MongoDB storage. It includes a login screen, an events dashboard, and an event-creation form.

![Eventify logo](frontend/public/eventify-logo.svg)

## Prerequisites

- Node.js 20.19 or newer and npm
- MongoDB running locally, or a MongoDB connection URI

## Setup

1. Configure the backend:

   ```powershell
   cd backend
   Copy-Item .env.example .env
   ```

   Edit `.env` and set `MONGODB_URI`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
2. In `backend/`, install dependencies and start the API:

   ```powershell
   npm install
   npm run dev
   ```
3. In a second terminal, start the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
4. Open the URL printed by Vite (normally `http://localhost:5173`) and sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

## Environment variables

| Variable | Location | Purpose |
| --- | --- | --- |
| `PORT` | `backend/.env` | API port (default `5000`) |
| `MONGODB_URI` | `backend/.env` | MongoDB connection string |
| `ADMIN_EMAIL` | `backend/.env` | Login email |
| `ADMIN_PASSWORD` | `backend/.env` | Login password |
| `FRONTEND_URL` | `backend/.env` | Allowed frontend origin (default `http://localhost:5173`) |
| `VITE_API_URL` | `frontend/.env` (optional) | API base URL (default `http://localhost:5000`) |

## Using the app and code

- Sign in using the backend login credentials.
- The dashboard lists saved events and provides the event count. Choose **Create event** to add an event with a name and date; location and description are optional.
- Open an event for its details, or use **Manage events** to search, edit, or delete saved events.
- Events are saved in MongoDB through the API. The frontend is in `frontend/src/`; API routes are in `backend/src/app.js`, and the event schema is in `backend/src/models/Event.js`.

## Commands

- Backend: `npm run dev` for development, `npm start` to start normally, `npm run check` for syntax checks.
- Frontend: `npm run dev` for development, `npm run build` to create a production build, `npm run preview` to preview it.

## Application screenshots

The screenshots below show the application running locally.

### Login page

![Eventify login page](screenshots/login.png)

### Dashboard

![Eventify dashboard](screenshots/dashboard.png)

### Create event form

![Eventify create event form](screenshots/create-event.png)

### Manage events

![Eventify manage events](screenshots/manage-events.png)

## AI-assisted development experience

I used **Code0** and **ChatGPT** while developing Eventify. Code0 was used mainly to help design application pages and connect parts of the application. ChatGPT was also used as a development assistant. I reviewed the generated suggestions and integrated them into the project rather than treating AI output as a substitute for testing.

### Specific Code0-assisted tasks

1. **Page design:** Helped build and refine the login page layout and styling.
2. **Dashboard and forms:** Helped design the event dashboard and create-event form interfaces.
3. **Connecting pages:** Helped connect navigation between the dashboard, event creation, and event management views.
4. **Application integration:** Assisted with connecting frontend interactions to the backend functionality.

### Independent verification and outcome

The included screenshots show the login screen, dashboard, create-event form, and manage-events screen running locally. The manage-events screenshot displays a saved event, demonstrating that the event appears in the interface. These screenshots do not, by themselves, verify every backend operation or deployment.

> **Before submitting:** Review the Code0 task list above and edit any item that does not accurately reflect your own work. Add any specific checks you personally performed (for example, creating, editing, or deleting an event) only if you actually tested them.
