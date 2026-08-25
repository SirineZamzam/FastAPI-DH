# KINDA Testing Documentation

## Overview

The KINDA backend was tested using FastAPI Swagger UI and the React frontend.

Testing covered authentication, authorization, validation, user management, profile management, pagination, filtering, soft deletion, statistics, and frontend functionality.

---

## Registration

| Test | Expected Result | Result |
|---|---|---|
| Successful registration | User is created | Passed |
| Invalid email | Validation error | Passed |
| Invalid phone | Validation error | Passed |
| Invalid age | Validation error | Passed |
| Empty first name | Validation error | Passed |
| Empty last name | Validation error | Passed |
| Duplicate email | Conflict error | Passed |
| Registration with admin role | Role cannot be selected publicly | Passed |
| Registration creates client | User is automatically assigned client role | Passed |

---

## Login

| Test | Expected Result | Result |
|---|---|---|
| Successful login | JWT access token returned | Passed |
| Incorrect password | Authentication rejected | Passed |
| Nonexistent email | Authentication rejected | Passed |
| Soft-deleted user login | Authentication rejected | Passed |

---

## Authentication

| Test | Expected Result | Result |
|---|---|---|
| Request without JWT | 401 Unauthorized | Passed |
| Invalid JWT | 401 Unauthorized | Passed |
| Valid JWT | Protected endpoint accessible | Passed |

---

## Authorization

| Test | Expected Result | Result |
|---|---|---|
| Admin accesses admin routes | Access allowed | Passed |
| Client accesses admin routes | 403 Forbidden | Passed |
| Client creates user | 403 Forbidden | Passed |
| Client creates admin | 403 Forbidden | Passed |
| Client updates another user | Access denied | Passed |
| Client deletes user | 403 Forbidden | Passed |
| Client changes own role | Access denied | Passed |

---

## Client Profile

| Test | Expected Result | Result |
|---|---|---|
| Get own information | Own information returned | Passed |
| Update own information | Information updated | Passed |
| Update own password | Password updated | Passed |
| Change own role | Role change rejected | Passed |
| Change email to valid unique email | Email updated | Passed |
| Change email to duplicate email | Conflict error | Passed |

---

## Admin User Management

| Test | Expected Result | Result |
|---|---|---|
| Admin creates client | Client created | Passed |
| Admin creates admin | Admin created | Passed |
| Admin gets users | Active users returned | Passed |
| Admin updates user | User updated | Passed |
| Admin changes user role | Role updated | Passed |
| Admin uses duplicate email | Conflict error | Passed |
| Admin soft-deletes user | User marked deleted | Passed |

---

## Pagination

| Test | Expected Result | Result |
|---|---|---|
| Page 1 | Correct users returned | Passed |
| Page 2 | Correct users returned | Passed |
| Custom limit | Correct number of users returned | Passed |
| Invalid page | Validation error | Passed |
| Invalid limit | Validation error | Passed |

---

## Filtering

| Test | Expected Result | Result |
|---|---|---|
| Filter by city | Matching users returned | Passed |
| Filter by type | Matching users returned | Passed |
| Filter by age | Matching users returned | Passed |
| Filter by first name | Matching users returned | Passed |
| Filter by last name | Matching users returned | Passed |
| Filter by email | Matching users returned | Passed |
| Multiple filters | Matching users returned | Passed |
| Filtering with pagination | Correct filtered page returned | Passed |

**Example:**
`GET /users?city=Beirut&type=client&page=1&limit=10`

---

## Soft Delete

| Test | Expected Result | Result |
|---|---|---|
| Delete user | User marked as deleted | Passed |
| Database record remains | Record is not permanently removed | Passed |
| Deleted user appears in /users | User is excluded | Passed |
| Deleted user attempts login | Login rejected | Passed |
| Deleted user included in statistics | User is excluded | Passed |

---

## Statistics

| Test | Expected Result | Result |
|---|---|---|
| Total active users | Correct count returned | Passed |
| Average age | Correct average returned | Passed |
| Top three cities | Correct three cities returned | Passed |
| Soft-deleted users in count | Excluded | Passed |
| Soft-deleted users in average age | Excluded | Passed |
| Soft-deleted users in top cities | Excluded | Passed |

---

## Frontend Testing

The React frontend was tested against the FastAPI backend.

| Feature | Result |
|---|---|
| Registration | Passed |
| Login | Passed |
| JWT authentication | Passed |
| Protected routes | Passed |
| Client profile | Passed |
| Profile update | Passed |
| Admin dashboard | Passed |
| User listing | Passed |
| User creation | Passed |
| User editing | Passed |
| User deletion | Passed |
| Pagination | Passed |
| Filtering | Passed |
| Success alerts | Passed |
| Error alerts | Passed |
| Role-based navigation | Passed |

---

## Testing Tools

The project was tested using:

- FastAPI Swagger UI
- React frontend
- PostgreSQL
- Browser
- API requests through Swagger

---

## Conclusion

The required authentication and user management functionality was tested through the backend API and the frontend application.

The tested functionality includes authentication, authorization, validation, profile management, admin user management, pagination, filtering, soft deletion, and public statistics.