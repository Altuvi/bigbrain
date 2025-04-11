import { useState } from "react";
import axios from "axios";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";

import Register from "./Register";
import Login from "./Login";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const register = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5000/admin/auth/register",
        { email: email, password: password }
      );
      const token = response.data.token;
    } catch (error) {
      console.error("Error registering:", error.response.data.error);
    }
  };

  return (
    <>
      <h1>Register</h1>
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
      <button onClick={register}>Register</button>
    </>
  );
}

export default App;
