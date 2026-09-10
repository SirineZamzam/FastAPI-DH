# AI Feature Documentation

## 1. Why did you choose this AI feature?

I chose an AI-powered user profile summary because it adds a practical feature to the existing user management system without creating a separate chatbot or unrelated AI application.

Administrators already manage multiple users and their profile information. The AI summary gives them a quick overview of a user's basic information in a short, readable format.

The feature is simple, useful, and directly integrated into the existing Admin Users workflow.

## 2. What data is sent to the AI?

Only the information necessary to create the summary is sent:

- First name
- Last name
- Age
- City
- Account type

Sensitive or unnecessary information is not sent.

The following are intentionally excluded:

- Password
- Password hash
- Email
- Phone number
- JWT token
- Database information
- Internal application information
- Soft-delete information

This follows the principle of sending only the minimum data required for the AI task.

## 3. Why did you select the model/provider?

I used the OpenAI API because it provides a simple API and Python SDK that integrates well with the existing FastAPI backend.

The application uses the GPT-5.6 Luna model for the summary generation.

The AI request is handled entirely by the backend. The API key is stored in the backend environment configuration and is never exposed to the React frontend.

## 4. How do you control token usage and cost?

The AI feature is designed to keep requests small.

The prompt contains only the required user information and explicitly asks for a short 2–3 sentence summary.

The API request also limits the maximum output to 120 tokens.

This reduces unnecessary output and helps control API usage and cost.

The application also includes rate limiting:

- Maximum 5 AI requests per administrator
- 1-minute time window
- Additional requests return HTTP 429

This prevents excessive API calls from the application.

## 5. How do you validate the AI output?

The application does not blindly trust the AI response.

The backend:

1. Extracts the AI response.
2. Removes unnecessary whitespace.
3. Checks that the response is not empty.
4. Limits the response to a maximum of 1000 characters.
5. Uses a Pydantic response schema requiring a non-empty string with a maximum length of 1000 characters.

The frontend also checks that a valid summary string was returned before displaying it.

## 6. What happens if the AI service fails?

If the AI service fails, the backend catches the error and returns:

HTTP 503 — Service Unavailable

The backend does not expose internal error details to the user.

The React frontend displays a friendly error message:

"AI summary unavailable"

and tells the administrator that the service is currently unavailable and they can try again later.

If the administrator exceeds the AI request limit, the backend returns:

HTTP 429 — Too Many Requests

and the frontend asks the administrator to wait before trying again.