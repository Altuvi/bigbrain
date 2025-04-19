import { useEffect, useState, } from "react";
import axios from "axios";
import { BACKEND_PORT } from "../backend.config.json";
import { useNavigate } from "react-router-dom";

import SessionModal from "./components/SessionModal";
import { useGameSession } from "./hooks/useGameSession";

function Dashboard({ token, email }) {
  const [gamesList, setGamesList] = useState([]);
  const [newGameTitle, setNewGameTitle] = useState("");
  const {gameSession, setGameSession} = useGameSession(); 
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [sessionStatus, setSessionStatus] = useState({});

  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      getGames();
      // getSessionStatus();
    }
  }, [token]);

  useEffect(() => {
    // console.log("Game session updated:", gameSession);
    const interval = setInterval(() => {
      Object.values(gameSession).forEach(({ sessionId }) => {
        if (sessionId) {
          getSessionStatus(sessionId);
          // console.log("Session status updated:", sessionStatus);
        }
      });
    }, 5000); // every 5 seconds
    // console.log("Session status updated:", sessionStatus);
    return () => clearInterval(interval); // cleanup on unmount
  }, [gameSession]);


  const getGames = async () => {
    try {
      const response = await axios.get(
        `http://localhost:${BACKEND_PORT}/admin/games`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setGamesList(response.data.games);
    } catch (error) {
      console.log(error);
    }
  };

  const updateGames = async (updatedGames) => {
    try {
      await axios.put(
        `http://localhost:${BACKEND_PORT}/admin/games`,
        { games: updatedGames },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      getGames();
    } catch (error) {
      console.log("Update games error: ", error.response.data.error);
    }
  };

  const handleCreateGame = () => {
    const newGame = {
      title: newGameTitle,
      owner: email,
      dateCreated: Date.now(),
      questions: [],
    };

    const updatedGames = [...gamesList, newGame];
    updateGames(updatedGames);
    setNewGameTitle("");
    document.getElementById("new-game-modal").close();
  };

  const formatDuration = (duration) => {
    if (duration < 60) {
      return `${duration} s`;
    } else {
      const minutes = Math.floor(duration / 60);
      const seconds = duration % 60;
      return `${minutes}m ${seconds}s`;
    }
  };

  const calcGameDuration = (questions) => {
    let totalDuration = 0;
    questions.forEach((question) => {
      totalDuration += question.duration;
    });
    return formatDuration(totalDuration);
  };

  const getSessionStatus = async (sessionId) => {
    try {
      const response = await axios.get(
        `http://localhost:${BACKEND_PORT}/admin/session/${sessionId}/status`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      const status = response.data.results;
      setSessionStatus((prev) => ({ ...prev, [sessionId]: status }));
    } catch (error) {
      console.error("Error fetching session status:", error.response.data.error);
    }
  }

  const handleStartGame = async (gameId) => {
    try {
      const response = await axios.post(
        `http://localhost:${BACKEND_PORT}/admin/game/${gameId}/mutate`, 
        {mutationType: "START"},
        {headers: { Authorization: `Bearer ${token}` },
        });
     
      const sessionId = response.data.data.sessionId;
      const sessionStatus = response.data.data.status;
      setGameSession((prev) => ({ ...prev, [gameId]: {sessionId, sessionStatus}}));

      setCurrentSessionId(sessionId);
      setShowSessionModal(true);

      getSessionStatus(sessionId);

    } catch (error) {
      console.error("Error starting game:", error.response.data.error);
    }
  };

  const handleStopGame = async (gameId) => {
    const sessionId = gameSession[gameId]?.sessionId;
    if (!sessionId) {
      console.error("No active session found for this game.");
      return;
    }
    try {
      await axios.post(
        `http://localhost:${BACKEND_PORT}/admin/game/${gameId}/mutate`,
        { mutationType: "END" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setGameSession((prev) => ({ ...prev, [gameId]: null }));
      setCurrentSessionId(null);
      setShowSessionModal(false);
    }
  }

  const renderGames = () => {
    const sortedGames = [...gamesList].sort(
      (gameX, gameY) => gameY.dateCreated - gameX.dateCreated
    );
    return sortedGames.map((game) => {
      const numQuestions = game.questions?.length || 0;
      const gameDuration = calcGameDuration(game.questions || []);

      const session = gameSession[game.id];
      const sessionActive = session && session.sessionStatus === "started";
      return (
        <div
          className="card lg:card-side bg-base-100 shadow-sm bg-primary text-primary-content w-full max-w-sm"
          key={game.id}
        >
          <div className="card-body">
            <h2 className="card-title">{game.title}</h2>
            <p id="num-questions">
              {numQuestions} {numQuestions === 1 ? "Question" : "Questions"}
            </p>
            <p id="total-duration">{gameDuration}</p>

            {sessionActive && (
              <p className="text-sm text-green-500">Game session is active! Session ID: {session.sessionId}</p>
            )}

            <div className="card-actions justify-end">
              <button
                type="button"
                className="btn btn-soft btn-warning"
                onClick={() => {
                  navigate(`/game/${game.id}`);
                }}
                disabled={sessionActive}
              >
                Edit Game
              </button>
              {sessionActive ? (
                <button
                  type="button"
                  className="btn btn-soft btn-error"
                  onClick={() => handleStopGame(game.id)}
                >
                  Stop Game
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-soft btn-accent"
                  onClick={() => handleStartGame(game.id)}
                >
                  Start Game
                </button>
              )}
            </div>
          </div>
        </div>
      );
    });
  };

  return (
    <>
      <h1 className="text-3xl font-bold m-2">Dashboard</h1>
      <button
        id="dashboard-create-game"
        className="btn btn-success ml-2 mb-2"
        onClick={() => {
          document.getElementById("new-game-modal").showModal();
        }}
      >
        + Create Game
      </button>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 justify-items-center">
        {renderGames()}
      </div>

      {/* New Game Modal */}
      <dialog id="new-game-modal" className="modal">
        <div className="modal-box">
          <h3 className="font-bold text-lg mb-4">New Game</h3>
          <input
            type="text"
            placeholder="Game Title"
            className="input input-lg input-primary mb-4"
            value={newGameTitle}
            onChange={(e) => setNewGameTitle(e.target.value)}
          />
          <div className="modal-action">
            <form method="dialog" className="flex gap-2">
              <button
                type="button"
                className="btn btn-xs sm:btn-sm md:btn-md lg:btn-lg xl:btn-xl btn-ghost"
                onClick={() => {
                  setNewGameTitle("");
                  document.getElementById("new-game-modal").close();
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-xs sm:btn-sm md:btn-md lg:btn-lg xl:btn-xl btn-success"
                onClick={(e) => {
                  e.preventDefault();
                  handleCreateGame();
                }}
                disabled={!newGameTitle.trim()}
              >
                Create Game
              </button>
            </form>
          </div>
        </div>
      </dialog>

      {/* Session Modal */}
      {showSessionModal && currentSessionId && (
        <SessionModal
          sessionId={currentSessionId}
          onClose={() => {
            setShowSessionModal(false);
            setCurrentSessionId(null);
          }}
        />
      )}
    </>
  );
}
export default Dashboard;
