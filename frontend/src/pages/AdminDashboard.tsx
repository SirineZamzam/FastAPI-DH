import { useEffect, useState } from "react";
import { Users, Activity } from "lucide-react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import StatCard from "../components/StatCard";
import TopCities from "../components/TopCities";

import { getCurrentUser } from "../services/userService";
import type { User } from "../services/userService";

import {
  getUserCount,
  getAverageAge,
  getTopCities,
} from "../services/statsService";

import type { CityStat } from "../services/statsService";

import {
  getToken,
  removeToken,
} from "../services/authService";

function AdminDashboard() {
  const navigate = useNavigate();

  const [user, setUser] =
    useState<User | null>(null);

  const [totalUsers, setTotalUsers] =
    useState(0);

  const [averageAge, setAverageAge] =
    useState(0);

  const [cities, setCities] =
    useState<CityStat[]>([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    async function loadDashboard() {
      if (!getToken()) {
        navigate("/login");
        return;
      }

      try {
        const [
          currentUser,
          users,
          age,
          cityData,
        ] = await Promise.all([
          getCurrentUser(),
          getUserCount(),
          getAverageAge(),
          getTopCities(),
        ]);

        setUser(currentUser);
        setTotalUsers(users.total_users);
        setAverageAge(age.average_age);
        setCities(cityData.cities);
      } catch {
        removeToken();
        navigate("/login");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [navigate]);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-content">
          <div className="loading-brand">
            KINDA
          </div>

          <p>
            Initializing your workspace

            <span className="loading-dot" />
            <span className="loading-dot" />
            <span className="loading-dot" />
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="dashboard">
        <header className="dashboard-header">
          <div>
            <span className="eyebrow">
              CONTROL CENTER
            </span>

            <h1>
              Good to see you,{" "}
              <em>
                {user.first_name}.
              </em>
            </h1>

            <p>
              Here's what is happening
              across your KINDA system.
            </p>
          </div>

          <div className="profile-chip">
            <span>
              {user.first_name?.[0]}
            </span>

            <div>
              <strong>
                {user.first_name}{" "}
                {user.last_name}
              </strong>

              <small>
                {user.type}
              </small>
            </div>
          </div>
        </header>

        <section className="stats-grid">
          <StatCard
            label="ACTIVE USERS"
            value={totalUsers}
            icon={
              <Users size={20} />
            }
          />

          <StatCard
            label="AVERAGE AGE"
            value={averageAge}
            icon={
              <Activity size={20} />
            }
          />
        </section>

        <TopCities cities={cities} />
      </main>
    </div>
  );
}

export default AdminDashboard;