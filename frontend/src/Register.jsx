import { useState, useEffect } from "react";
import axios from "axios";
import config from "../backend.config.json";
import { useNavigate } from "react-router-dom";

function Register({ successJob, token }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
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
      <h1>Register</h1>
      Name:{" "}
      <input
        type="text"
        name=""
        id=""
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <br />
      Email:{" "}
      <input
        type="text"
        name=""
        id=""
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <br />
      Password:{" "}
      <input
        type="password"
        name=""
        id=""
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <br />
      Confirm Password:{" "}
      <input
        type="password"
        name=""
        id=""
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
      />
      <br />
      <button onClick={register}>Register</button>
    </>
  );
}

export default Register;
