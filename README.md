# Community Calendar: Backend

REST API for the [Community Calendar frontend](https://github.com/Sivasanjay24/Community_Calendar_Frontend). It stores events and lets only an admin approve or reject them.

## Screenshots

### Admin login request
![Login request](screenshots/login.png)

### Pending events request
![Pending events request](screenshots/pending.png)

## Tech stack

Node.js, Express, MongoDB with Mongoose, JSON Web Tokens

## Getting started

You need Node.js 18 or newer and a MongoDB database.

```bash
git clone https://github.com/Sivasanjay24/Community_Calendar_Backend.git
cd Community_Calendar_Backend
npm install
```

Create a `.env` file (see `.env.example`):

| Variable | Required | Description |
| --- | --- | --- |
| `MONGO_URL` | Yes | MongoDB connection string |
| `ADMIN_PASSWORD` | Yes | Password for the admin page |
| `JWT_SECRET` | Yes | Random string used to sign logins |
| `FRONTEND_URL` | No | Allowed origin, without a trailing slash |

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Then run `npm start`, or `npm run dev` to restart on changes.

## API

| Method | Route | Admin only | Description |
| --- | --- | --- | --- |
| POST | `/admin/login` | No | Send `password`, receive a token valid for 2 hours |
| GET | `/details` | No | List approved events |
| POST | `/details` | No | Submit an event for review |
| GET | `/details/pending` | Yes | List pending events |
| PUT | `/details/:id/approve` | Yes | Approve an event |
| PUT | `/details/:id/reject` | Yes | Reject an event |

Admin routes need the header `Authorization: Bearer <token>`.

### Example event

```json
{
  "Title": "Farmers Market",
  "Date": "2027-01-10",
  "Description": "Fresh produce from local growers",
  "Category": "Market"
}
```

Categories: `Meeting`, `Music`, `Sports`, `Festival`, `Market`.
