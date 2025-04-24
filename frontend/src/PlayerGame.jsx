import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

import { BACKEND_PORT } from "../backend.config.json";
import PlayerQuestion from "./PlayerQuestion";

function PlayerGame() {
  const {sessionId, playerId} = useParams();
  const [currQuestion, setCurrQuestion] = useState(null);

  

  // Fetch the current question when component mounts
  useEffect(() => {
    const fetchQuestion = async () => {
      try {
        const response = await axios.get(
          `http://localhost:${BACKEND_PORT}/play/${playerId}/question`
        );
        setCurrQuestion(response.data);
      } catch (error) {
        console.log("Error fetching current question:", error.response?.data?.error || error.message);
      }
    };

    fetchQuestion();
  }, [playerId]);

  // Handle user answering
  const handleAnswer = async (answer) => {
    try {
      await axios.put(
        `http://localhost:${BACKEND_PORT}/play/${playerId}/answer`,
        { answer: answer }
      );
      console.log("Answer submitted:", answer);
    } catch (err) {
      console.log("Error submitting answer:", err.response?.data?.error || err.message);
    }
  };

  if (!currQuestion) {
    return <div className="p-4">Loading question...</div>;
  }

  return (
    <div className="p-4">
      <PlayerQuestion questionData={currQuestion.question} onAnswer={handleAnswer} />
    </div>
  );

}

export default PlayerGame;