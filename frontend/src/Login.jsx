import { useEffect, useState } from "react";
import axios from "axios";
import { BACKEND_PORT } from "../backend.config.json";
import { useNavigate } from "react-router-dom";

function Login({ successJob, token }) {
  // Form state object with email and password fields
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  // Errors state object showing relevant errors for email and password
  const [errors, setErrors] = useState({
    email: "",
    password: "",
  });

  const navigate = useNavigate();

  // Automatically navigate to dashboard if logged in
  useEffect(() => {
    if (token) {
      navigate("/dashboard");
    }
  }, [token, navigate]);

  // Function for field validation and setting appropriate errors
  const validateField = (field, value) => {
    switch (field) {
    case "email":
      if (!value.trim()) return "Email is required";
      if (!value.includes("@")) return "Email must contain '@'";
      return "";
    case "password":
      return value.trim() ? "" : "Password is required";
    default:
      return "";
    }
  };

  // Update form on user input
  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // Show errors if any on user focus
  const handleBlur = (field) => {
    const errorMsg = validateField(field, form[field]);
    setErrors((prev) => ({ ...prev, [field]: errorMsg }));
  };

  // Call backend when user logs in
  const login = async () => {
    try {
      const response = await axios.post(
        `http://localhost:${BACKEND_PORT}/admin/auth/login`,
        { email: form.email, password: form.password }
      );
      const token = response.data.token;
      successJob(token, form.email);
    } catch (error) {
      console.log("Error: " + error.response.data.error);
      document.getElementById("login-error-modal")?.showModal();
    }
  };

  // Render input for email and password
  const renderInput = (field, type, label, placeholder) => {
    return (
      <div className="form-control mb-4">
        <label htmlFor={`login-${field}`} className="input">
          <span className="label">{label}</span>
          <input
            id={`login-${field}`}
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
      <h1 className="text-3xl font-bold m-5">Login</h1>

      <form
        className="w-full max-w-md ml-5"
        onSubmit={(e) => {
          e.preventDefault();
          login();
        }}
      >
        {renderInput("email", "email", "Email", "clement@email.com")}
        {renderInput("password", "password", "Password", "")}
        <br />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={!isFormValid}
        >
          Login
        </button>
      </form>

      {/* Error Modal */}
      <dialog id="login-error-modal" className="modal">
        <div className="modal-box">
          <h3 className="font-bold text-lg text-error">Login Failed</h3>
          <p className="py-4">Invalid email or password. Please try again.</p>
          <div className="modal-action">
            <form method="dialog">
              <button className="btn">Close</button>
            </form>
          </div>
        </div>
      </dialog>
    </>
  );
}

export default Login;
