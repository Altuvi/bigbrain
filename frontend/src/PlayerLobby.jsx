import { useNavigate, useParams } from "react-router-dom";
import { useEffect } from "react";

// import { getSessionInfo } from "./utils/sessionUtils";
import axios from "axios";
import { BACKEND_PORT } from "../backend.config.json";

function PlayerLobby() {
  const {sessionId, playerId} = useParams();
  const navigate = useNavigate();

  // Poll session to see when admin has started game
  useEffect(() => {
    const intervalId = setInterval(async () => {
      try {
        const sessionStatus = await getSessionStatus(playerId); // boolean true or false

        if (sessionStatus) {
          navigate(`/play/${sessionId}/${playerId}/game`); // direct player to first question
        }

      } catch (err) {
        console.error("Error checking session status:", err);
      }
    }, 2000); // check every 2 seconds

    return () => clearInterval(intervalId); // cleanup on unmount
  }, [sessionId, playerId, navigate]);

  // Poll backend to get status of session
  const getSessionStatus = async (playerId) => {
    try {
      const response = await axios.get(`http://localhost:${BACKEND_PORT}/play/${playerId}/status`);
      const started = response.data.started;
      return started;
    } catch (error) {
      console.log(
        "Error getting session status:",
        error.response?.data?.error || error.message
      );
    }
  };
  

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-2">Waiting Room</h1>
      <p><strong>Session ID:</strong> {sessionId}</p>
      <p><strong>Player ID:</strong> {playerId}</p>
      <p className="text-gray-500 mt-2">Waiting for host to start the game...</p>
    </div>
  );

}

export default PlayerLobby;