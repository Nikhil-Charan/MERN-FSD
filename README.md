# User Management API (Backend)

Express + MongoDB API for the User Management application.

## Requirements
- Node.js and npm
- MongoDB Atlas or a local MongoDB instance

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create your local environment file:
   - Windows PowerShell: `Copy-Item .env.example .env`
   - Git Bash: `cp .env.example .env`
3. Set the values in `.env`:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   ```
4. Start the API:
   ```bash
   npm run dev
   ```

The API runs at `http://localhost:5000` by default.

## Endpoints
Base URL: `http://localhost:5000/api/users`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/users` | List users; supports `page`, `limit`, and `search` |
| GET | `/api/users/:id` | Get one user |
| POST | `/api/users` | Create a user |
| PATCH | `/api/users/:id` | Update a user |
| DELETE | `/api/users/:id` | Delete a user |
| GET | `/health` | Health check |

## Postman
Import `postman/User-Management-26-Tests.postman_collection.json` into Postman.

## Notes
- Keep the real `.env` file private; it is ignored by Git.
- The API hashes passwords with bcryptjs.
- This is an educational CRUD project. It does not currently implement authentication or authorization; do not expose it publicly as-is.
