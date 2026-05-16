# Team Task Manager

A full stack task management app for teams. Users can create an account, create projects, add team members, assign tasks, and track task status.

## Features

- Signup and login
- Admin and Member roles
- Create and manage projects
- Add members to projects
- Create and assign tasks
- Update task status
- Dashboard with total, completed, in progress, and overdue tasks
- REST APIs with MongoDB relationships

## Tech Stack

- React
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Railway Deployment

## Project Structure

```txt
client/   React frontend
server/   Express backend
```

## Setup

Install dependencies:

```bash
npm run install-all
```

Create a `.env` file inside `server`:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
PORT=5000
```

Run the project locally:

```bash
npm run server
```

In another terminal:

```bash
npm run client
```

Frontend runs on:

```txt
http://localhost:5173
```

Backend runs on:

```txt
http://localhost:5000
```

## Railway Deployment

Add these environment variables in Railway:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
NODE_ENV=production
```

Railway will use:

```bash
npm run build
npm start
```

## API Routes

```txt
POST   /api/auth/signup
POST   /api/auth/login
GET    /api/auth/me
GET    /api/auth/users

GET    /api/projects
POST   /api/projects
GET    /api/projects/:id
PATCH  /api/projects/:id
PATCH  /api/projects/:id/members
DELETE /api/projects/:id

GET    /api/tasks
POST   /api/tasks
PATCH  /api/tasks/:id
DELETE /api/tasks/:id

GET    /api/dashboard
```

## Submission

Live URL:

GitHub Repo:
