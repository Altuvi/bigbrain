import { useEffect, useState } from "react";
import axios from "axios";
import { BACKEND_PORT } from "../backend.config.json";
import { useNavigate } from "react-router-dom";

function Dashboard({ token, email }) {
  const [gamesList, setGamesList] = useState([]);
  const [newGameTitle, setNewGameTitle] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      getGames();
    }
  }, [token]);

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

  const handleStartGame = () => {};

  const renderGames = () => {
    const sortedGames = [...gamesList].sort(
      (gameX, gameY) => gameY.dateCreated - gameX.dateCreated
    );
    return sortedGames.map((game) => {
      const numQuestions = game.questions?.length || 0;
      const gameDuration = calcGameDuration(game.questions || []);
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
            <div className="card-actions justify-end">
              <button
                type="button"
                className="btn btn-soft btn-warning"
                onClick={() => {
                  navigate(`/game/${game.id}`);
                }}
              >
                Edit Game
              </button>
              <button
                type="button"
                className="btn btn-soft btn-accent"
                onClick={handleStartGame}
              >
                Start Game
              </button>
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
    </>
  );
}
export default Dashboard;
