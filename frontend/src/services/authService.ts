const API_URL = "http://localhost:8000";

export type LoginData = {
  email: string;
  password: string;
};

export type LoginResponse = {
  access_token: string;
  token_type: string;
};

export async function registerUser(data: {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  city: string;
  age: number;
  password: string;
}) {
  const response = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.detail || "Something went wrong. Please try again."
    );
  }

  return result;
}


export async function loginUser(
  data: LoginData
): Promise<LoginResponse> {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.detail || "Unable to sign in. Please try again."
    );
  }

  return result;
}


export function saveToken(token: string) {
  localStorage.setItem("access_token", token);
}


export function getToken() {
  return localStorage.getItem("access_token");
}


export function removeToken() {
  localStorage.removeItem("access_token");
}