# Library Book Rental Management System

A book rental application with a React/Vite frontend and an Express/MongoDB backend. Visitors can browse the catalog and build a guest cart; customers can register, rent books, and review rental history; administrators manage books and inventory.

## Requirements

- Node.js 18 or newer and npm
- MongoDB running locally or a MongoDB connection URL

## Run locally

Open two terminals from the project root.

### 1. Configure and start the backend

```powershell
cd backend
npm install
```

Create `backend/.env` and add environment variables:

| Name | Required | Description / default |
| --- | --- | --- |
| `mongodb_url` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Private signing secret for authentication tokens. Use a long random value. |
| `JWT_EXPIRES_IN` | No | JWT lifetime; defaults to `1d`. |
| `allow_Frontend_origin` | Required for browser access | Exact frontend origin permitted by credentialed CORS, usually `http://localhost:5173`. |
| `PORT` | No | HTTP port; defaults to `5000`. |
| `ADMIN_EMAIL` | Recommended | Email for the initial admin account. Must be provided with `ADMIN_PASSWORD` to create it. |
| `ADMIN_PASSWORD` | Recommended | Initial admin password; hashed before storage. |
| `ADMIN_NAME` | No | Initial admin display name; defaults to `admin`. |
| `RENTAL_FEE_PER_BOOK` | No | Fee per rented copy; defaults to `100`. |
| `EMAIL_HOST` | No | SMTP host. Email sends are skipped unless host, user, and password are configured. |
| `EMAIL_PORT` | No | SMTP port; defaults to `587`. |
| `EMAIL_SECURE` | No | Set to `true` for secure SMTP transport. |
| `EMAIL_USER` | No | SMTP login username. |
| `EMAIL_PASS` | No | SMTP password or app password. |
| `EMAIL_FROM` | No | Sender address; defaults to `EMAIL_USER`. |


Start the server:

```powershell
npm start
```

On startup, the backend connects to MongoDB, initializes GridFS for covers, creates the configured admin if absent, and starts adding the demo books that are not already in the database. The API defaults to `http://localhost:5000`; check `http://localhost:5000/health` for a health response.

### 2. Configure and start the frontend

In the second terminal:

```powershell
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

This VITE_API_URL should be the backend url

```powershell
npm run dev
```

Open the URL Vite prints, usually `http://localhost:5173`. The backend's `allow_Frontend_origin` value must exactly match that origin because API calls include authentication cookies.

## Environment variables

### Backend (`backend/.env`)

| Variable | Required | Purpose / default |
| --- | --- | --- |
| `mongodb_url` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Private secret for signing/verifying login tokens. |
| `JWT_EXPIRES_IN` | No | Token lifetime; defaults to `1d`. |
| `allow_Frontend_origin` | Browser access | Allowed frontend origin; usually `http://localhost:5173`. |
| `PORT` | No | API port; defaults to `5000`. |
| `ADMIN_EMAIL` | Recommended | Initial admin email; used with `ADMIN_PASSWORD`. |
| `ADMIN_PASSWORD` | Recommended | Initial admin password, stored as a hash. |
| `ADMIN_NAME` | No | Initial admin display name; defaults to `admin`. |
| `RENTAL_FEE_PER_BOOK` | No | Fee per copy; defaults to `100`. |
| `EMAIL_HOST` | No | SMTP host; email is skipped unless host, user, and password exist. |
| `EMAIL_PORT` | No | SMTP port; defaults to `587`. |
| `EMAIL_SECURE` | No | Set to `true` for secure SMTP transport. |
| `EMAIL_USER` | No | SMTP username. |
| `EMAIL_PASS` | No | SMTP password or app password. |
| `EMAIL_FROM` | No | Sender address; defaults to `EMAIL_USER`. |

### Frontend (`frontend/.env`)

| Variable  | Purpose / default |
| --- | --- |
| `VITE_API_URL` | Backend base URL; defaults to `http://localhost:5000`. |


## Application flow

1. A visitor opens the catalog. The frontend requests books from `GET /api/searchBooks`; search, filters, and pagination are handled by the backend.
2. Book details and cover images are loaded from the catalog and GridFS image endpoint. Guests and customers may add available books to a cart; admins see book information and management controls instead of shopping controls.
3. A guest cart is associated with a browser-generated ID in local storage. The frontend sends it as `x-guest-id` so the backend can load and update the correct guest cart.
4. A user registers or logs in. The backend authenticates the user and sets a JWT cookie. After login, the frontend asks the backend to merge any guest cart with the customer's cart.
5. A customer reviews and edits cart quantities, then checks out. The backend checks availability, creates the rental order, updates inventory, and sends an email when SMTP is configured.
6. Customers can view rental history. Admins can add books with covers, increase stock, and delete books through role-protected endpoints.

## Useful scripts

Run each command from its respective directory.

Backend:

```powershell
npm start
```

Demo books are seeded during normal server startup. The `seed:books` package script is also available, but the seeder expects an initialized database/GridFS connection, so use normal server startup for local initialization.

Frontend:

```powershell
npm run dev
npm run build
npm run preview
```

## More details

- [Frontend setup, flow, and source overview](frontend/README.md)
- [Backend setup, configuration, API routes, and structure](backend/README.md)
