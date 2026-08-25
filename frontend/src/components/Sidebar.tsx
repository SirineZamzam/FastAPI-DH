import {
  LayoutDashboard,
  Users,
  UserRound,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import {
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  useEffect,
  useState,
} from "react";

import { removeToken, getToken } from "../services/authService";
import Brand from "./Brand";

const API_URL = "http://localhost:8000";

type CurrentUser = {
  first_name: string;
  last_name: string;
  type: "admin" | "client";
};

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [open, setOpen] = useState(false);

  const [user, setUser] =
    useState<CurrentUser | null>(null);

  const [loadingUser, setLoadingUser] =
    useState(true);

  /*
   * ============================
   * LOAD CURRENT USER
   * ============================
   */

  useEffect(() => {
    async function loadCurrentUser() {
      const token = getToken();

      if (!token) {
        setLoadingUser(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/users/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error(
            "Unable to load current user."
          );
        }

        const data = await response.json();

        setUser({
          first_name: data.first_name,
          last_name: data.last_name,
          type: data.type,
        });
      } catch {
        removeToken();
        navigate("/login");
      } finally {
        setLoadingUser(false);
      }
    }

    loadCurrentUser();
  }, [navigate]);

  /*
   * ============================
   * LOGOUT
   * ============================
   */

  function logout() {
    removeToken();
    navigate("/login");
  }

  /*
   * ============================
   * NAVIGATION
   * ============================
   */

  function goTo(path: string) {
    navigate(path);
    setOpen(false);
  }

  /*
   * ============================
   * ROLE
   * ============================
   */

  const isAdmin = user?.type === "admin";
  const isClient = user?.type === "client";

  /*
   * ============================
   * SIDEBAR
   * ============================
   */

  return (
    <>
      {/* MOBILE MENU BUTTON */}

      <button
        className="mobile-menu-button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
      >
        <Menu size={22} />
      </button>

      {/* MOBILE OVERLAY */}

      {open && (
        <div
          className="sidebar-overlay"
          onClick={() => setOpen(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`sidebar ${
          open ? "sidebar-open" : ""
        }`}
      >

        {/* =========================
            SIDEBAR HEADER
        ========================== */}

        <div className="sidebar-top">

          <Brand />

          

        </div>

        {/* =========================
            NAVIGATION
        ========================== */}

        <nav>

          {/* ADMIN ONLY */}

          {isAdmin && (
            <>
              <button
                className={
                  location.pathname === "/admin"
                    ? "active"
                    : ""
                }
                onClick={() =>
                  goTo("/admin")
                }
              >
                <LayoutDashboard size={18} />
                Overview
              </button>

              <button
                className={
                  location.pathname ===
                  "/admin/users"
                    ? "active"
                    : ""
                }
                onClick={() =>
                  goTo("/admin/users")
                }
              >
                <Users size={18} />
                Users
              </button>
            </>
          )}

          {/* PROFILE FOR BOTH ADMIN + CLIENT */}

          {!loadingUser && (isAdmin || isClient) && (
            <button
              className={
                location.pathname === "/profile" ||
                location.pathname === "/admin/profile"
                  ? "active"
                  : ""
              }
              onClick={() =>
                goTo("/profile")
              }
            >
              <UserRound size={18} />
              Profile
            </button>
          )}

        </nav>

        {/* =========================
            LOGOUT
        ========================== */}

        <button
          className="logout-button"
          onClick={logout}
        >
          <LogOut size={18} />
          Logout
        </button>

      </aside>
    </>
  );
}

export default Sidebar;