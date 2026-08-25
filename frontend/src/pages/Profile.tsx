import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import {
  ArrowLeft,
  Eye,
  EyeOff,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Save,
  UserRound,
  X,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import Sidebar from "../components/Sidebar";
import { getToken, removeToken } from "../services/authService";

const API_URL = "http://localhost:8000";

type ProfileData = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  city: string;
  age: string;
  type: "admin" | "client";
  password: string;
};

function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<ProfileData>({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    city: "",
    age: "",
    type: "client",
    password: "",
  });

  // Keeps the original values in case Cancel is pressed
  const [originalProfile, setOriginalProfile] =
    useState<ProfileData | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editing, setEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  /*
   * ============================
   * LOAD PROFILE
   * ============================
   */

  useEffect(() => {
    async function loadProfile() {
      const token = getToken();

      if (!token) {
        navigate("/login");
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
            "Unable to load profile."
          );
        }

        const data = await response.json();

        const loadedProfile: ProfileData = {
          first_name: data.first_name,
          last_name: data.last_name,
          email: data.email,
          phone: data.phone,
          city: data.city,
          age: String(data.age),
          type: data.type,
          password: "",
        };

        setProfile(loadedProfile);
        setOriginalProfile(loadedProfile);
      } catch {
        removeToken();
        navigate("/login");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [navigate]);

  /*
   * ============================
   * START EDITING
   * ============================
   */

  function startEditing() {
    setOriginalProfile({
      ...profile,
    });

    setEditing(true);
  }

  /*
   * ============================
   * CANCEL EDITING
   * ============================
   */

  function cancelEditing() {
    if (originalProfile) {
      setProfile({
        ...originalProfile,
      });
    }

    setEditing(false);
    setShowPassword(false);
  }

  /*
   * ============================
   * INPUT CHANGE
   * ============================
   */

  function handleChange(
    e: ChangeEvent<HTMLInputElement>
  ) {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  }

  /*
   * ============================
   * SAVE PROFILE
   * ============================
   */

  async function handleSubmit(
    e: FormEvent
  ) {
    e.preventDefault();

    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    setSaving(true);

    try {
      const body: Record<string, unknown> = {
        first_name: profile.first_name,
        last_name: profile.last_name,
        email: profile.email,
        phone: profile.phone,
        city: profile.city,
        age: Number(profile.age),
      };

      if (profile.password.trim()) {
        body.password = profile.password;
      }

      const response = await fetch(
        `${API_URL}/users/me`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(body),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail ||
            "Unable to update your profile."
        );
      }

      const updatedProfile: ProfileData = {
        ...profile,
        password: "",
      };

      setProfile(updatedProfile);
      setOriginalProfile(updatedProfile);

      setEditing(false);
      setShowPassword(false);

      await Swal.fire({
        title: "Profile updated",
        text: "Your information has been saved successfully.",
        icon: "success",
        background: "#063467",
        color: "#ffffff",
        confirmButtonColor: "#58c0db",
      });
    } catch (error) {
      Swal.fire({
        title: "Something went wrong",
        text:
          error instanceof Error
            ? error.message
            : "Unable to update your profile.",
        icon: "error",
        background: "#063467",
        color: "#ffffff",
        confirmButtonColor: "#58c0db",
      });
    } finally {
      setSaving(false);
    }
  }

  /*
   * ============================
   * LOADING
   * ============================
   */

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-content">
          <div className="loading-brand">
            KINDA
          </div>

          <p>
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  /*
   * ============================
   * PROFILE
   * ============================
   */

  return (
    <div className="app-shell">

      <Sidebar />

      <main className="dashboard profile-page">

        {/* HEADER */}

        <header className="page-heading profile-heading">

          <div>

            <span className="eyebrow">
              MY PROFILE
            </span>

            <h1>
              Your <em>space.</em>
            </h1>

            <p>
              Manage your personal information
              and account details.
            </p>

          </div>

          {/* EDIT BUTTON */}

          {!editing && (
            <button
              className="profile-edit-button"
              onClick={startEditing}
            >
              <Pencil size={16} />
              Edit profile
            </button>
          )}

        </header>

        {/* PROFILE */}

        <section className="profile-workspace">

          <div className="profile-card">

            {/* PROFILE INTRO */}

            <div className="profile-intro">

              <div className="profile-avatar">
                <UserRound size={30} />
              </div>

              <div className="profile-identity">

                <span className="profile-role">
                  {profile.type}
                </span>

                <h2>
                  {profile.first_name}{" "}
                  {profile.last_name}
                </h2>

                <p>
                  {profile.email}
                </p>

              </div>

            </div>

            {/* PROFILE DETAILS */}

            <form
              className="profile-details"
              onSubmit={handleSubmit}
            >

              {/* FIRST NAME */}

              <div
                className={`profile-detail ${
                  editing
                    ? "profile-detail-editing"
                    : ""
                }`}
              >

                <div className="profile-detail-icon">
                  <UserRound size={17} />
                </div>

                <div className="profile-detail-content">

                  <span>
                    FIRST NAME
                  </span>

                  {editing ? (
                    <input
                      name="first_name"
                      value={profile.first_name}
                      onChange={handleChange}
                      required
                      autoFocus
                    />
                  ) : (
                    <strong>
                      {profile.first_name}
                    </strong>
                  )}

                </div>

              </div>

              {/* LAST NAME */}

              <div
                className={`profile-detail ${
                  editing
                    ? "profile-detail-editing"
                    : ""
                }`}
              >

                <div className="profile-detail-icon">
                  <UserRound size={17} />
                </div>

                <div className="profile-detail-content">

                  <span>
                    LAST NAME
                  </span>

                  {editing ? (
                    <input
                      name="last_name"
                      value={profile.last_name}
                      onChange={handleChange}
                      required
                    />
                  ) : (
                    <strong>
                      {profile.last_name}
                    </strong>
                  )}

                </div>

              </div>

              {/* EMAIL */}

              <div
                className={`profile-detail ${
                  editing
                    ? "profile-detail-editing"
                    : ""
                }`}
              >

                <div className="profile-detail-icon">
                  <Mail size={17} />
                </div>

                <div className="profile-detail-content">

                  <span>
                    EMAIL
                  </span>

                  {editing ? (
                    <input
                      type="email"
                      name="email"
                      value={profile.email}
                      onChange={handleChange}
                      required
                    />
                  ) : (
                    <strong>
                      {profile.email}
                    </strong>
                  )}

                </div>

              </div>

              {/* PHONE */}

              <div
                className={`profile-detail ${
                  editing
                    ? "profile-detail-editing"
                    : ""
                }`}
              >

                <div className="profile-detail-icon">
                  <Phone size={17} />
                </div>

                <div className="profile-detail-content">

                  <span>
                    PHONE
                  </span>

                  {editing ? (
                    <input
                      name="phone"
                      value={profile.phone}
                      onChange={handleChange}
                      required
                    />
                  ) : (
                    <strong>
                      {profile.phone || "—"}
                    </strong>
                  )}

                </div>

              </div>

              {/* CITY */}

              <div
                className={`profile-detail ${
                  editing
                    ? "profile-detail-editing"
                    : ""
                }`}
              >

                <div className="profile-detail-icon">
                  <MapPin size={17} />
                </div>

                <div className="profile-detail-content">

                  <span>
                    CITY
                  </span>

                  {editing ? (
                    <input
                      name="city"
                      value={profile.city}
                      onChange={handleChange}
                      required
                    />
                  ) : (
                    <strong>
                      {profile.city || "—"}
                    </strong>
                  )}

                </div>

              </div>

              {/* AGE */}

              <div
                className={`profile-detail ${
                  editing
                    ? "profile-detail-editing"
                    : ""
                }`}
              >

                <div className="profile-detail-icon">
                  <UserRound size={17} />
                </div>

                <div className="profile-detail-content">

                  <span>
                    AGE
                  </span>

                  {editing ? (
                    <input
                      type="number"
                      name="age"
                      min="13"
                      max="120"
                      value={profile.age}
                      onChange={handleChange}
                      required
                    />
                  ) : (
                    <strong>
                      {profile.age}
                    </strong>
                  )}

                </div>

              </div>

              {/* ROLE */}

              <div className="profile-detail">

                <div className="profile-detail-icon">
                  <UserRound size={17} />
                </div>

                <div className="profile-detail-content">

                  <span>
                    ROLE
                  </span>

                  <strong className="profile-role-value">
                    {profile.type}
                  </strong>

                </div>

              </div>

              {/* PASSWORD */}

              {editing && (
                <div className="profile-detail profile-detail-editing">

                  <div className="profile-detail-icon">
                    <UserRound size={17} />
                  </div>

                  <div className="profile-detail-content">

                    <span>
                      NEW PASSWORD
                    </span>

                    <div className="profile-password-input">

                      <input
                        type={
                          showPassword
                            ? "text"
                            : "password"
                        }
                        name="password"
                        value={profile.password}
                        onChange={handleChange}
                        placeholder="Leave blank to keep current"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowPassword(
                            !showPassword
                          )
                        }
                      >
                        {showPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>

                    </div>

                  </div>

                </div>
              )}

              {/* EDIT ACTIONS */}

              {editing && (
                <div className="profile-edit-actions">

                  <button
                    type="button"
                    className="profile-cancel-button"
                    onClick={cancelEditing}
                    disabled={saving}
                  >
                    <X size={16} />
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="profile-save-button"
                    disabled={saving}
                  >
                    <Save size={16} />

                    {saving
                      ? "Saving..."
                      : "Save changes"}
                  </button>

                </div>
              )}

            </form>

          </div>

        </section>

      </main>

    </div>
  );
}

export default Profile;