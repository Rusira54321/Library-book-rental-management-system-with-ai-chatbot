# Frontend

The frontend is a React 18 single-page application built with Vite. It provides the public book catalog, book details, customer cart and rentals, and the admin book-management interface.

## Requirements

- Node.js 18 or newer and npm
- The backend running and reachable by the browser

## Setup and run

```powershell
npm install
```

Create a `.env` file in this directory:

```env
VITE_API_URL=http://localhost:5000
```

`VITE_API_URL` should be the backend base URL without `/api`. Restart Vite after changing environment values.

```powershell
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`.

Other scripts:

```powershell
npm run build
npm run preview
```

## Application flow

1. The catalog loads books from `GET /api/searchBooks` and supports text search, category, format, availability, and pagination.
2. A book detail page shows its information and cover. Guests and customers can add available books to a cart. Admins see the catalog without purchase controls.
3. Guest carts are associated with a browser-generated `libraryGuestId` saved in local storage and sent in the `x-guest-id` request header.
4. After login, the frontend retains the authentication state and the backend sets an HTTP-only cookie. The frontend asks the backend to merge the guest cart into the customer's cart.
5. Customers can change or remove quantities, check out, and view rental history. Checkout confirmation and rental details come from the backend.
6. Admins use the Manage Books page to create books, increase available stock, and delete books. Cart and rental links and pages are hidden or redirected for admins.

## Configuration notes

The backend must allow the frontend origin through `allow_Frontend_origin` (normally `http://localhost:5173`). API calls include cookies, so use the exact origin and keep credentialed CORS enabled on the backend.

See the [root README](../README.md) for the complete application setup and the [backend README](../backend/README.md) for API and backend configuration details.

## Source overview

- `src/pages/`: catalog, book details, cart, auth, checkout confirmation, rentals, and admin screens
- `src/components/`: shared navigation and book card
- `src/context/AuthContext.jsx`: auth state and guest-cart merge after login
- `src/services/api.js`: API requests, guest ID, and image URLs
- `src/App.jsx`: routes and role-based page guards
