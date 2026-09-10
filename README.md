# FastAPI-DH

A production-style authentication and user management system built with FastAPI, PostgreSQL, JWT authentication, password hashing, role-based authorization, Pydantic validation, AI-powered user summaries, and a React frontend.

## Features

- User registration and login
- JWT-based authentication
- Password hashing
- Role-based authorization
- Admin and client roles
- Client profile management
- Admin user management
- Pagination
- Filtering and searching
- Soft delete
- Public statistics
- Pydantic validation
- Error handling
- PostgreSQL database
- Swagger API documentation
- React frontend
- AI-powered user profile summaries
- AI request rate limiting

## User Roles

### Public Users

Public users can:

- Register
- Login
- View public statistics

Public users cannot access protected routes.

### Clients

Clients can:

- Login
- View their own profile
- Update their own profile
- Change their own password

Clients cannot:

- View all users
- Create users
- Create admins
- Update other users
- Delete users
- Change their own role
- Access admin-only routes

### Admins

Admins can:

- Login
- Create clients
- Create admins
- View active users
- Search users
- Filter users
- Paginate users
- Update users
- Change user roles
- Soft-delete users
- Generate AI-powered summaries for active users

## Technologies

### Backend

- Python
- FastAPI
- PostgreSQL
- SQLAlchemy
- Pydantic
- JWT
- Argon2 password hashing
- Uvicorn
- OpenAI API

### Frontend

- React
- TypeScript
- Vite
- React Router
- SweetAlert2
- Lucide React

## API Endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/register` | Public | Register as client |
| POST | `/login` | Public | Login and receive JWT |
| POST | `/users` | Admin | Create client/admin |
| GET | `/users/me` | Authenticated | Get own information |
| PUT | `/users/me` | Authenticated | Update own information |
| GET | `/users` | Admin | Get users with pagination/filtering |
| PUT | `/users/{id}` | Admin | Update another user |
| DELETE | `/users/{id}` | Admin | Soft-delete user |
| POST | `/users/{id}/ai-summary` | Admin | Generate an AI-powered user summary |
| GET | `/stats/count` | Public | Count active users |
| GET | `/stats/average-age` | Public | Average age |
| GET | `/stats/top-cities` | Public | Top 3 cities |

## AI Feature

### AI-Powered User Profile Summary

The application includes an AI-powered feature integrated directly into the admin user management workflow.

An administrator can click the AI Summary button for an active user. The backend sends a limited set of profile information to the AI service, receives a short summary, validates the response, and returns it to the frontend.

The feature is designed to provide a quick overview of a user's basic profile information without requiring the administrator to manually interpret multiple fields.

### How It Works

The workflow is:

1. An administrator opens the Users page.
2. The administrator selects the AI Summary action for a user.
3. The React frontend sends a request to the FastAPI backend.
4. The backend verifies the administrator's JWT and role.
5. The backend retrieves the selected active user.
6. Only selected profile information is sent to the AI service.
7. The AI generates a short 2–3 sentence summary.
8. The backend validates the AI response.
9. The summary is returned to the frontend and displayed to the administrator.

### Information Sent to the AI

Only the following user information is sent:

- First name
- Last name
- Age
- City
- Account type

Sensitive and unnecessary information is not sent to the AI service.

The following are intentionally excluded:

- Passwords
- Password hashes
- Email addresses
- Phone numbers
- JWT tokens
- Database information
- Soft-delete information
- Other internal application data

### AI Provider and Model

The feature uses the OpenAI API through the official Python SDK and the Responses API.

The application uses the configured GPT-5.6 Luna model for generating the summaries.

The API key is stored only in the backend environment configuration and is never exposed to the React frontend.

### AI Output Validation

AI output is not blindly trusted.

The backend validates the returned summary and requires it to:

- Exist
- Be a string
- Contain at least one character
- Stay within the configured maximum length

The AI service also checks for an empty response before returning the result.

### Cost and Token Control

The AI request is intentionally kept small to control cost and unnecessary token usage.

The prompt:

- Contains only the information required for the feature
- Instructs the model not to invent information
- Requests only 2–3 concise sentences
- Uses a limited maximum output token value

This keeps the AI response short and predictable.

### AI Failure Handling

If the AI service is unavailable or an unexpected error occurs, the backend does not expose internal error details.

Instead, it returns:

```text
503 Service Unavailable
```

## Author: Sirine SZ