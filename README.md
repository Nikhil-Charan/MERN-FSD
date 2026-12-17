# User Management UI (Frontend)

React + Vite interface for the User Management API.

## Requirements
- Node.js and npm
- The backend API running (default: `http://localhost:5000`)

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create your local environment file:
   - Windows PowerShell: `Copy-Item .env.example .env`
   - Git Bash: `cp .env.example .env`
3. The default API URL is `http://localhost:5000`. To change it, set this in `.env`:
   ```env
   VITE_API_URL=http://localhost:5000
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Other commands
```bash
npm run build
npm run lint
npm run preview
```

The frontend expects the backend routes under `/api/users`.
