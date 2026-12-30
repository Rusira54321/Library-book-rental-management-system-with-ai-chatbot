# Backend

The backend is a Node.js and Express REST API backed by MongoDB/Mongoose. It manages authentication, books and cover images, guest/customer carts, checkout, and rental history. JWT authentication is carried in an HTTP-only cookie; book covers are stored in MongoDB GridFS.

## Requirements

- Node.js 18 or newer and npm
- A MongoDB instance and connection URL

## Setup and run

```powershell
npm install
```

create .env file and add the environment variables.

## Environment variables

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


Then run:

```powershell
npm start
```

The API defaults to `http://localhost:5000`. `GET /health` provides a simple health response. The server connects to MongoDB, initializes GridFS, creates the configured admin account if it does not exist, starts seeding demo books, and then listens for requests. Demo books are added only when their titles are not already in the database.



## Application flow

- Public catalog and image endpoints let users search books and view cover images.
- Guest cart requests use an `x-guest-id` header. Customer authentication sets a signed token cookie; a guest cart can then be merged into the customer's account cart.
- Cart operations validate quantities and available stock. Customer checkout creates a rental order, updates book stock counts, and attempts to send a confirmation email when SMTP is configured.
- Customer-only routes return rental history. Admin-only routes create books, increase available stock, and delete books.

## Main API routes

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Health check. |
| `POST` | `/api/auth/register` | Public | Register a customer. |
| `POST` | `/api/auth/login` | Public | Log in and set the auth cookie. |
| `POST` | `/api/auth/logout` | Public | Clear the auth cookie. |
| `GET` | `/api/searchBooks` | Public | Search, filter, and paginate books. |
| `GET` | `/api/book/image/:imageId` | Public | Stream a cover from GridFS. |
| `POST` | `/api/book/create` | Admin | Create a book with multipart form fields and an `image` file. |
| `PATCH` | `/api/book/increaseStocks/:bookId` | Admin | Increase available copies. |
| `DELETE` | `/api/book/deleteBook/:bookId` | Admin | Delete a book and its cover. |
| `GET` | `/api/cart` | Guest or signed-in user | Get the current cart; guests provide `x-guest-id`. |
| `POST` | `/api/cart/items` | Guest or signed-in user | Add a cart item. |
| `PATCH` | `/api/cart/items/:itemId` | Guest or signed-in user | Change item quantity. |
| `DELETE` | `/api/cart/items/:itemId` | Guest or signed-in user | Remove a cart item. |
| `POST` | `/api/cart/merge` | Customer | Merge a guest cart into the account cart. |
| `POST` | `/api/cart/checkout` | Customer | Create a rental order and update inventory. |
| `GET` | `/api/cart/orders` | Customer | Get the customer's rental history. |

## Project structure

- `routes/`, `controllers/`, `services/`: endpoint mapping, HTTP handling, and business logic
- `models/`: user, book, cart, and rental-order schemas
- `middleware/`: authentication and role checks
- `config/`: database, GridFS, admin creation, demo seeding, uploads, JWT, and email

See the [root README](../README.md) for the combined run guide and [frontend README](../frontend/README.md) for frontend setup.
