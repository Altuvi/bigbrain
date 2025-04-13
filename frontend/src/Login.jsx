import { useEffect, useState } from "react";
import axios from "axios";
import config from "../backend.config.json";
import { useNavigate } from "react-router-dom";

function Login({ successJob, token }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailValid, setEmailValid] = useState(true);
  const [passwordValid, setPasswordValid] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      navigate("/dashboard");
    }
  }, [token, navigate]);

  const login = async () => {
    try {
      const response = await axios.post(
        `http://localhost:${config.BACKEND_PORT}/admin/auth/login`,
        { email: email, password: password }
      );
      const token = response.data.token;
      successJob(token);
    } catch (error) {
      console.log(error);
      alert("Error: " + error.response.data.error);
    }
  };

  return (
    <>
      <h1 className="text-3xl font-bold m-5">Login</h1>

      <div className="form-control w-full max-w-md ml-5">
        <label htmlFor="email" className="input">
          <span className="label">Email</span>
          <input
            type="email"
            name="email"
            id="login-email-input"
            required
            placeholder="clement@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={(e) =>
              !e.target.value ? setEmailValid(false) : setEmailValid(true)
            }
          />
        </label>
        {!emailValid && (
          <div className="text-sm text-error mt-1">
            Enter valid email address
          </div>
        )}

        <br />
        <label htmlFor="password" className="input">
          <span className="label">Password</span>
          <input
            type="password"
            name="password"
            id="login-password-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={(e) =>
              !e.target.value ? setPasswordValid(false) : setPasswordValid(true)
            }
          />
        </label>
        {!passwordValid && (
          <div className="text-sm text-error mt-1">Enter valid password</div>
        )}
        <br />
        <button
          className="btn btn-primary"
          onClick={login}
          disabled={
            emailValid === false || passwordValid === false ? "disabled" : ""
          }
        >
          Login
        </button>
      </div>
    </>
  );
}

export default Login;
