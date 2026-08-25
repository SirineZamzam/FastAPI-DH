import { getToken } from "./authService";

const API_URL = "http://localhost:8000";

export type CityStat = {
  city: string;
  count: number;
};

export async function getUserCount() {
  const response = await fetch(`${API_URL}/stats/count`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error("Unable to load user count");
  }

  return response.json();
}

export async function getAverageAge() {
  const response = await fetch(`${API_URL}/stats/average-age`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error("Unable to load average age");
  }

  return response.json();
}

export async function getTopCities() {
  const response = await fetch(`${API_URL}/stats/top-cities`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error("Unable to load top cities");
  }

  return response.json();
}