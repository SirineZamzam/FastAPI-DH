# FastAPI-DH

A production-style authentication and user management system built with FastAPI, PostgreSQL, JWT authentication, password hashing, role-based authorization, Pydantic validation, and a React frontend.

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

## Technologies

### Backend

- Python
- FastAPI
- PostgreSQL
- SQLAlchemy
- Pydantic
- JWT
- Password hashing
- Uvicorn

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
| GET | `/stats/count` | Public | Count active users |
| GET | `/stats/average-age` | Public | Average age |
| GET | `/stats/top-cities` | Public | Top 3 cities |

## Security

The application uses JWT authentication and role-based authorization.

Passwords are never stored as plain text. Passwords are hashed before being stored in the database.

Public registration automatically creates users with the `client` role. Users cannot assign themselves the `admin` role during registration.

Clients cannot modify their own role.

Admins can create and update users and can assign either `admin` or `client` roles.

Soft-deleted users cannot log in and are excluded from normal user listings and statistics.

## Validation

The API validates:

- Required fields
- Email format
- Email uniqueness
- Phone format
- Age range
- Password requirements
- User roles

## Pagination and Filtering

The `/users` endpoint supports pagination and filtering.

Example:

`GET /users?page=1&limit=10`

Filtering examples:

`GET /users?city=Beirut`

`GET /users?type=client`

`GET /users?age=25`

Multiple filters can be combined:

`GET /users?city=Beirut&type=client&page=1&limit=10`

## Error Handling

The API uses appropriate HTTP status codes:

- `400` — Bad Request
- `401` — Unauthorized
- `403` — Forbidden
- `404` — Not Found
- `409` — Conflict

Examples include invalid requests, authentication failures, insufficient permissions, missing users, and duplicate emails.

## API Documentation

FastAPI provides automatic API documentation through Swagger UI.

After starting the backend, Swagger is available at:

`http://localhost:8000/docs`

## Testing

The API was tested through Swagger UI and the React frontend.

Testing includes:

### Registration

- Successful registration
- Invalid email
- Invalid phone
- Invalid age
- Empty first name
- Empty last name
- Duplicate email
- Attempt to register with an admin role
- Verification that public registration creates a client

### Login

- Successful login
- Incorrect password
- Nonexistent email
- Soft-deleted user attempting to login

### Authentication

- Request without JWT
- Invalid JWT
- Expired JWT

### Authorization

- Admin accessing admin routes
- Client attempting to access admin routes
- Client attempting to modify another user
- Client attempting to change their own role

### Client Profile

- Get own information
- Update own information
- Update own password
- Attempt to change own role

### Admin User Management

- Admin creates a client
- Admin creates an admin
- Admin gets users
- Pagination
- Filtering
- Pagination combined with filtering
- Admin updates a user
- Admin changes user role
- Admin soft-deletes a user

### Soft Delete

- Deleted user no longer appears in `/users`
- Deleted user cannot login
- Deleted user is not included in statistics
- Deleted user record remains in the database

### Statistics

- Total active users
- Average age of active users
- Top 3 cities

## Project Structure

```text
FastAPI-DH/
│
├── backend/
│   ├── routes/
│   ├── schemas/
│   ├── services/
│   ├── database/
│   ├── security/
│   ├── config/
│   └── main.py
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── .gitignore
├── README.md
└── requirements.txt
```

## Author: Sirine SZ