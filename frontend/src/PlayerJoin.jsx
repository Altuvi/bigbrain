import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BACKEND_PORT } from "../backend.config.json";
import axios from "axios";

function PlayerJoin() {
  const { sessionId } = useParams(); // Get session id from url params
  const [playerName, setPlayerName] = useState("");
  const [gameId, setGameId] = useState(null);
  const [sessionStatus, setSessionStatus] = useState(null);
  const token = localStorage.getItem("token");

  const navigate = useNavigate();

  // Get updated session whenever session in backend changes
  useEffect(() => {
    if (sessionId) {
      getSessionInfo(sessionId);
      getGameId(sessionId);
    }
  }, [sessionId]);

  // Call backnd to get session info
  const getSessionInfo = async (sessionId) => {
    try {
      const response = await axios.get(
        `http://localhost:${BACKEND_PORT}/admin/session/${sessionId}/status`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const status = response.data.results;
      setSessionStatus(status);
    } catch (error) {
      console.error(
        "Error fetching session info:",
        error.response?.data?.error || error.message
      );
    }
  };

  // Get corresponding game id that has session id in its active field
  const getGameId = async (sessionId) => {
    try {
      const response = await axios.get(
        `http://localhost:${BACKEND_PORT}/admin/games`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const gamesList = response.data.games;
      setGameId(
        gamesList.find((game) => game.active === parseInt(sessionId))?.id
      );
    } catch (error) {
      console.log(error);
    }
  };

  // Call backend to handle player joining game session
  const handleJoin = async (name) => {
    try {
      const response = await axios.post(
        `http://localhost:${BACKEND_PORT}/play/join/${sessionId}`,
        { name: name }
      );
      const id = response.data.playerId;
      navigate(`/play/${sessionId}/${id}/lobby`); // player goes to lobby page
    } catch (error) {
      console.log("Error joining session", error.response.data.error);
    }
  };

  if (!gameId || !sessionStatus) {
    return <p className="m-4">Loading session data...</p>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold m-2">Session ID: {sessionId}</h1>
      <h1 className="text-3xl font-bold m-2">Game ID: {gameId}</h1>
      <div className="flex flex-col m-2 gap-2">
        <label className="label font-semibold">Enter name:</label>
        <input
          type="text"
          className="input input-bordered"
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value.trim())}
          required
        />
      </div>
      {/* Require name for player to join */}
      <button
        className="btn btn-success m-2"
        onClick={() => handleJoin(playerName)}
        disabled={!playerName}
      >
        Join Game
      </button>
    </div>
  );
}

export default PlayerJoin;
