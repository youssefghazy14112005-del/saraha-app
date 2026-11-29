# Sarah App API

Backend for the Sarah/Saraha anonymous-message project in Mahmoud Elwan's course. It follows the course's Express + MongoDB/Mongoose layout: `common`, `db`, `middleware`, and feature `modules` for authentication, users, and messages.

## Requirements

- Node.js 20 or later
- MongoDB running locally or an Atlas connection string
- Optional SMTP account for real email delivery
- Optional Redis server for persistent access-token revocation

## Run locally

1. Copy `.env.example` to `.env` and set `MONGODB_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET`.
2. Install packages with `npm install`.
3. Start MongoDB.
4. Run `npm run dev` (auto-restarts on edits) or `npm start`.
5. The API starts at `http://localhost:3000`; `GET /health` checks that the server responds.

When SMTP is not configured, email verification and password-reset links are printed in the server terminal. Configure the `SMTP_*` values to send real emails. If Redis is not configured, access-token revocation works in memory until the server restarts; refresh-token rotation and logout remain stored in MongoDB.

Google sign-in is optional: set `GOOGLE_CLIENT_ID` and send `{ "idToken": "<Google ID token>" }` to `/api/v1/auth/google`.

## Course project behavior

- Two main data modules: **User** and **Message**.
- A message can be sent anonymously to a user's public username. Authenticated senders are recorded; unauthenticated senders remain anonymous.
- The inbox and message update/delete endpoints are private to the receiving user.
- User records keep the course fields (`username`, `email`, `password`, `gender`, `DOB`, `confirmEmail`, `image`, `coverImage`) and Mongoose timestamps. `deletedAt` and freeze controls support soft deactivation.
- Images are checked by file content (not only by their extension) and saved under `uploads/`.

## API routes

All routes below are under `/api/v1`.

| Method | Path | Purpose | Auth |
|---|---|---|---|
| `POST` | `/auth/signup` | Create account and email-verification link | No |
| `POST` | `/auth/verify-email?token=...` | Verify email | No |
| `POST` | `/auth/resend-verification` | Resend email verification | No |
| `POST` | `/auth/login` | Log in and receive access/refresh tokens | No |
| `POST` | `/auth/google` | Verify a Google ID token and sign in | No |
| `POST` | `/auth/refresh` | Rotate refresh token | No |
| `POST` | `/auth/logout` | Revoke current access token and refresh token | Yes |
| `POST` | `/auth/logout-all` | Revoke all refresh sessions | Yes |
| `POST` | `/auth/forgot-password` | Request password-reset link | No |
| `POST` | `/auth/reset-password` | Set a new password using reset token | No |
| `PATCH` | `/auth/change-password` | Change password while signed in | Yes |
| `GET` | `/users/:username` | View public profile | No |
| `GET` | `/users/me` | View own profile | Yes |
| `PATCH` | `/users/me/profile` | Update username, gender, DOB, image, or cover images | Yes |
| `PATCH` | `/users/me/freeze` | Freeze or reactivate account (`{"frozen":true}`) | Yes |
| `DELETE` | `/users/me` | Soft-deactivate account | Yes |
| `POST` | `/messages` | Send by `receiverId`; optional `attachments` image files | Optional |
| `POST` | `/messages/to/:username` | Send by username; optional `attachments` image files | Optional |
| `GET` | `/messages?type=0\\|1\\|2` | List received (`0`), sent (`1`), or both (`2`) | Yes |
| `GET` | `/messages/inbox?page=1&limit=20` | List own inbox | Yes |
| `GET` | `/messages/:id` | Read one message in own inbox | Yes |
| `PATCH` | `/messages/:id` | Edit a message in own inbox | Yes |
| `DELETE` | `/messages/:id` | Soft-delete a message from own inbox | Yes |

For protected routes send `Authorization: Bearer <accessToken>`. For a JSON message request use `{ "receiverId": "<user id>", "content": "Your message" }`. Profile and message uploads use `multipart/form-data`; profile image keys are `image` and `coverImage` (up to two cover images), while message image keys are `attachments` (up to five).

## Folder layout

```text
src/
  app.js
  main.js
  config.js
  common/       enums and shared utilities
  db/           MongoDB connection
  middleware/   authentication, validation, uploads, errors
  modules/      authentication, user, message
  services/     mail, tokens, revocation store
```

## Notes on matching the lessons

The source videos establish the data model, Express/Mongoose structure, and feature flow. This folder implements those features as one runnable API. A few integration details needed to make the full project usable (for example, token rotation, input validation, upload content checks, and consistent error responses) are completed in the same architecture. The course recording spells the app name “Sarha”; this folder uses the clearer `Sarah App` name in the API response and keeps the same anonymous-message behavior.
