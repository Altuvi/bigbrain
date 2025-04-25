import { useState, useEffect } from "react";
import axios from "axios";
import { BACKEND_PORT } from "../backend.config.json";
import { useNavigate } from "react-router-dom";

function Register({ successJob, token }) {
  // Form state object
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  // Errors state object
  const [errors, setErrors] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const navigate = useNavigate();

  // If logged in navigate to dashboard instead
  useEffect(() => {
    if (token) {
      navigate("/dashboard");
    }
  }, [token, navigate]);

  // Function for field validation and setting errors
  const validateField = (field, value) => {
    switch (field) {
    case "name":
      return value.trim() ? "" : "Name is required";
    case "email":
      if (!value.trim()) return "Email is required";
      if (!value.includes("@")) return "Email must contain '@'";
      return "";
    case "password":
      return value.trim() ? "" : "Password is required";
    case "confirmPassword":
      if (!value.trim()) return "Confirm Password is required";
      if (value !== form.password) return "Passwords do not match";
      break;
    default:
      return "";
    }
  };

  // Update form based on user input
  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // Update erros based on user focus
  const handleBlur = (field) => {
    const errorMsg = validateField(field, form[field]);
    setErrors((prev) => ({ ...prev, [field]: errorMsg }));
  };

  // Call backend to register user
  const register = async () => {
    try {
      const response = await axios.post(
        `http://localhost:${BACKEND_PORT}/admin/auth/register`,
        { name: form.name, email: form.email, password: form.password }
      );
      const token = response.data.token;
      successJob(token, form.email);
    } catch (error) {
      console.log("Error: " + error.response.data.error);
      document.getElementById("register-error-modal")?.showModal();
    }
  };

  // Function to render inputs
  const renderInput = (field, type, label, placeholder) => {
    return (
      <div className="form-control mb-4">
        <label htmlFor={`register-${field}`} className="input">
          <span className="label">{label}</span>
          <input
            id={`register-${field}`}
            type={type}
            placeholder={placeholder}
            value={form[field]}
            onChange={(e) => handleChange(field, e.target.value)}
            onBlur={() => handleBlur(field)}
          />
        </label>
        {errors[field] && (
          <div className="text-sm text-error mt-1">{errors[field]}</div>
        )}
      </div>
    );
  };

  // Final check of form validation
  const isFormValid =
    Object.values(errors).every((err) => !err) &&
    Object.values(form).every((field) => field.trim());

  return (
    <>
      <h1 className="text-3xl font-bold m-5">Register</h1>
      <form
        className="w-full max-w-md ml-5"
        onSubmit={(e) => {
          e.preventDefault();
          register();
        }}
      >
        {renderInput("name", "text", "Name", "Clement")}
        {renderInput("email", "email", "Email", "clement@email.com")}
        {renderInput("password", "password", "Password", "")}
        {renderInput("confirmPassword", "password", "Confirm Password", "")}
        <br />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={!isFormValid}
        >
          Register
        </button>
      </form>

      {/* Error Modal */}
      <dialog id="register-error-modal" className="modal">
        <div className="modal-box">
          <h3 className="font-bold text-lg text-error">Register Failed</h3>
          <p className="py-4">
            Email address already registered. Please login instead.
          </p>
          <div className="modal-action">
            <form method="dialog">
              <button
                className="btn"
                onClick={() => {
                  navigate("/login");
                }}
              >
                Go to Login
              </button>
              <button className="btn">Close</button>
            </form>
          </div>
        </div>
      </dialog>
    </>
  );
}

export default Register;
