import { useState } from "react";
import type { FormEvent } from "react";

import logo from "../assets/kinda_symbol.png";

import FormInput from "../components/FormInput";
import PasswordInput from "../components/PasswordInput";

import { registerUser } from "../services/authService";

import {
  validateRegisterForm,
  type RegisterErrors,
} from "../validation/registerValidation";

function Register() {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    city: "",
    age: "",
    password: "",
    confirm_password: "",
  });

  const [errors, setErrors] = useState<RegisterErrors>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    const fieldName = e.target.name as keyof RegisterErrors;

    if (errors[fieldName]) {
      setErrors({
        ...errors,
        [fieldName]: undefined,
      });
    }

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const validationErrors = validateRegisterForm(formData);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      await registerUser({
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        city: formData.city.trim(),
        age: Number(formData.age),
        password: formData.password,
      });

      setSuccess(
        "Your KINDA profile has been created successfully."
      );

      setErrors({});

      setFormData({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        city: "",
        age: "",
        password: "",
        confirm_password: "",
      });
    } catch (err: any) {
      if (err.status === 409) {
        setErrors({
          email: "An account with this email already exists.",
        });
      } else if (err.status === 422) {
        setError(
          "Some of your information is invalid. Please check the highlighted fields."
        );
      } else {
        setError(
          err.message ||
            "Something went wrong. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">

      {/* =====================================================
          LEFT — OCEAN / BRAND
          ===================================================== */}

      <section className="register-intro">

        <div className="brand">
          <img
            src={logo}
            alt="KINDA Symbol"
          />

          <span>KINDA</span>
        </div>

        <div className="intro-content">

          <p className="eyebrow">
            A place to begin
          </p>

          <h1>
            Make your
            <br />
            <em>first connection.</em>
          </h1>

          <p className="intro-text">
            Create your KINDA profile and keep
            your information in one secure place.
          </p>

        </div>

        <div className="intro-footer">
          <span>
            Already have an account?
          </span>

          <a href="/login">
            Sign in →
          </a>
        </div>

      </section>


      {/* =====================================================
          RIGHT — REGISTRATION FORM
          ===================================================== */}

      <section className="register-panel">

        <div className="form-header">

          <div>
            <p className="form-kicker">
              CREATE PROFILE
            </p>

            <h2>
              Welcome to KINDA.
            </h2>
          </div>


        </div>


        <form
          onSubmit={handleSubmit}
          noValidate
        >

          {/* General error */}

          {error && (
            <div className="form-message error">
              <span className="error-icon">
                i
              </span>

              <span>
                {error}
              </span>
            </div>
          )}


          {/* Success */}

          {success && (
            <div className="form-message success">
              {success}
            </div>
          )}


          {/* Name */}

          <div className="field-row">

            <FormInput
              id="first_name"
              label="First name"
              type="text"
              placeholder="sirine"
              value={formData.first_name}
              onChange={handleChange}
              error={errors.first_name}
              required
            />

            <FormInput
              id="last_name"
              label="Last name"
              type="text"
              placeholder="sz"
              value={formData.last_name}
              onChange={handleChange}
              error={errors.last_name}
              required
            />

          </div>


          {/* Email */}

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


          {/* Phone + Age */}

          <div className="field-row">

            <FormInput
              id="phone"
              label="Phone number"
              type="tel"
              placeholder="+96170123456"
              value={formData.phone}
              onChange={handleChange}
              error={errors.phone}
              required
            />

            <FormInput
              id="age"
              label="Age"
              type="number"
              placeholder="22"
              value={formData.age}
              onChange={handleChange}
              error={errors.age}
              required
              min="13"
              max="120"
            />

          </div>


          {/* City */}

          <FormInput
            id="city"
            label="City"
            type="text"
            placeholder="Beirut"
            value={formData.city}
            onChange={handleChange}
            error={errors.city}
            required
          />


          {/* Passwords */}

          <div className="field-row">

            <PasswordInput
              id="password"
              label="Password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
            />

            <PasswordInput
              id="confirm_password"
              label="Confirm password"
              placeholder="••••••••"
              value={formData.confirm_password}
              onChange={handleChange}
              error={errors.confirm_password}
            />

          </div>


          {/* Bottom */}

          <div className="form-bottom">

            <p>
              Your information is securely stored.
              Your password is never saved as
              plain text.
            </p>

            <button
              type="submit"
              className="register-button"
              disabled={loading}
            >
              {loading
                ? "Creating profile..."
                : "Create my profile"}

              <span>↗</span>
            </button>

          </div>

        </form>

      </section>

    </main>
  );
}

export default Register;