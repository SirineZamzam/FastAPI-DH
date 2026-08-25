export type RegisterFormData = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  city: string;
  age: string;
  password: string;
  confirm_password: string;
};

export type RegisterErrors = Partial<
  Record<keyof RegisterFormData, string>
>;

export function validateRegisterForm(
  data: RegisterFormData,
): RegisterErrors {
  const errors: RegisterErrors = {};

  if (!data.first_name.trim()) {
    errors.first_name = "First name cannot be empty.";
  } else if (data.first_name.trim().length > 50) {
    errors.first_name = "First name must be 50 characters or less.";
  }

  if (!data.last_name.trim()) {
    errors.last_name = "Last name cannot be empty.";
  } else if (data.last_name.trim().length > 50) {
    errors.last_name = "Last name must be 50 characters or less.";
  }

  if (!data.email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!data.phone.trim()) {
    errors.phone = "Phone number is required.";
  } else if (!/^\+?[0-9]{8,15}$/.test(data.phone.trim())) {
    errors.phone =
      "Phone number must contain 8-15 digits and may start with +.";
  }

  if (!data.city.trim()) {
    errors.city = "City cannot be empty.";
  } else if (data.city.trim().length > 100) {
    errors.city = "City must be 100 characters or less.";
  }

  if (!data.age) {
    errors.age = "Age is required.";
  } else {
    const age = Number(data.age);

    if (!Number.isInteger(age) || age < 13 || age > 120) {
      errors.age = "Age must be between 13 and 120.";
    }
  }

  if (!data.password) {
    errors.password = "Password is required.";
  } else if (data.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  } else if (data.password.length > 128) {
    errors.password = "Password must be 128 characters or less.";
  } else if (!/[A-Z]/.test(data.password)) {
    errors.password =
      "Password must contain at least one uppercase letter.";
  } else if (!/[0-9]/.test(data.password)) {
    errors.password =
      "Password must contain at least one number.";
  }

  if (!data.confirm_password) {
    errors.confirm_password = "Please confirm your password.";
  } else if (data.password !== data.confirm_password) {
    errors.confirm_password = "Passwords do not match.";
  }

  return errors;
}