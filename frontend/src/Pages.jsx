import { useState, useEffect } from "react";
import axios from "axios";
import { Routes, Route, Link, useNavigate } from "react-router-dom";

import Register from "./Register";
import Login from "./Login";
import Dashboard from "./Dashboard";
import GameEditor from "./GameEditor";
import QuestionEditor from "./QuestionEditor";
import LiveSession from "./LiveSession";
import PlayerJoin from "./PlayerJoin";
import PlayerGame from "./PlayerGame";
import PlayerLobby from "./PlayerLobby.jsx";
import PlayerResults from "./PlayerResults.jsx";

function Pages() {
  const [token, setToken] = useState(null); // token state
  const [email, setEmail] = useState(""); // email state
  const navigate = useNavigate();

  useEffect(() => {
    setToken(localStorage.getItem("token"));
    setEmail(localStorage.getItem("email"));
  }, []);

  // set local storage of token and email and navigate to dashboard once successful login/register
  const successJob = (token, email) => {
    localStorage.setItem("token", token);
    setToken(token);
    localStorage.setItem("email", email);
    setEmail(email);
    navigate("/dashboard");
  };

  // Call backend to logout
  const logout = async () => {
    try {
      await axios.post(
        "http://localhost:5005/admin/auth/logout",
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      localStorage.removeItem("token", token);
      setToken(null);
      localStorage.removeItem("email", email);
      setEmail("");
      navigate("/login");
    } catch (error) {
      alert("Error: " + error.response.data.error);
    }
  };

  return (
    <>
      <div className="mx-8 my-6">
        {/* Show logout link if user is logged in */}
        {token ? (
          <>
            <button className="btn btn-soft btn-error" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          // Else show register and login links
          <>
            <Link className="link link-primary m-4" to="/register">Register</Link>
            &nbsp;|&nbsp;
            <Link className="link link-primary m-4" to="/login">Login</Link>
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
          <Route
            path="/dashboard"
            element={<Dashboard token={token} email={email} />}
          ></Route>
          <Route path="/game/:gameId" element={<GameEditor />}></Route>
          <Route
            path="/game/:gameId/question/:questionId"
            element={<QuestionEditor />}
          ></Route>
          <Route path="/session/:sessionId" element={<LiveSession />}></Route>
          <Route path="/play/:sessionId" element={<PlayerJoin />}></Route>
          <Route
            path="/play/:sessionId/:playerId/lobby"
            element={<PlayerLobby />}
          ></Route>
          <Route
            path="/play/:sessionId/:playerId/game"
            element={<PlayerGame />}
          ></Route>
          <Route
            path="/play/:sessionId/:playerId/results"
            element={<PlayerResults />}
          ></Route>
        </Routes>
      </div>
    </>
  );
}

export default Pages;
