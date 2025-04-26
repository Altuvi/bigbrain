import { useEffect, useState } from "react";
import axios from "axios";
import { BACKEND_PORT } from "../backend.config.json";
import { useNavigate } from "react-router-dom";

import SessionModal from "./components/SessionModal";
import StopSessionModal from "./components/StopSessionModal";

function Dashboard({ token, email }) {
  const [gamesList, setGamesList] = useState([]);
  const [newGameTitle, setNewGameTitle] = useState("");
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [showStopModal, setShowStopModal] = useState(false);
  const [sessionToStop, setSessionToStop] = useState(null);

  const navigate = useNavigate();

  // Render when component is mounted or different admin
  useEffect(() => {
    if (token) {
      getGames();
    }
  }, [token]);

  // API call to fetch games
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

  // API call to update games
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

  // Dunctionality when user clicks on create game
  const handleCreateGame = () => {
    // New game object
    const newGame = {
      title: newGameTitle,
      owner: email,
      dateCreated: Date.now(),
      questions: [],
    };

    const updatedGames = [...gamesList, newGame]; // Add to gamesList
    updateGames(updatedGames); // Call PUT API to update backend and rerender
    setNewGameTitle("");
    document.getElementById("new-game-modal").close();
  };

  // Format readable game duration
  const formatDuration = (duration) => {
    if (duration < 60) {
      return `${duration} s`;
    } else {
      const minutes = Math.floor(duration / 60);
      const seconds = duration % 60;
      return `${minutes}m ${seconds}s`;
    }
  };

  // Function to calculate game duration
  const calcGameDuration = (questions) => {
    let totalDuration = 0;
    questions.forEach((question) => {
      totalDuration += question.duration;
    });
    return formatDuration(totalDuration);
  };

  // Call API function to start game
  const handleStartGame = async (gameId) => {
    try {
      const response = await axios.post(
        `http://localhost:${BACKEND_PORT}/admin/game/${gameId}/mutate`,
        { mutationType: "START" },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const sessionId = response.data.data.sessionId;
      setCurrentSessionId(sessionId); 
      setShowSessionModal(true); // show modal which includes sessionId and shareable session link for players

      getGames();
    } catch (error) {
      console.error("Error starting game:", error.response.data.error);
    }
  };

  // Call API function when admin stops game on dashhboard
  const stopGameSession = async (gameId) => {
    try {
      const response = await axios.post(
        `http://localhost:${BACKEND_PORT}/admin/game/${gameId}/mutate`,
        { mutationType: "END" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const sessionId = response.data.data.sessionId;
      setCurrentSessionId(sessionId);
      setShowSessionModal(false); 
      getGames();
    } catch (error) {
      console.error("Error stopping game:", error.response.data.error);
    }
  };

  // Render games list
  const renderGames = () => {
    // Sort games by date creation
    const sortedGames = [...gamesList].sort(
      (gameX, gameY) => gameY.dateCreated - gameX.dateCreated
    );
    return sortedGames.map((game) => {
      const numQuestions = game.questions?.length || 0;
      const gameDuration = calcGameDuration(game.questions || []);
      const sessionId = game.active;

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

            {/* Show view and stop session buttons if game is active else show edit and start game buttons */}
            {sessionId && (
              <p className="text-sm text-green-500">
                Game session is active! Session ID: {sessionId}
              </p>
            )}

            <div className="card-actions justify-end">
              {sessionId ? (
                <button
                  type="button"
                  className="btn btn-soft btn-info"
                  onClick={() => {
                    navigate(`/session/${sessionId}`);
                  }}
                >
                  View Session
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-soft btn-warning"
                  onClick={() => {
                    navigate(`/game/${game.id}`);
                  }}
                  disabled={sessionId}
                >
                  Edit Game
                </button>
              )}

              {sessionId ? (
                <button
                  type="button"
                  className="btn btn-soft btn-error"
                  onClick={() => {
                    setSessionToStop(sessionId);
                    setShowStopModal(true);
                  }}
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

      {/* Create game button */}
      <button
        id="dashboard-create-game"
        className="btn btn-success ml-2 mb-2"
        onClick={() => {
          document.getElementById("new-game-modal").showModal();
        }}
      >
        + Create Game
      </button>

      {/* Render games in responsive layout */}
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

      {/* Stop Session Modal */}
      {showStopModal && sessionToStop && (
        <StopSessionModal
          sessionId={sessionToStop}
          onClose={() => {
            setShowStopModal(false);
            setSessionToStop(null);
          }}
          onStopAndView={async (sessionId) => {
            const gameId = gamesList.find(
              (game) => game.active === sessionId
            )?.id;
            if (gameId) {
              await stopGameSession(gameId);
              setShowStopModal(false);
              setSessionToStop(null);
              navigate(`/session/${sessionId}`);
            }
          }}
          onStopOnly={async (sessionId) => {
            const gameId = gamesList.find(
              (game) => game.active === sessionId
            )?.id;
            if (gameId) {
              await stopGameSession(gameId);
              setShowStopModal(false);
              setSessionToStop(null);
            }
          }}
        />
      )}
    </>
  );
}

export default Dashboard;
