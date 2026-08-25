import { getToken } from "./authService";

const API_URL = "http://localhost:8000";

export type User = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  city: string;
  age: number;
  type: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
};

export async function getCurrentUser(): Promise<User> {
  const token = getToken();

  if (!token) {
    throw new Error("You are not authenticated.");
  }

  const response = await fetch(`${API_URL}/users/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.detail || "Unable to load your profile."
    );
  }

  return result;
}