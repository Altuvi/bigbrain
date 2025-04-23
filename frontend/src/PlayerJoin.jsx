import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BACKEND_PORT } from "../backend.config.json";
import axios from 'axios';
import { useGameSession } from './hooks/useGameSession';

function PlayerJoin () {
  const { sessionId } = useParams();  
  const {gameSession, setGameSession} = useGameSession();
  const [playerName, setPlayerName] = useState("");
  const [gameId, setGameId] = useState(null);
  const token = localStorage.getItem("token");

  const navigate = useNavigate();

  useEffect(() => {
    if (sessionId && gameSession) {
      const foundGameId = Object.keys(gameSession).find(
        (id) => gameSession[id]?.sessionId === sessionId
      );
      setGameId(foundGameId);
    }
  }, [gameSession, sessionId]);

  console.log("Game session:", gameSession);

  useEffect(() => {
    // console.log("Game session updated:", gameSession);
    const interval = setInterval(() => {
      Object.entries(gameSession).forEach(([gameId, session]) => {
        if (session && session.sessionId) {
          getSessionInfo(gameId, session.sessionId);
          // console.log("Session status updated:", sessionStatus);
        } else {
          return;
        }
      });
    }, 5000); // every 5 seconds
    // console.log("Session status updated:", sessionInfo);
    return () => clearInterval(interval); // cleanup on unmount
  }, [gameSession]);

  const getSessionInfo = async (gameId, sessionId) => {
    try {
      const response = await axios.get(
        `http://localhost:${BACKEND_PORT}/admin/session/${sessionId}/status`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      const status = response.data.results; //sessionINfo
      setGameSession((prev) => ({
        ...prev,
        [gameId]: {
          ...prev[gameId],
          sessionStatus: status,
        },
      }));
      // console.log("Session status updated:", status);
      
    } catch (error) {
      console.error("Error fetching session info:", error.response.data.error);
    }
  }

  if (!gameId || !gameSession[gameId]) {
    return <p className="m-4">Loading session data...</p>;
  }

  return (
    <>
      <div>
        <h1 className='text-3xl font-bold m-2'>Session ID: {gameSession[gameId].sessionId}</h1>
        <h1 className='text-3xl font-bold m-2'>Game ID: {gameId}</h1>
        <div className='flex flex-col m-2'>
          <label className="label font-semibold ">Please enter your name:</label>
          <input
            type="text"
            className="input input-bordered"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            required
          />
        </div>
        
        <button className="btn btn-success" onClick={() => {handleJoin(playerName)}}>Join Game</button>
      </div>
    </>
  );
}

export default PlayerJoin;