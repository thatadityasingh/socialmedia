# SocialSphere

SocialSphere is a deployable social media web app built with HTML, CSS, vanilla JavaScript, Express.js, MongoDB, and Mongoose. It includes login, create account, profiles, sample posts, post detail pages, likes, comments, follow actions, search, and an admin-ready backend structure.

The app runs immediately with in-memory sample content when `MONGODB_URI` is empty. Add a MongoDB Atlas URI to persist data.

## Quick Start

```bash
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:5050](http://localhost:5050).

## Sample Accounts

- User: `hello@socialsphere.dev` / `Social123`
- Creator: `creator@socialsphere.dev` / `Creator123`
- Admin: `admin@socialsphere.dev` / `Admin123`

## Scripts

- `npm run dev`: start local server with nodemon
- `npm start`: production server
- `npm run seed`: seed MongoDB when `MONGODB_URI` is configured
- `npm test`: static smoke test

## Deployment

Render is the recommended deployment target:

1. Create a Web Service from this repository.
2. Build command: `npm install`
3. Start command: `npm start`
4. Set `NODE_ENV=production`, `COOKIE_SECURE=true`, `JWT_SECRET`, `CLIENT_ORIGIN`, and optionally `MONGODB_URI`.

If `MONGODB_URI` is omitted, the app still runs with in-memory sample data, but data resets on restart.
