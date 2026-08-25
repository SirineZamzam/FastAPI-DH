import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import {
  X,
  Eye,
  EyeOff,
  Save,
  UserPlus,
} from "lucide-react";

import Swal from "sweetalert2";

import { getToken } from "../services/authService";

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

type UserFormData = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  city: string;
  age: string;
  type: "admin" | "client";
  password: string;
};

type UserFormProps = {
  user?: AdminUser | null;
  onClose: () => void;
  onSaved: () => void;
};

const emptyForm: UserFormData = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  city: "",
  age: "",
  type: "client",
  password: "",
};

function UserForm({
  user = null,
  onClose,
  onSaved,
}: UserFormProps) {
  const isEdit = Boolean(user);

  const [formData, setFormData] =
    useState<UserFormData>(emptyForm);

  const [showPassword, setShowPassword] =
    useState(false);

  const [saving, setSaving] = useState(false);

  /*
   * ============================
   * LOAD FORM DATA
   * ============================
   */

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name ?? "",
        last_name: user.last_name ?? "",
        email: user.email ?? "",
        phone: user.phone ?? "",
        city: user.city ?? "",
        age:
          user.age !== null &&
          user.age !== undefined
            ? String(user.age)
            : "",
        type: user.type ?? "client",
        password: "",
      });
    } else {
      setFormData({ ...emptyForm });
    }

    setShowPassword(false);
  }, [user]);

  /*
   * ============================
   * HANDLE INPUT CHANGES
   * ============================
   */

  function handleChange(
    e: ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  /*
   * ============================
   * CLOSE WHEN CLICKING OVERLAY
   * ============================
   */

  function handleOverlayMouseDown(
    e: React.MouseEvent<HTMLDivElement>
  ) {
    if (
      e.target === e.currentTarget &&
      !saving
    ) {
      onClose();
    }
  }

  /*
   * ============================
   * ESCAPE KEY
   * ============================
   */

  function handleKeyDown(
    e: React.KeyboardEvent<HTMLDivElement>
  ) {
    if (e.key === "Escape" && !saving) {
      onClose();
    }
  }

  /*
   * ============================
   * SUCCESS ALERT
   * ============================
   */

  function showSuccessAlert() {
    Swal.fire({
      title: isEdit
        ? "User updated"
        : "User created",

      text: isEdit
        ? "The user information has been updated successfully."
        : "The new user has been created successfully.",

      icon: "success",

      background: "#063467",
      color: "#ffffff",

      confirmButtonColor: "#58c0db",

      customClass: {
        popup: "kinda-alert",
        title: "kinda-alert-title",
        htmlContainer: "kinda-alert-text",
      },

      /*
       * Extra protection against the sidebar/modal
       * stacking above SweetAlert.
       */
      didOpen: () => {
        const container =
          Swal.getContainer();

        if (container) {
          container.style.zIndex = "999999";
        }
      },
    });
  }

  /*
   * ============================
   * ERROR ALERT
   * ============================
   */

  function showErrorAlert(message: string) {
    Swal.fire({
      title: "Something went wrong",

      text: message,

      icon: "error",

      background: "#063467",
      color: "#ffffff",

      confirmButtonColor: "#58c0db",

      customClass: {
        popup: "kinda-alert",
        title: "kinda-alert-title",
        htmlContainer: "kinda-alert-text",
      },

      didOpen: () => {
        const container =
          Swal.getContainer();

        if (container) {
          container.style.zIndex = "999999";
        }
      },
    });
  }

  /*
   * ============================
   * SUBMIT
   * ============================
   */

  async function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    const token = getToken();

    if (!token) {
      onClose();
      return;
    }

    setSaving(true);

    try {
      /*
       * ============================
       * REQUEST BODY
       * ============================
       */

      const body: Record<string, unknown> = {
        first_name:
          formData.first_name.trim(),

        last_name:
          formData.last_name.trim(),

        email:
          formData.email.trim(),

        phone:
          formData.phone.trim(),

        city:
          formData.city
            .trim()
            .toLowerCase(),

        age: Number(formData.age),

        type: formData.type,
      };

      /*
       * Password:
       *
       * CREATE -> required
       *
       * EDIT -> only send if changed
       */

      if (formData.password.trim()) {
        body.password =
          formData.password.trim();
      }

      /*
       * ============================
       * URL
       * ============================
       */

      const url = isEdit
        ? `${API_URL}/users/${user!.id}`
        : `${API_URL}/users`;

      /*
       * ============================
       * API REQUEST
       * ============================
       */

      const response = await fetch(url, {
        method: isEdit
          ? "PUT"
          : "POST",

        headers: {
          "Content-Type":
            "application/json",

          Authorization:
            `Bearer ${token}`,
        },

        body: JSON.stringify(body),
      });

      /*
       * ============================
       * RESPONSE
       * ============================
       */

      let result: any = null;

      try {
        result = await response.json();
      } catch {
        result = null;
      }

      /*
       * ============================
       * API ERROR
       * ============================
       */

      if (!response.ok) {
        throw new Error(
          result?.detail ||
            "Something went wrong while saving the user."
        );
      }

      /*
       * ============================
       * IMPORTANT SUCCESS FLOW
       * ============================
       *
       * CLOSE THE FORM FIRST.
       *
       * This removes the UserForm overlay
       * before SweetAlert appears.
       */

      onClose();

      /*
       * Refresh the users table.
       */

      onSaved();

      /*
       * Give React one moment to remove
       * the UserForm from the DOM.
       *
       * Then show SweetAlert.
       */

      setTimeout(() => {
        showSuccessAlert();
      }, 100);

    } catch (error) {
      /*
       * ============================
       * ERROR
       * ============================
       */

      showErrorAlert(
        error instanceof Error
          ? error.message
          : "Unable to save the user."
      );

    } finally {
      setSaving(false);
    }
  }

  /*
   * ============================
   * UI
   * ============================
   */

  return (
    <div
      className="user-form-overlay"
      onMouseDown={handleOverlayMouseDown}
      onKeyDown={handleKeyDown}
      tabIndex={-1}
    >
      <section
        className="user-form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-form-title"
        onMouseDown={(e) =>
          e.stopPropagation()
        }
      >

        {/* HEADER */}

        <div className="user-form-modal-header">

          <div>

            <span className="eyebrow">
              {isEdit
                ? "EDIT USER"
                : "NEW USER"}
            </span>

            <h1 id="user-form-title">

              {isEdit ? (
                <>
                  Shape their{" "}
                  <em>profile.</em>
                </>
              ) : (
                <>
                  Create a{" "}
                  <em>person.</em>
                </>
              )}

            </h1>

            <p>
              {isEdit
                ? "Update account information and access."
                : "Add a new account to your KINDA workspace."}
            </p>

          </div>

          <button
            type="button"
            className="user-form-close"
            onClick={onClose}
            disabled={saving}
            aria-label="Close form"
          >
            <X size={20} />
          </button>

        </div>

        {/* FORM */}

        <form
          className="user-form"
          onSubmit={handleSubmit}
        >

          <div className="form-field-grid">

            {/* FIRST NAME */}

            <label>

              <span>
                FIRST NAME
              </span>

              <input
                name="first_name"
                value={
                  formData.first_name
                }
                onChange={handleChange}
                required
                placeholder="First name"
                autoComplete="given-name"
              />

            </label>

            {/* LAST NAME */}

            <label>

              <span>
                LAST NAME
              </span>

              <input
                name="last_name"
                value={
                  formData.last_name
                }
                onChange={handleChange}
                required
                placeholder="Last name"
                autoComplete="family-name"
              />

            </label>

            {/* EMAIL */}

            <label>

              <span>
                EMAIL
              </span>

              <input
                type="email"
                name="email"
                value={
                  formData.email
                }
                onChange={handleChange}
                required
                placeholder="email@example.com"
                autoComplete="email"
              />

            </label>

            {/* PHONE */}

            <label>

              <span>
                PHONE
              </span>

              <input
                name="phone"
                value={
                  formData.phone
                }
                onChange={handleChange}
                required
                placeholder="+961..."
                autoComplete="tel"
              />

            </label>

            {/* CITY */}

            <label>

              <span>
                CITY
              </span>

              <input
                name="city"
                value={
                  formData.city
                }
                onChange={handleChange}
                required
                placeholder="Beirut"
                autoComplete="address-level2"
              />

            </label>

            {/* AGE */}

            <label>

              <span>
                AGE
              </span>

              <input
                type="number"
                name="age"
                value={
                  formData.age
                }
                onChange={handleChange}
                min="13"
                max="120"
                required
                placeholder="Age"
              />

            </label>

            {/* ROLE */}

            <label>

              <span>
                ROLE
              </span>

              <select
                name="type"
                value={
                  formData.type
                }
                onChange={handleChange}
              >

                <option value="client">
                  Client
                </option>

                <option value="admin">
                  Admin
                </option>

              </select>

            </label>

            {/* PASSWORD */}

            <label>

              <span>
                PASSWORD
              </span>

              <div className="form-password">

                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  name="password"
                  value={
                    formData.password
                  }
                  onChange={handleChange}
                  required={!isEdit}
                  placeholder={
                    isEdit
                      ? "Leave blank to keep current"
                      : "Create password"
                  }
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      (previous) =>
                        !previous
                    )
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >

                  {showPassword ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}

                </button>

              </div>

            </label>

          </div>

          {/* ACTIONS */}

          <div className="user-form-actions">

            <button
              type="button"
              className="cancel-form"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-user-button"
              disabled={saving}
            >

              {isEdit ? (
                <Save size={17} />
              ) : (
                <UserPlus size={17} />
              )}

              {saving
                ? "Saving..."
                : isEdit
                ? "Save changes"
                : "Create user"}

            </button>

          </div>

        </form>

      </section>
    </div>
  );
}

export default UserForm;