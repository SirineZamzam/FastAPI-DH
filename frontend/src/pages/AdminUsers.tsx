import { useEffect, useState } from "react";
import {
  UserPlus,
  Search,
  SlidersHorizontal,
  X,
  Pencil,
  Trash2,
  Users,
  Phone,
  Mail,
  MapPin,
  Sparkles,
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import {
  getToken,
  removeToken,
} from "../services/authService";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { getCurrentUser } from "../services/userService";
import type { User } from "../services/userService";
import UserForm from "./UserForm";

const API_URL = "http://localhost:8000";

export type AdminUser = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  city: string;
  age: number;
  type: "admin" | "client";
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
};

type UserResponse = {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  users: AdminUser[];
};

function AdminUsers() {
  const navigate = useNavigate();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [currentUser, setCurrentUser] =
    useState<User | null>(null);

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [city, setCity] = useState("");
  const [age, setAge] = useState("");

  const [cities, setCities] = useState<string[]>([]);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);

  const [showFilters, setShowFilters] = useState(false);

  // AI summary loading state
  const [aiLoadingUserId, setAiLoadingUserId] =
    useState<number | null>(null);

  // Popup state
  const [showUserForm, setShowUserForm] =
    useState(false);

  const [selectedUser, setSelectedUser] =
    useState<AdminUser | null>(null);

  /*
   * -------------------------------------------------------
   * LOAD CURRENT USER
   * -------------------------------------------------------
   */

  useEffect(() => {
    async function loadCurrentUser() {
      const token = getToken();

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const user = await getCurrentUser();

        setCurrentUser(user);
      } catch (error) {
        console.error(
          "Unable to load current user:",
          error
        );

        removeToken();
        navigate("/login");
      }
    }

    loadCurrentUser();
  }, [navigate]);

  /*
   * -------------------------------------------------------
   * LOAD USERS
   * -------------------------------------------------------
   */

  async function loadUsers() {
    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    setLoading(true);

    try {
      const params = new URLSearchParams();

      params.set("page", String(page));
      params.set("limit", "8");

      // Search
      if (search.trim()) {
        params.set(
          "first_name",
          search.trim()
        );
      }

      // Role
      if (role) {
        params.set("type", role);
      }

      // City
      if (city) {
        params.set("city", city);
      }

      // Age
      if (age.trim()) {
        const numericAge = Number(age);

        if (
          !Number.isNaN(numericAge) &&
          numericAge >= 13 &&
          numericAge <= 120
        ) {
          params.set(
            "age",
            String(numericAge)
          );
        }
      }

      const response = await fetch(
        `${API_URL}/users?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const errorData =
          await response.json().catch(() => null);

        throw new Error(
          errorData?.detail ||
            `Unable to load users (${response.status}).`
        );
      }

      const data: UserResponse =
        await response.json();

      /*
       * Hide the currently logged-in user.
       */
      const visibleUsers = currentUser
        ? data.users.filter(
            (user) =>
              user.id !== currentUser.id
          )
        : data.users;

      setUsers(visibleUsers);

      /*
       * Build city list.
       */
      setCities((previousCities) => {
        const allCities = [
          ...previousCities,
          ...data.users
            .map((user) =>
              user.city
                ?.trim()
                .toLowerCase()
            )
            .filter(Boolean),
        ];

        return Array.from(
          new Set(allCities)
        ).sort();
      });

      setTotalPages(data.total_pages);

      /*
       * Since the backend total includes the logged-in
       * admin, calculate the visible total.
       */
      const visibleTotal =
        currentUser
          ? data.users.filter(
              (user) =>
                user.id !== currentUser.id
            ).length
          : data.users.length;

      setTotalUsers(visibleTotal);
    } catch (error) {
      console.error(
        "Unable to load users:",
        error
      );

      /*
       * IMPORTANT:
       * Only redirect if the token is actually gone.
       */
      if (!getToken()) {
        navigate("/login");
      }

      setUsers([]);
      setTotalPages(0);
      setTotalUsers(0);
    } finally {
      setLoading(false);
    }
  }

  /*
   * -------------------------------------------------------
   * LOAD USERS WHEN FILTERS / PAGE / USER CHANGES
   * -------------------------------------------------------
   */

  useEffect(() => {
    if (currentUser !== null) {
      loadUsers();
    }
  }, [
    page,
    role,
    city,
    age,
    currentUser,
  ]);

  /*
   * -------------------------------------------------------
   * LIVE SEARCH
   * -------------------------------------------------------
   */

  useEffect(() => {
    if (currentUser === null) return;

    const timer = setTimeout(() => {
      setPage(1);
      loadUsers();
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  /*
   * -------------------------------------------------------
   * CREATE USER
   * -------------------------------------------------------
   */

  function openCreateUser() {
    setSelectedUser(null);
    setShowUserForm(true);
  }

  /*
   * -------------------------------------------------------
   * EDIT USER
   * -------------------------------------------------------
   */

  function editUser(user: AdminUser) {
    /*
     * IMPORTANT:
     * We pass the COMPLETE user object to UserForm.
     * This is why the edit fields will now be filled.
     */
    setSelectedUser(user);
    setShowUserForm(true);
  }

  /*
   * -------------------------------------------------------
   * CLOSE USER FORM
   * -------------------------------------------------------
   */

  function closeUserForm() {
    setShowUserForm(false);
    setSelectedUser(null);
  }

  /*
   * -------------------------------------------------------
   * USER SAVED
   * -------------------------------------------------------
   */

  function handleUserSaved() {
    /*
     * Reload the table after create/update.
     */
    loadUsers();
  }

  /*
   * -------------------------------------------------------
   * FILTER ACTIONS
   * -------------------------------------------------------
   */

  function applyFilters() {
    setPage(1);
    setShowFilters(false);

    /*
     * No manual loadUsers here.
     * Changing the state above triggers the useEffect.
     */
  }

  function clearFilters() {
    setSearch("");
    setRole("");
    setCity("");
    setAge("");
    setPage(1);
    setShowFilters(false);
  }

  /*
   * -------------------------------------------------------
   * DELETE USER
   * -------------------------------------------------------
   */

  async function deleteUser(id: number) {
    const result = await Swal.fire({
      title: "Remove this person?",
      text: "Their account will be deactivated and removed from the active users list.",
      icon: "warning",
      background: "#063467",
      color: "#ffffff",
      showCancelButton: true,
      confirmButtonText: "Yes, remove",
      cancelButtonText: "Keep them",
      confirmButtonColor: "#58c0db",
      cancelButtonColor: "#166da6",
      buttonsStyling: true,
      customClass: {
        popup: "kinda-alert",
        title: "kinda-alert-title",
        htmlContainer: "kinda-alert-text",
      },
    });

    if (!result.isConfirmed) {
      return;
    }

    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/users/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data =
        await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.detail ||
            "Unable to delete this user."
        );
      }

      await Swal.fire({
        title: "Person removed",
        text: "The account is no longer active.",
        icon: "success",
        background: "#063467",
        color: "#ffffff",
        confirmButtonColor: "#58c0db",
        timer: 1800,
        showConfirmButton: false,
      });

      loadUsers();
    } catch (error) {
      Swal.fire({
        title: "Couldn't remove user",
        text:
          error instanceof Error
            ? error.message
            : "Something went wrong.",
        icon: "error",
        background: "#063467",
        color: "#ffffff",
        confirmButtonColor: "#58c0db",
      });
    }
  }

  /*
   * -------------------------------------------------------
   * AI USER SUMMARY
   * -------------------------------------------------------
   */

  async function generateAISummary(user: AdminUser) {
    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    /*
     * Prevent multiple AI requests at the same time.
     */
    if (aiLoadingUserId !== null) {
      return;
    }

    setAiLoadingUserId(user.id);

    try {
      const response = await fetch(
        `${API_URL}/users/${user.id}/ai-summary`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data =
        await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.detail ||
            "Unable to generate the AI summary."
        );
      }

      if (
        !data?.summary ||
        typeof data.summary !== "string"
      ) {
        throw new Error(
          "The AI returned an invalid response."
        );
      }

      await Swal.fire({
        title: "AI Profile Summary",
        html: `
          <div class="kinda-ai-summary">
            <div class="kinda-ai-user">
              ${user.first_name} ${user.last_name}
            </div>

            <p>${data.summary}</p>
          </div>
        `,
        icon: "success",
        background: "#063467",
        color: "#ffffff",
        confirmButtonText: "Done",
        confirmButtonColor: "#58c0db",
        customClass: {
          popup: "kinda-alert",
          title: "kinda-alert-title",
          htmlContainer: "kinda-alert-text",
        },
      });
    } catch (error) {
      console.error(
        "Unable to generate AI summary:",
        error
      );

      await Swal.fire({
        title: "AI summary unavailable",
        text:
          error instanceof Error
            ? error.message
            : "The AI service is currently unavailable. Please try again later.",
        icon: "error",
        background: "#063467",
        color: "#ffffff",
        confirmButtonColor: "#58c0db",
        customClass: {
          popup: "kinda-alert",
          title: "kinda-alert-title",
          htmlContainer: "kinda-alert-text",
        },
      });
    } finally {
      setAiLoadingUserId(null);
    }
  }

  /*
   * -------------------------------------------------------
   * FILTER STATE
   * -------------------------------------------------------
   */

  const hasFilters =
    search.trim() !== "" ||
    role !== "" ||
    city !== "" ||
    age.trim() !== "";

  return (
    <>
      <div className="app-shell">
        <Sidebar />

        <main className="dashboard users-page">
          {/* PAGE HEADER */}

          <header className="page-heading">
            <div>
              <span className="eyebrow">
                USER MANAGEMENT
              </span>

              <h1>
                Your <em>people.</em>
              </h1>

              <p>
                Manage accounts, roles and access
                across KINDA.
              </p>
            </div>

            {/* CREATE USER */}

            <button
              className="create-user-icon"
              title="Create User"
              onClick={openCreateUser}
              type="button"
            >
              <UserPlus size={20} />

              <span className="plus-badge">
                +
              </span>
            </button>
          </header>

          {/* WORKSPACE */}

          <section className="user-workspace">
            {/* SEARCH + FILTER */}

            <div className="user-toolbar">
              <div className="user-search">
                <Search size={17} />

                <input
                  placeholder="Search by first name..."
                  value={search}
                  onChange={(e) => {
                    setSearch(
                      e.target.value
                    );
                    setPage(1);
                  }}
                />

                {search && (
                  <button
                    type="button"
                    className="clear-search"
                    onClick={() => {
                      setSearch("");
                      setPage(1);
                    }}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <button
                type="button"
                className={`filter-button ${
                  hasFilters
                    ? "filter-active"
                    : ""
                }`}
                onClick={() =>
                  setShowFilters(
                    !showFilters
                  )
                }
              >
                <SlidersHorizontal
                  size={17}
                />

                Filters

                {hasFilters && (
                  <span className="filter-dot" />
                )}
              </button>
            </div>

            {/* FILTER PANEL */}

            {showFilters && (
              <div className="filters-panel">
                <div className="filter-heading">
                  <div>
                    <span>
                      REFINE RESULTS
                    </span>

                    <h3>
                      Find exactly who
                      you need.
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setShowFilters(
                        false
                      )
                    }
                    className="close-filter"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="filters-grid">
                  {/* ROLE */}

                  <label>
                    <span>ROLE</span>

                    <select
                      value={role}
                      onChange={(e) =>
                        setRole(
                          e.target.value
                        )
                      }
                    >
                      <option value="">
                        All roles
                      </option>

                      <option value="admin">
                        Admin
                      </option>

                      <option value="client">
                        Client
                      </option>
                    </select>
                  </label>

                  {/* CITY */}

                  <label>
                    <span>CITY</span>

                    <select
                      value={city}
                      onChange={(e) =>
                        setCity(
                          e.target.value
                        )
                      }
                    >
                      <option value="">
                        All cities
                      </option>

                      {cities.map(
                        (cityName) => (
                          <option
                            key={
                              cityName
                            }
                            value={
                              cityName
                            }
                          >
                            {cityName
                              .charAt(0)
                              .toUpperCase() +
                              cityName.slice(
                                1
                              )}
                          </option>
                        )
                      )}
                    </select>
                  </label>

                  {/* AGE */}

                  <label>
                    <span>AGE</span>

                    <input
                      type="number"
                      min="13"
                      max="120"
                      value={age}
                      placeholder="Enter age"
                      onChange={(e) =>
                        setAge(
                          e.target.value
                        )
                      }
                    />
                  </label>
                </div>

                <div className="filter-actions">
                  <button
                    type="button"
                    className="clear-button"
                    onClick={
                      clearFilters
                    }
                  >
                    Clear filters
                  </button>

                  <button
                    type="button"
                    className="apply-button"
                    onClick={
                      applyFilters
                    }
                  >
                    Apply filters
                  </button>
                </div>
              </div>
            )}

            {/* META */}

            <div className="users-meta">
              <div>
                <strong>
                  {totalUsers}
                </strong>

                <span>
                  {" "}
                  active users
                </span>
              </div>
            </div>

            {/* USERS */}

            {loading ? (
              <div className="users-loading">
                <div className="loading-ring" />

                <p>
                  Loading your people...
                </p>
              </div>
            ) : users.length === 0 ? (
              <div className="users-empty">
                <Users size={30} />

                <h2>
                  No users found
                </h2>

                <p>
                  Try changing your
                  filters.
                </p>
              </div>
            ) : (
              <div className="user-list">
                {users.map((user) => (
                  <article
                    className="user-card"
                    key={user.id}
                  >
                    {/* AVATAR */}

                    <div className="user-avatar">
                      {user.first_name?.[0]}
                      {user.last_name?.[0]}
                    </div>

                    {/* MAIN */}

                    <div className="user-main">
                      <div className="user-name">
                        <h3>
                          {user.first_name}{" "}
                          {user.last_name}
                        </h3>

                        <span
                          className={`role-pill ${user.type}`}
                        >
                          {user.type}
                        </span>
                      </div>

                      <p>
                        <Mail size={13} />
                        {user.email}
                      </p>
                    </div>

                    {/* PHONE */}

                    <div className="user-detail">
                      <span>
                        <Phone size={12} />
                        PHONE
                      </span>

                      <strong>
                        {user.phone || "—"}
                      </strong>
                    </div>

                    {/* CITY */}

                    <div className="user-detail">
                      <span>
                        <MapPin size={12} />
                        CITY
                      </span>

                      <strong>
                        {user.city || "—"}
                      </strong>
                    </div>

                    {/* AGE */}

                    <div className="user-detail">
                      <span>AGE</span>

                      <strong>
                        {user.age}
                      </strong>
                    </div>

                    {/* ACTIONS */}

                    <div className="user-actions">
                      {/* AI SUMMARY */}

                      <button
                        type="button"
                        title="Generate AI summary"
                        onClick={() =>
                          generateAISummary(
                            user
                          )
                        }
                        disabled={
                          aiLoadingUserId !==
                            null
                        }
                        className={
                          aiLoadingUserId ===
                          user.id
                            ? "ai-loading"
                            : ""
                        }
                      >
                        {aiLoadingUserId ===
                        user.id ? (
                          <span className="ai-spinner" />
                        ) : (
                          <Sparkles
                            size={16}
                          />
                        )}
                      </button>

                      {/* EDIT */}

                      <button
                        type="button"
                        title="Edit user"
                        onClick={() =>
                          editUser(user)
                        }
                      >
                        <Pencil size={16} />
                      </button>

                      {/* DELETE */}

                      <button
                        type="button"
                        title="Delete user"
                        onClick={() =>
                          deleteUser(
                            user.id
                          )
                        }
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* PAGINATION */}

            {totalPages > 1 && (
              <div className="pagination">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() =>
                    setPage(page - 1)
                  }
                >
                  Previous
                </button>

                <span>
                  {page} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={
                    page === totalPages
                  }
                  onClick={() =>
                    setPage(page + 1)
                  }
                >
                  Next
                </button>
              </div>
            )}
          </section>
        </main>
      </div>

      {/* =====================================================
          USER FORM POPUP
          ===================================================== */}

      {showUserForm && (
        <UserForm
          user={selectedUser}
          onClose={closeUserForm}
          onSaved={handleUserSaved}
        />
      )}
    </>
  );
}

export default AdminUsers;