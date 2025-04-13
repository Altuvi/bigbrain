import { useState, useEffect } from "react";
import axios from "axios";
import config from "../backend.config.json";
import { useNavigate } from "react-router-dom";

function Register({ successJob, token }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [nameValid, setNameValid] = useState(true);
  const [emailValid, setEmailValid] = useState(true);
  const [passwordValid, setPasswordValid] = useState(true);
  const [confirmPasswordValid, setConfirmPasswordValid] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      navigate("/dashboard");
    }
  }, [token, navigate]);

  const register = async () => {
    try {
      const response = await axios.post(
        `http://localhost:${config.BACKEND_PORT}/admin/auth/register`,
        { name: name, email: email, password: password }
      );
      const token = response.data.token;
      successJob(token);
    } catch (error) {
      alert("Error: " + error.response.data.error);
    }
  };

  return (
    <>
      <h1 className="text-3xl font-bold m-5">Register</h1>
      <div className="form-control w-full max-w-md ml-5">
        <label htmlFor="name" className="input">
          <span className="label">Name</span>
          <input
            type="text"
            name=""
            id=""
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={(e) => {
              !e.target.value ? setNameValid(false) : setNameValid(true);
            }}
          />
        </label>
        {!nameValid && (
          <div className="text-sm text-error mt-1">Enter valid name</div>
        )}

        <label htmlFor="email" className="input">
          <span className="label">Email</span>
          <input
            type="email"
            name=""
            id=""
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={(e) => {
              !e.target.value ? setEmailValid(false) : setEmailValid(true);
            }}
          />
        </label>
        {!emailValid && (
          <div className="text-sm text-error mt-1">Enter valid email</div>
        )}
        <label htmlFor="password" className="input">
          <span className="label">Password</span>
          <input
            type="password"
            name=""
            id=""
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={(e) => {
              !e.target.value
                ? setPasswordValid(false)
                : setPasswordValid(true);
            }}
          />
        </label>
        {!passwordValid && (
          <div className="text-sm text-error mt-1">Enter valid password</div>
        )}
        <label htmlFor="confirmPassword" className="input">
          <span className="label">Confirm Password</span>
          <input
            type="password"
            name=""
            id=""
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            onBlur={(e) => {
              e.target.value !== password
                ? setConfirmPasswordValid(false)
                : setConfirmPasswordValid(true);
            }}
          />
        </label>
        {!confirmPasswordValid && (
          <div className="text-sm text-error mt-1">Passwords do not match</div>
        )}
        <br />
        <button
          className="btn btn-primary"
          onClick={register}
          disabled={
            !nameValid || !emailValid || !passwordValid || !confirmPasswordValid
              ? "disabled"
              : ""
          }
        >
          Register
        </button>
      </div>
    </>
  );
}

export default Register;
