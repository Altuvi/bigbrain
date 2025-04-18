import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { BACKEND_PORT } from "../backend.config.json";
import { useNavigate } from "react-router-dom";

function GameEditor() {
  const { gameId } = useParams();
  const [game, setGame] = useState(null);
  const [gameList, setGamesList] = useState([]);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const fetchGame = async () => {
    try {
      const response = await axios.get(
        `http://localhost:${BACKEND_PORT}/admin/games/`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const allGames = response.data.games;
      const currentGame = allGames.find((g) => g.id === parseInt(gameId));
      setGamesList(allGames); // Store the full list
      setGame(currentGame); // Store the specific game being edited
    } catch (error) {
      console.error("Error fetching game data:", error.response.data.error);
    }
  };

  useEffect(() => {
    fetchGame();
  }, [gameId]);

  // useEffect(() => {
  //   setGamesList(
  //     gameList.map((g) => (parseInt(g.id) === parseInt(gameId) ? game : g))
  //   );
  // }, [game]);

  const deleteQuestion = async (questionIndex) => {
    const updatedQuestions = game.questions.filter(
      (_, index) => index !== questionIndex
    );
    const updatedGame = { ...game, questions: updatedQuestions };

    // Add updated game to gamesList
    const updatedGameList = gameList.map((g) =>
      parseInt(g.id) === parseInt(gameId) ? updatedGame : g
    );

    try {
      await axios.put(
        `http://localhost:${BACKEND_PORT}/admin/games`,
        { games: updatedGameList },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchGame();
    } catch (error) {
      console.error("Error deleting question:", error.response.data.error);
    }
  };

  const addQuestion = async () => {
    const newQuestion = {
      id: Date.now(),
      type: "Single-choice",
      question: "New Question",
      Answers: [],
      correctAnswers: [],
      duration: 30,
      points: 10,
      media: { image: "", youtube: "" },
    };
    const updatedGame = {
      ...game,
      questions: [...game.questions, newQuestion],
    };
    const updatedGameList = gameList.map((g) =>
      parseInt(g.id) === parseInt(gameId) ? updatedGame : g
    );
    try {
      await axios.put(
        `http://localhost:${BACKEND_PORT}/admin/games/`,
        { games: updatedGameList },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchGame();
    } catch (error) {
      console.error("Error adding question:", error.response.data.error);
    }
  };

  const renderAnswers = (answers, correctAnswers) => {
    if (!answers || answers.length === 0) {
      return <p>No answers yet.</p>;
    }

    return answers.map((answerObj, index) => {
      const isCorrect = correctAnswers.includes(answerObj.Answer);
      const correctClasses = isCorrect
        ? "bg-green-200 text-green-900 font-semibold dark:bg-green-800 dark:text-green-100"
        : "bg-gray-100 dark:bg-gray-700";
      return (
        <li key={index} className={`py-1 px-2 rounded ${correctClasses}`}>
          {answerObj.Answer}
        </li>
      );
    });
  };

  const renderQuestions = () => {
    if (!game || !game.questions)
      return (
        <p>
          No questions yet. Click on + Add Question button to create a new
          questions!
        </p>
      );
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 m-4">
        {game.questions.map((question, index) => (
          <div
            key={question.id}
            className="card bg-base-100 shadow-md border border-base-300"
          >
            <div className="card-body">
              <h2 className="card-title">Question {index + 1}</h2>
              <p>
                <strong>Question:</strong> {question.question}
              </p>
              <p>
                <strong>Type:</strong> {question.type}
              </p>
              <p>
                <strong>Duration:</strong> {question.duration} seconds
              </p>
              <p>
                <strong>Points:</strong> {question.points}
              </p>
              <div>
                <strong>Answers:</strong>
                <ul className="list bg-base-100 rounded-box shadow-md space-y-1">
                  {renderAnswers(question.Answers, question.correctAnswers)}
                </ul>
              </div>
              <div className="card-actions justify-end">
                <button
                  className="btn btn-sm btn-warning dark:btn-warning"
                  onClick={() => {
                    navigate(`/game/${gameId}/question/${question.id}`);
                  }}
                >
                  Edit
                </button>
                <button
                  className="btn btn-sm btn-error dark:btn-error"
                  onClick={() => {
                    deleteQuestion(index);
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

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
        <div className="m-4">
          <h1 className="text-2xl font-bold mb-2">Game Title: {game.title}</h1>
          <p className="mb-1">
            <strong>Game ID:</strong> {gameId}
          </p>
          <p className="mb-1">
            <strong>Date Created:</strong>{" "}
            {new Date(game.dateCreated).toLocaleString()}
          </p>
          <p className="mb-4">
            <strong>{game.questions.length}</strong> Question
            {game.questions.length === 1 ? "" : "s"}
          </p>
          <button
            className="btn btn-soft btn-success mb-2"
            onClick={addQuestion}
          >
            + Add Question
          </button>
          {renderQuestions()}
        </div>
      )}
    </>
  );
}

export default GameEditor;
