# Daily Expense Tracker

A simple, responsive personal expense tracker built with React, Vite and LocalStorage.

## Features
- Add, edit and delete expenses
- Daily, monthly and all-time filters
- Category-wise spending chart
- Monthly budget tracking
- Search transactions
- Export expenses to CSV
- Data persists in the current browser using LocalStorage

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Deploy to Vercel
1. Push this project to a GitHub repository.
2. Sign in to Vercel with GitHub.
3. Import the repository.
4. Framework preset: Vite.
5. Build command: `npm run build`.
6. Output directory: `dist`.
7. Deploy.

## Important data note
Expenses are stored in the browser's LocalStorage. They are not synced between devices and may be lost if browser site data is cleared. Export a CSV backup regularly. Supabase can be added later for account-based cloud sync.
