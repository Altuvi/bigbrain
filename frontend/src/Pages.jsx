import { useState, useEffect } from "react";
import axios from "axios";
import { Routes, Route, Link, useNavigate } from "react-router-dom";

import Register from "./Register";
import Login from "./Login";
import Dashboard from "./Dashboard";

function Pages() {
  const [token, setToken] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, []);

  const successJob = (token) => {
    localStorage.setItem("token", token);
    setToken(token);
    navigate("/dashboard");
  };

  const logout = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5005/admin/auth/logout",
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      localStorage.removeItem("token", token);
      setToken(null);
      navigate("/login");
    } catch (error) {
      alert("Error: " + error.response.data.error);
    }
  };

  return (
    <>
      <div className="mx-8 my-6">
        {token ? (
          <>
            <button className="btn btn-error" onClick={logout}>
            Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/register">Register</Link>
          &nbsp;|&nbsp;
            <Link to="/login">Login</Link>
          </>
        )}
        <hr />
        <Routes>
          <Route
            path="/register"
            element={<Register token={token} successJob={successJob} />}
          ></Route>
          <Route
            path="/login"
            element={<Login token={token} successJob={successJob} />}
          ></Route>
          <Route path="/dashboard" element={<Dashboard token={token} />}></Route>
        </Routes>
      </div>
    </>
  );
}

export default Pages;
