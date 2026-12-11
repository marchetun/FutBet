# FutBet

FutBet is a full-stack football betting application built with Next.js, React,
Prisma, and PostgreSQL. It uses football-data.org to keep La Liga teams,
matches, standings, and betting odds up to date.

## Features

- User registration and login
- La Liga teams, match details, and league standings
- Bets on the home team, draw, or away team
- Automatic bet settlement after match updates
- Odds calculation
- Wallet balances and transaction history
- Leaderboard for top users

## Requirements

- Node.js 20 or newer
- npm
- PostgreSQL
- A football-data.org API key

## Installation

1. Clone the repository and enter the project:

   ```bash
   git clone https://github.com/marchetun/FutBet.git
   cd FutBet/apps/web
   ```

2. Install the dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in `apps/web` and add the required variables:

   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/futbet"
   FOOTBALL_DATA_API_KEY="your-football-data-api-key"
   SESSION_SECRET="a-long-random-secret"
   ```

   Replace the database values with the credentials for your PostgreSQL
   database. `SESSION_SECRET` should be a strong, random value.
   Mi api key is the following one if you needed:
     ```env
   FOOTBALL_DATA_API_KEY="502ce0a61cdd46c0bb2c89c54ffd8c9a"
   ```

4. Apply the Prisma migrations:

   ```bash
   npx prisma migrate deploy
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Refresh the database

The database is not populated automatically with every start. Send one POST
request to synchronize teams, standings, matches, odds, and pending bet
settlements:

```bash
curl -X POST http://localhost:3000/api/sync
```

This is the recommended way to refresh the database. The sync route also
automatically recalculates odds and settles pending bets.

You can still use each synchronization endpoint independently:

```bash
curl -X POST http://localhost:3000/api/sync/teams
curl -X POST http://localhost:3000/api/sync/standings
curl -X POST http://localhost:3000/api/sync/matches
curl -X POST http://localhost:3000/api/sync/odds
```

When you use the independent endpoints, run the teams endpoint before the
matches endpoint because matches must be connected to teams that already exist
in the database.



## Project structure

- `src/app`: Next.js pages and API routes
- `src/components`: Reusable React components
- `src/lib`: Authentication, database, odds, and bet settlement logic
- `prisma/schema.prisma`: Database models
- `prisma/migrations`: Database migration history
