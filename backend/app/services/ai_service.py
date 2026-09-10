from openai import OpenAI

from app.core.config import settings


client = OpenAI(api_key=settings.OPENAI_API_KEY)


def generate_user_summary(
    first_name: str,
    last_name: str,
    age: int,
    city: str,
    user_type: str,
) -> str:

    prompt = f"""
Create a short, professional user profile summary.

Use only the information provided below.
Do not invent information.
Do not mention passwords, authentication, security,
email addresses, phone numbers, or internal database information.

User information:
First name: {first_name}
Last name: {last_name}
Age: {age}
City: {city}
Account type: {user_type}

Write 2 to 3 concise sentences.
"""

    response = client.responses.create(
        model="gpt-5.6-luna",
        input=prompt,
        max_output_tokens=120,
    )

    summary = response.output_text.strip()

    if not summary:
        raise ValueError("AI returned an empty response.")

    if len(summary) > 1000:
        summary = summary[:1000].strip()

    return summary