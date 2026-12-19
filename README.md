# OpsDesk | IT Incident & Service Management

OpsDesk is a practical incident-management MVP for reporting, assigning, tracking, discussing, and resolving IT service incidents. It provides workflow and reporting over records stored in MongoDB; it does not perform real-time server or cloud infrastructure monitoring.

## Features

- Engineer and administrator accounts with server-enforced permissions.
- Cookie-based JWT authentication, bcrypt password hashing, Zod request validation, auth rate limiting, Helmet, and configurable CORS.
- Incident creation, filtering, search, assignment, comments, resolution notes, status updates, editing, and deletion.
- Collision-resistant incident IDs generated from an atomic MongoDB sequence.
- Dashboard totals, status/priority distributions, and recent incidents calculated from MongoDB and scoped to the signed-in engineer where applicable.
- Responsive React interface with loading, empty, and error states.

## Requirements

- Node.js 20.19 or newer (Node.js 22 LTS recommended).
- MongoDB Atlas database or another MongoDB deployment reachable by the server.
- npm.

## Local Setup

From the `opsdesk` project directory:

1. Install dependencies:

	```powershell
	npm install
	npm install --prefix server
	npm install --prefix client
	```

2. Create `server/.env` from the server-local example. Run this from the `opsdesk` project directory:

	```powershell
	Copy-Item server/.env.example server/.env
	```

3. Configure `MONGODB_URI` and a random `JWT_SECRET` of at least 32 characters in `server/.env`. Set `CLIENT_URL` to the frontend origin. The admin seed variables are only needed when creating the first administrator.

4. Create an administrator through the controlled seed process. Set `ADMIN_NAME`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` of at least 12 characters in `server/.env`, then run:

	```powershell
	Push-Location server
	npm run seed:admin
	Pop-Location
	```

	The seed script refuses to change the role of an existing account. Public registration always creates an Engineer.

5. Start the frontend and API from the project directory:

	```powershell
	npm run dev
	```

	Open `http://localhost:5173`. The Vite development server proxies `/api` requests to `http://localhost:5000`. The API health check is at `http://localhost:5000/api/health`.

For separate terminals, the requested Windows PowerShell commands are:

```powershell
Set-Location 'C:\path\to\opsdesk\server'
npm install
npm run dev
```

```powershell
Set-Location 'C:\path\to\opsdesk\client'
npm install
npm run dev
```

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | API port; defaults to `5000`. |
| `MONGODB_URI` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Random signing secret, at least 32 characters. |
| `CLIENT_URL` | Yes for deployment | Allowed frontend origin; comma-separated origins are supported. |
| `NODE_ENV` | No | Set to `production` for secure production cookies and reduced error detail. |
| `ADMIN_NAME` | For admin seed | Name for the initial administrator. |
| `ADMIN_EMAIL` | For admin seed | Email for the initial administrator. |
| `ADMIN_PASSWORD` | For admin seed | Initial password; seed requires at least 12 characters. |
| `TEST_MONGODB_URI` | Optional | Isolated test database used by MongoDB-backed workflow tests. |
| `VITE_API_URL` | No | Client API base URL; defaults to `/api`. |

Never commit `server/.env` or use development secrets in deployment.

## Roles

**Admin** can view all incidents, edit and delete incidents, assign engineers, manage status and priority, and access organization-wide dashboard data.

**Engineer** can create incidents and view incidents they created or are assigned to. Engineers can update status only on incidents assigned to them, add comments to accessible incidents, and provide resolution notes when resolving an incident.

Status transitions are validated by the API: Open can move to In Progress or Closed; In Progress can move to Open, Resolved, or Closed; Resolved can move to In Progress or Closed; Closed is terminal. Resolution notes are required when moving to Resolved.

## API

All API responses use a `success` flag and a `data` or `error` object. Authentication is available through the HTTP-only `opsdesk_token` cookie; protected endpoints also accept a bearer token.

| Method | Endpoint | Access |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Public; creates Engineer |
| `POST` | `/api/auth/login` | Public; rate limited |
| `POST` | `/api/auth/logout` | Public |
| `GET` | `/api/auth/me` | Signed in |
| `POST` | `/api/incidents` | Signed in |
| `GET` | `/api/incidents` | Signed in; engineer scope and status/priority/category/search filters |
| `GET` | `/api/incidents/:id` | Signed in; accessible incidents only |
| `PUT` | `/api/incidents/:id` | Admin |
| `PATCH` | `/api/incidents/:id/status` | Admin or assigned engineer |
| `PATCH` | `/api/incidents/:id/assign` | Admin |
| `DELETE` | `/api/incidents/:id` | Admin |
| `POST` | `/api/incidents/:id/comments` | Signed in; accessible incidents only |
| `GET` | `/api/incidents/assignees` | Admin; engineer choices for assignment |
| `GET` | `/api/dashboard/stats` | Signed in; engineer scope or organization-wide for admins |
| `GET` | `/api/dashboard/recent` | Signed in; engineer scope or organization-wide for admins |

