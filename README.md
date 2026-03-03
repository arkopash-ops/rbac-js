# RBAC JS API

Role-based access control (RBAC) backend API built with Node.js, Express, MongoDB, and JWT.

## Features
- Authentication with JWT (`register`, `login`, `logout`)
- Token support via `Authorization: Bearer <token>` or `token` cookie
- Role-based authorization middleware
- Profile management for authenticated users
- Admin management of all profiles and projects
- Project assignment and retrieval for manager/employee users

## Tech Stack
- Node.js
- Express
- MongoDB + Mongoose
- JWT (`jsonwebtoken`)
- `bcryptjs`
- `cookie-parser`
- `dotenv`
- `nodemon`

## Project Structure
```text
src/
  config/
  controllers/
  middlewares/
  models/
  routes/
  public/
  index.js
```

## Requirements
- Node.js 18+
- MongoDB instance (local or cloud)

## Installation
```bash
npm install
```

## Environment Variables
Create a `.env` file in the project root:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

## Run the Server
```bash
npm run dev
```

Server starts from `src/index.js`.

## API Base URL
`http://localhost:5000`

## Routes

### Auth (`/api/auth`)
- `POST /register`
- `POST /login`
- `POST /logout` (protected)

### User role-check routes (`/api/users`)
- `GET /admin` (admin)
- `GET /manager` (admin, manager)
- `GET /user` (admin, manager, user)

### Profile (`/api/profile`)
- `GET /me` (admin, manager, employee)
- `PUT /me` (admin, manager, employee)
- `DELETE /me` (admin, manager, employee)

### Admin (`/api/admin`) - admin only
Profile management:
- `GET /profile/:userId`
- `PUT /profile/:userId`
- `DELETE /profile/:userId`
- `GET /allProfiles`

Project management:
- `POST /project`
- `GET /project/:projectId`
- `PUT /project/:projectId`
- `DELETE /project/:projectId`
- `GET /allProjects`

### Project (`/api/project`)
- `GET /myProjects` (manager, employee)
- `GET /:projectId` (manager, employee)
- `PUT /:projectId` (admin, manager) - assign team members

## Notes
- JWT token expiry is currently set to 1 hour.
- Cookies are configured as `httpOnly` and `sameSite=lax`.
- Error responses follow:

```json
{
  "success": false,
  "message": "Error message"
}
```

## Testing Requests
A sample request collection is available in `TEST.REST`.
