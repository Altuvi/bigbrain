import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import { BACKEND_PORT } from "../backend.config.json";
import PlayerQuestion from "./PlayerQuestion";

function PlayerGame() {
  const { sessionId, playerId } = useParams();
  const [currQuestion, setCurrQuestion] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [questionId, setQuestionId] = useState(null);
  const pollingRef = useRef(null);
  const currentQuestionIdRef = useRef(null); //  track current question inside interval
  const navigate = useNavigate();

  const getQuestion = async () => {
    // console.log("Polling for question...");
    try {
      const response = await axios.get(
        `http://localhost:${BACKEND_PORT}/play/${playerId}/question`
      );
      const question = response.data.question;
      // Check if it's a genuinely new question
      if (
        question &&
        (!currentQuestionIdRef.current ||
          question.id !== currentQuestionIdRef.current)
      ) {
        // console.log("New question received:", question.id);
        setCurrQuestion(question);
        currentQuestionIdRef.current = question.id; // Update ref immediately
        setError(null); // Clear previous errors
        setIsLoading(false); // We have data now
      }
    } catch (error) {
      const errMsg = error.response?.data?.error;

      if (errMsg === "Session ID is not an active session") {
        console.log("Session ended, redirecting to results...");
        stopPolling();
        navigate(`/play/${sessionId}/${playerId}/results`);
      } else if (errMsg?.includes("Invalid player ID")) {
        console.error("Invalid Player ID detected.");
        setError("Invalid Player ID. Cannot fetch questions.");
        stopPolling();
        setIsLoading(false);
      } else {
        console.error(
          "Error fetching current question:",
          errMsg || error.message
        );
      }
    }
  };

  const startPolling = () => {
    stopPolling(); // Ensure no duplicate intervals
    getQuestion();
    // Set interval
    pollingRef.current = setInterval(getQuestion, 3000); // Poll every 3 seconds
  };

  const stopPolling = () => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  };

  // Start polling when component mounts
  useEffect(() => {
    startPolling();
    // Cleanup polling on unmount
    return () => stopPolling();
  }, [playerId, navigate]);

  // Called when timer hits 0
  const handleTimeUp = () => {
    console.log("Timer ended for question:", currentQuestionIdRef.current);
  };

  // Handle user answering
  const handleAnswer = async (answer) => {
    try {
      await axios.put(
        `http://localhost:${BACKEND_PORT}/play/${playerId}/answer`,
        { answers: answer }
      );
      console.log("Answer submitted:", answer);
    } catch (err) {
      console.log("Error submitting answer:", err.response?.data?.error);
    }
  };

  if (isLoading) {
    return <div className="p-4 text-center">Loading question...</div>;
  }

  if (error) {
    return <div className="p-4 text-center text-red-500">{error}</div>;
  }

  if (!currQuestion) {
    return <div className="p-4">Loading question...</div>;
  }

  return (
    <div className="p-4">
      <PlayerQuestion
        playerId={playerId}
        questionData={currQuestion}
        onAnswer={handleAnswer}
        onTimeUp={handleTimeUp}
      />
    </div>
  );
}

export default PlayerGame;
