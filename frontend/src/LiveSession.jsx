import { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { BACKEND_PORT } from "../backend.config.json";
import { useGameSession } from "./hooks/useGameSession";

function LiveSession() {
  const token = localStorage.getItem("token");
  const { sessionId } = useParams();
  const [sessionInfo, setSessionInfo] = useState({
    sessionId: sessionId,
    sessionData: {},
  });
  const [showStopModal, setShowStopModal] = useState(false);

  const { gameSession } = useGameSession();
  const gameId = Object.keys(gameSession).find(
    (id) => gameSession[id].sessionId === sessionId
  );

  const navigate = useNavigate();

  useEffect(() => {
    if (sessionId) {
      getSessionInfo(sessionId);
    }

    const interval = setInterval(() => {
      getSessionInfo(sessionId);
    }, 5000);
    console.log(sessionInfo.sessionData);
    return () => clearInterval(interval);
  }, [sessionId]);

  const getSessionInfo = async (sessionId) => {
    try {
      const response = await axios.get(
        `http://localhost:${BACKEND_PORT}/admin/session/${sessionId}/status`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSessionInfo({
        sessionId: sessionId,
        sessionData: response.data.results,
      });
    } catch (error) {
      console.error("Error fetching session info:", error.response.data.error);
    }
  };

  const handleAdvance = async () => {
    try {
      await axios.post(
        `http://localhost:${BACKEND_PORT}/admin/game/${gameId}/mutate`,
        { mutationType: "ADVANCE" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      getSessionInfo(sessionId);
    } catch (error) {
      console.error("Error advancing session:", error.response.data.error);
    }
  };

  const handleStop = async () => {
    try {
      await axios.post(
        `http://localhost:${BACKEND_PORT}/admin/game/${gameId}/mutate`,
        { mutationType: "END" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      getSessionInfo(sessionId);
      // setShowStopModal(false);
      navigate(`/session/${sessionId}/results`);
    } catch (error) {
      console.error("Error stopping session:", error.response.data.error);
    }
  };

  if (!sessionInfo.sessionData) {
    return (
      <div className="p-4">
        <button
          className="btn btn-secondary mt-6"
          onClick={() => navigate("/dashboard")}
        >
        Back to Dashboard
        </button>
        <p className="m-4">Loading session info...</p>
      </div>
      
    );
  }

  const isActive = sessionInfo.sessionData.active === true;

  // const renderSessionLobby = () => {

  // };

  // const renderSessionPlay = () => {};

  // const renderSessionEnded = () => {};

  return (
    <div className="p-4">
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
        {sessionInfo.sessionData.active === true ? "Active" : "Inactive"}
      </p>

      {}

      {isActive ? (
        <div className="mt-6 flex gap-4">
          <button className="btn btn-primary" onClick={handleAdvance}>
            Advance to Next Question
          </button>
          <button
            className="btn btn-error"
            onClick={() => {
              setShowStopModal(true);
              handleStop();
            }}
          >
            Stop Game
          </button>
        </div>
      ) : (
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
