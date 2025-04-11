import { useState } from "react";
import axios from "axios";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5000/admin/auth/login",
        { email: email, password: password }
      );
      //   const token = response.data.token;
    } catch (error) {
      alert("Error: " + error.response.data.message);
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
