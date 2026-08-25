# KINDA API Documentation

## Overview

KINDA is a REST API built with FastAPI and PostgreSQL for authentication and user management.

The API provides:

- User registration and login
- JWT authentication
- Password hashing
- Role-based authorization
- Client profile management
- Admin user management
- Pagination
- Filtering and searching
- Soft deletion
- Public statistics
- Pydantic validation
- HTTP error handling

## Base URL

```text
http://localhost:8000
````

## Authentication

### POST `/register`

**Access:** Public

Registers a new user.

Users registered through this endpoint are automatically assigned the `client` role.

### Request Body

```json
{
  "first_name": "sirine",
  "last_name": "sz",
  "email": "sirine@example.com",
  "phone": "+96170123456",
  "city": "Beirut",
  "age": 22,
  "password": "Password123"
}
```

The public registration endpoint does not accept a `type` field.

Every user registered through this endpoint is created with:

```text
type = client
```

---

### POST `/login`

**Access:** Public

Authenticates a user and returns a JWT access token.

### Request Body

```json
{
  "email": "sirine@example.com",
  "password": "Password123"
}
```

### Response

```json
{
  "access_token": "JWT_TOKEN",
  "token_type": "bearer"
}
```

---

# User Profile

### GET `/users/me`

**Access:** Authenticated users

Returns information about the currently authenticated user.

The password and password hash are not returned.

---

### PUT `/users/me`

**Access:** Authenticated users

Allows a user to update their own information.

Users can update:

* First name
* Last name
* Email
* Phone
* City
* Age
* Password

Users cannot change their own role.

Email changes are validated and duplicate email addresses are rejected.

---

# Admin User Management

### POST `/users`

**Access:** Admin only

Creates a new user.

An administrator can create either a `client` or an `admin`.

### Request Body

```json
{
  "first_name": "Jane",
  "last_name": "Smith",
  "email": "jane@example.com",
  "phone": "+96170123456",
  "city": "Beirut",
  "age": 30,
  "type": "admin",
  "password": "SecurePassword123"
}
```

---

### GET `/users`

**Access:** Admin only

Returns active users.

The endpoint supports:

* Pagination
* Searching
* Filtering by age
* Filtering by city
* Filtering by type
* Filtering by first name
* Filtering by last name
* Filtering by email

### Pagination

```text
GET /users?page=1&limit=10
```

### Filtering

```text
GET /users?city=Beirut
```

```text
GET /users?type=client
```

```text
GET /users?age=25
```

```text
GET /users?first_name=John
```

```text
GET /users?last_name=Doe
```

```text
GET /users?email=john@example.com
```

### Pagination and Multiple Filters

```text
GET /users?city=Beirut&type=client&page=1&limit=10
```

---

### PUT `/users/{user_id}`

**Access:** Admin only

Allows an administrator to update another user's information.

Administrators can:

* Update user information
* Change email
* Change password
* Change the user's role

Duplicate email addresses are rejected.

---

### DELETE `/users/{user_id}`

**Access:** Admin only

Soft-deletes a user.

The user is not permanently removed from the database.

The user is marked as deleted and is excluded from:

* Normal user listings
* Login
* Statistics

---

# Statistics

### GET `/stats/count`

**Access:** Public

Returns the total number of active users.

Soft-deleted users are not included.

### Example Response

```json
{
  "total_users": 150
}
```

---

### GET `/stats/average-age`

**Access:** Public

Returns the average age of active users.

Soft-deleted users are not included.

---

### GET `/stats/top-cities`

**Access:** Public

Returns the three most common cities among active users.

Soft-deleted users are not included.

### Example Response

```json
{
  "cities": [
    {
      "city": "Beirut",
      "count": 45
    },
    {
      "city": "Tripoli",
      "count": 32
    },
    {
      "city": "Saida",
      "count": 21
    }
  ]
}
```

---

# Access Control

## Public Users

Public users can:

* Register
* Login
* View public statistics

Public users cannot access protected routes.

## Clients

Clients can:

* Login
* View their own information
* Update their own information
* Change their own password

Clients cannot:

* View all users
* Create users
* Create admins
* Update other users
* Delete users
* Change their own role
* Access admin-only routes

## Admins

Admins can:

* Login
* Create clients
* Create admins
* View active users
* Search users
* Filter users
* Paginate users
* Update users
* Change user roles
* Soft-delete users

---

# HTTP Status Codes

| Status Code | Description                   |
| ----------- | ----------------------------- |
| 200         | Successful request            |
| 201         | Resource successfully created |
| 400         | Bad request                   |
| 401         | Unauthorized                  |
| 403         | Forbidden                     |
| 404         | Resource not found            |
| 409         | Conflict                      |
| 422         | Validation error              |

## 400 Bad Request

Used for invalid requests or business logic errors.

## 401 Unauthorized

Returned when:

* No JWT is provided
* JWT is invalid
* JWT is expired
* Login credentials are incorrect
* A soft-deleted user attempts to authenticate

## 403 Forbidden

Returned when an authenticated user does not have permission to perform an operation.

For example, a client attempting to access the admin user-management endpoints.

## 404 Not Found

Returned when the requested user or resource does not exist.

## 409 Conflict

Returned when a resource conflicts with existing data, such as a duplicate email address.

## 422 Validation Error

Returned when request data fails Pydantic validation.

---

# Password Security

Passwords are never stored as plain text.

The password flow is:

```text
Plain Password
      ↓
Password Hashing
      ↓
Database
```

During login:

```text
Password
    ↓
Verify Against Password Hash
    ↓
Generate JWT
```

---

# Database

The application uses PostgreSQL as its database.

The backend uses SQLAlchemy for database interaction.

User records contain:

* First name
* Last name
* Email
* Phone
* City
* Age
* Type
* Password hash
* Deleted status
* Created date
* Updated date

---

# Soft Delete

Users are soft-deleted instead of being permanently removed.

The database record remains available with its deleted status updated.

A soft-deleted user:

* Cannot log in
* Does not appear in normal `/users` results
* Is not included in statistics

---

# API Documentation

FastAPI automatically generates interactive API documentation through Swagger UI.

Swagger UI is available at:

```text
http://localhost:8000/docs
```

The API also provides its OpenAPI specification at:

```text
http://localhost:8000/openapi.json
```

---

# API Route Summary

| Method | Endpoint             | Access        | Purpose                |
| ------ | -------------------- | ------------- | ---------------------- |
| POST   | `/register`          | Public        | Register as client     |
| POST   | `/login`             | Public        | Login and receive JWT  |
| GET    | `/users/me`          | Authenticated | Get own information    |
| PUT    | `/users/me`          | Authenticated | Update own information |
| POST   | `/users`             | Admin         | Create client or admin |
| GET    | `/users`             | Admin         | Get active users       |
| PUT    | `/users/{user_id}`   | Admin         | Update another user    |
| DELETE | `/users/{user_id}`   | Admin         | Soft-delete user       |
| GET    | `/stats/count`       | Public        | Count active users     |
| GET    | `/stats/average-age` | Public        | Calculate average age  |
| GET    | `/stats/top-cities`  | Public        | Get top three cities   |
