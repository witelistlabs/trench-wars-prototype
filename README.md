# Trench Wars Prototype

Web prototype of a turn-based trading floor raid game. Players run a trading floor, recruit analysts and traders, and raid rival firms. Turns are scarce and refill over time.

The prototype tests one thing: whether players come back to the core loop. It uses guest accounts, fake capital and bot firms.

## Requirements

- Node.js 20 or newer
- A Postgres database

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Scripts

- `npm run dev` starts the dev server
- `npm run build` builds for production
- `npm run start` runs the production build
- `npm run typecheck` runs the TypeScript compiler without emitting files

## Structure

- `app/` pages and routes
- `game/` game rules (server side only)
- `config/` all balance numbers
- `db/` schema and migrations

Folders are added as they are built.
