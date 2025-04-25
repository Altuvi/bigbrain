import { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { BACKEND_PORT } from "../backend.config.json";
import { getSessionInfo } from "./utils/sessionUtils";

function LiveSession() {
  const token = localStorage.getItem("token");
  const { sessionId } = useParams(); // get session id from url
  const [sessionData, setSessionData] = useState([]); // session data state
  const [gameId, setGameId] = useState(null); // game id state
  const [showStopModal, setShowStopModal] = useState(false); // stop session modal state
  const [isLoading, setIsLoading] = useState(true); // Add loading state

  const navigate = useNavigate();

  useEffect(() => {
    const findGameId = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get(
          `http://localhost:${BACKEND_PORT}/admin/games`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        // Find game id with session id in its active field
        const currentGame = response.data.games.find(
          (g) => g.active === parseInt(sessionId)
        );
        if (currentGame) {
          setGameId(currentGame.id);
        } else {
          console.error("Game for session not found!");
        }
      } catch (error) {
        console.error("Error fetching games to find gameId:", error);
        // Handle error
      } finally {
        setIsLoading(false);
      }
    };
    findGameId();
  }, [sessionId, token]); // render effect on change in session id and token

  // Get latest session data
  useEffect(() => {
    if (gameId && sessionId && token) {
      updateSession(gameId, sessionId);
    }
  }, [gameId, sessionId, token]);

  const updateSession = async (gameId, sessionId) => {
    const sessionInfo = await getSessionInfo(sessionId, token);
    setSessionData(sessionInfo);
  };

  // Call backend when admin advances game state
  const handleAdvance = async () => {
    try {
      await axios.post(
        `http://localhost:${BACKEND_PORT}/admin/game/${gameId}/mutate`,
        { mutationType: "ADVANCE" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      updateSession(gameId, sessionId);
    } catch (error) {
      console.error("Error advancing session:", error.response.data.error);
    }
  };

  // Call backend when admin stops game session
  const handleStop = async () => {
    try {
      await axios.post(
        `http://localhost:${BACKEND_PORT}/admin/game/${gameId}/mutate`,
        { mutationType: "END" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      updateSession(gameId, sessionId);

    } catch (error) {
      console.error("Error stopping session:", error.response.data.error);
    }
  };

  // Render answers of current question
  const renderSessionPlayAnswers = (position) => {
    const question = sessionData.questions[position];
    if (!question) return null;

    const answers = question.Answers;
    const correctAnswers = question.correctAnswers;

    return answers.map((answerObj, index) => {
      const isCorrect = correctAnswers.includes(answerObj.Answer);
      // Style correct answers with green background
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

  // Render current question
  const renderSessionPlay = () => {
    const position = sessionData.position;
    return (
      <div className="mt-6">
        <h2 className="text-xl font-bold mb-4">Current Question:</h2>
        <h3 className="text-l font-bold mb-2">
          {sessionData.questions[position]?.question}
        </h3>
        {renderSessionPlayAnswers(position)}
      </div>
    );
  };

  const isActive = sessionData?.active === true; // Boolean check if session is active

  if (isLoading) {
    return <p>Loading session...</p>;
  }
 
  return (
    <div className="p-4">
      {/* Button to go back to dashboard. This won't stop game session */}
      <button
        className="btn btn-secondary mt-6"
        onClick={() => navigate("/dashboard")}
      >
        Back to Dashboard
      </button>

      <h1 className="text-2xl font bold mb-4">Session Control Panel</h1>
      <p>
        <strong>Session ID:</strong> {sessionId}
      </p>
      <p>
        <strong>Session Status:</strong>{" "}
        {sessionData.active === true ? "Active" : "Inactive"}
      </p>

      {isActive ? (
        <div>
          <div className="mt-6 flex gap-4">
            <button className="btn btn-primary" onClick={handleAdvance}>
              {/* Show correct button label depending on state of session */}
              {sessionData.position === -1
                ? "Start Game"
                : "Advance to Next Question"}
            </button>
            <button
              className="btn btn-error"
              onClick={async () => {
                await handleStop();
                setShowStopModal(true);
                handleStop();
              }}
            >
              Stop Game
            </button>
          </div>
          {/* Render session play when game session advances to first question */}
          {sessionData.position !== -1 && renderSessionPlay()} 
        </div>
      ) : (
        // Session Ended
        <div className="mt-6">
          <p className="text-green-600">Session has ended. 🎉</p>
          <button
            className="btn btn-accent mt-2"
            onClick={() => navigate(`/session/${sessionId}/results`)}
          >
            View Results
          </button>
        </div>
      )}

      {/* Stop Confirmation Modal */}
      {showStopModal && (
        <dialog open className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg">Game Ended</h3>
            <p className="py-4">Would you like to view the results?</p>
            <div className="modal-action">
              <button
                className="btn btn-ghost"
                onClick={() => setShowStopModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-error"
                onClick={() => {
                  navigate(`/session/${sessionId}/results`);
                  setShowStopModal(false);
                }}
              >
                Yes
              </button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}

export default LiveSession;
