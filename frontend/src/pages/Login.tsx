import { useState } from "react";
import type { FormEvent } from "react";

import logo from "../assets/kinda_symbol.png";

import FormInput from "../components/FormInput";
import PasswordInput from "../components/PasswordInput";

import { loginSchema } from "../validation/loginValidation";

import {
  loginUser,
  saveToken,
  getToken,
} from "../services/authService";

function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setErrors({
      ...errors,
      [e.target.name]: undefined,
    });

    setServerError("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    setErrors({});
    setServerError("");

    const validationResult =
      loginSchema.safeParse(formData);

    if (!validationResult.success) {
      const fieldErrors: {
        email?: string;
        password?: string;
      } = {};

      validationResult.error.issues.forEach(
        (issue) => {
          const field =
            issue.path[0] as
              | "email"
              | "password";

          if (!fieldErrors[field]) {
            fieldErrors[field] =
              issue.message;
          }
        }
      );

      setErrors(fieldErrors);

      return;
    }

    setLoading(true);

    try {
      // ==========================================
      // LOGIN
      // ==========================================

      const result = await loginUser(formData);

      // Save JWT
      saveToken(result.access_token);

      // ==========================================
      // GET LOGGED-IN USER
      // ==========================================

      const token = getToken();

      if (!token) {
        throw new Error(
          "Unable to save authentication token."
        );
      }

      const response = await fetch(
        "http://localhost:8000/users/me",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          "Unable to load your account information."
        );
      }

      const user = await response.json();

      // ==========================================
      // ROLE-BASED REDIRECT
      // ==========================================

      if (user.type === "admin") {
        window.location.href = "/admin";
      } else if (user.type === "client") {
        window.location.href = "/profile";
      } else {
        throw new Error(
          "Unknown account type."
        );
      }
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">

      {/* =====================================================
          LEFT — LOGIN FORM
          ===================================================== */}

      <section className="login-panel">

        <div className="login-form-container">

          <div className="form-header">

            <div>
              <p className="form-kicker">
                WELCOME BACK
              </p>

              <h2>
                Sign in to KINDA.
              </h2>
            </div>

          </div>

          {/* Server error */}

          {serverError && (
            <div className="form-message error">

              <span className="error-icon">
                i
              </span>

              <span>
                {serverError}
              </span>

            </div>
          )}

          <form onSubmit={handleSubmit}>

            <FormInput
              id="email"
              label="Email address"
              type="email"
              placeholder="sirine@example.com"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              required
            />

            <PasswordInput
              id="password"
              label="Password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
            />

            <div className="login-actions">

              <button
                type="submit"
                className="register-button"
                disabled={loading}
              >
                {loading
                  ? "Signing in..."
                  : "Sign in"}

                <span>↗</span>
              </button>

            </div>

          </form>

          <div className="login-footer">

            <span>
              Don't have a KINDA profile?
            </span>

            <a href="/register">
              Create one →
            </a>

          </div>

        </div>

      </section>

      {/* =====================================================
          RIGHT — OCEAN / BRAND
          ===================================================== */}

      <section className="login-intro">

        <div className="brand">

          <img
            src={logo}
            alt="KINDA Symbol"
          />

          <span>
            KINDA
          </span>

        </div>

        <div className="login-intro-content">

          <p className="eyebrow">
            YOUR SPACE AWAITS
          </p>

          <h1>
            Welcome
            <br />
            <em>back.</em>
          </h1>

          <p className="intro-text">
            Sign in to continue to your KINDA
            profile and keep everything that
            matters in one secure place.
          </p>

        </div>

        <div className="intro-footer">

          <span>
            New to KINDA?
          </span>

          <a href="/register">
            Create your profile →
          </a>

        </div>

      </section>

    </main>
  );
}

export default Login;