## Architecture

- `client/`: React 18, Vite, Tailwind CSS, React Router, Axios, and Recharts. API calls are kept in `src/services/`; authentication is held in React Context.
- `server/`: Express API, Mongoose models, controllers, routes, Zod validators, authorization middleware, and Node's built-in test runner with Supertest.
- `server/models/Incident.js`: incident records and embedded timestamped comments.
- `server/utils/generateIncidentId.js`: atomic MongoDB sequence allocation for unique `OPS-0001`-style identifiers.

## Testing and Builds

Run the API test suite:

```powershell
Push-Location server
npm test
Pop-Location
```

The unit and unauthenticated-route checks run without MongoDB. To run registration persistence and the full admin/engineer incident workflow, set `TEST_MONGODB_URI` to a disposable test database before running the suite. Tests create uniquely named accounts and remove their records afterward.

Build the client:

```powershell
Push-Location client
npm run build
Pop-Location
```

## Deployment Notes
## AI Development Experience – Code0

Code0, the AI-powered VS Code extension by Frigga Cloud Labs,
was used as a development assistant during the development
of OpsDesk.

The objective was to improve development efficiency, understand
application architecture, identify potential issues, and maintain
clean and readable code.

AI suggestions were reviewed independently to understand their
purpose and ensure compatibility with the application.

### Code0-Assisted Development Activities

| Activity | Code0 Assistance | Independent Verification | Outcome |
|---|---|---|---|
| Application Architecture | Assisted in understanding the MERN project structure and separation of responsibilities. | Reviewed frontend components, backend routes, controllers and database models. | Maintainable application architecture. |
| Backend API Development | Assisted in reviewing authentication and incident management REST APIs. | Verified API routes, request parameters and response handling. | Structured API implementation. |
| MongoDB Integration | Assisted in reviewing database configuration and Mongoose schemas. | Verified database connectivity and record persistence. | Reliable database integration. |
| Debugging and Error Handling | Assisted in identifying backend connectivity issues and input validation improvements. | Reviewed terminal errors, tested fixes and restarted the application. | Improved application reliability. |
| Testing and Code Quality | Assisted in reviewing test cases and identifying potential edge cases. | Executed relevant tests and reviewed application behavior. | Improved maintainability and test coverage. |

### Key Learnings

- Understanding complete MERN stack application workflows.
- Implementing and reviewing REST APIs.
- Managing MongoDB connections and data models.
- Debugging frontend and backend communication issues.
- Evaluating AI-generated suggestions independently.
- Maintaining structured and readable source code.

Code0 was used as a development assistant rather than a
replacement for independent engineering judgment.

- Use a MongoDB database with network access limited to the deployed API and least-privilege credentials.
- Set a unique secret and `NODE_ENV=production`; production session cookies are `Secure`, `HttpOnly`, and `SameSite=Lax`.
- Set `CLIENT_URL` to the deployed frontend origin and configure the frontend API URL or route `/api` to the API service.
- Keep frontend and API on the same site for the configured `SameSite=Lax` session cookie behavior. If deployment topology requires cross-site cookies, review cookie and CSRF protections before changing `SameSite`.
- Run `npm test` and the client production build in CI. Configure `TEST_MONGODB_URI` for the database-backed workflow tests.
<img width="1900" height="886" alt="Screenshot 2026-12-19 011714" src="https://github.com/user-attachments/assets/cf8637be-2db8-4f56-9273-0e21f029e1e2" /><img width="1670" height="798" alt="Screenshot 2026-12-19 011727" src="https://github.com/user-attachments/assets/9192cd21-c7ec-4c67-bfe1-930108271fa1" /> <img width="1915" height="782" alt="Screenshot 2026-12-19 011740" src="https://github.com/user-attachments/assets/9802b74e-fe2d-4f3b-b8a3-6cf27f179441" /> <img width="1913" height="852" alt="Screenshot 2026-12-19 011749" src="https://github.com/user-attachments/assets/6f8cc37f-02f4-4d44-a817-9905211ae44a" />



