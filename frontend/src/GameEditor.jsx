import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { BACKEND_PORT } from "../backend.config.json";
import { useNavigate } from "react-router-dom";

function GameEditor() {
  const { gameId } = useParams();
  const [game, setGame] = useState(null);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const email = localStorage.getItem("email");

  const fetchGame = async () => {
    try {
      const response = await axios.get(
        `http://localhost:${BACKEND_PORT}/admin/games/`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const gameData = response.data.games.find(
        (game) => game.gameId === gameId
      );
      setGame(gameData);
    } catch (error) {
      console.error("Error fetching game data:", error);
    }
  };

  useEffect(() => {
    fetchGame();
  }, [gameId]);

  return (
    <>
      <button
        className="btn btn-secondary m-4"
        onClick={() => navigate("/dashboard")}
      >
        ← Back to Dashboard
      </button>
      {!game ? (
        <p className="m-4">Loading game data...</p>
      ) : (
        <>
          <h1>Game Title: {game.title}</h1>
          <h2>Game ID: {gameId}</h2>
          <h2>Date Created: {new Date(game.dateCreated).toLocaleString()}</h2>
          <h2>
            {game.questions.length} Question
            {game.questions.length === 1 ? "" : "s"}
          </h2>
        </>
      )}
    </>
  );
}

export default GameEditor;
