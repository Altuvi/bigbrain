import { useEffect, useState } from "react";
import axios from "axios";
import config from "../backend.config.json";
import { useNavigate } from "react-router-dom";

function Login({ successJob, token }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
      <h1>Login</h1>
      Email:{" "}
      <input
        type="text"
        name=""
        id=""
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      Password:{" "}
      <input
        type="password"
        name=""
        id=""
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button onClick={login}>Login</button>
    </>
  );
}

export default Login;
