import { useEffect, useRef, useState } from "react";
import ReactPlayer from "react-player";
import axios from "axios";
import { BACKEND_PORT } from "../backend.config.json";

function PlayerQuestion({ playerId, questionData, onAnswer, onTimeUp }) {
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(questionData?.duration || 0);
  const [showResults, setShowResults] = useState(false);
  const [correctAnswers, setCorrectAnswers] = useState([]);
  const [isFetchingAnswers, setIsFetchingAnswers] = useState(false);

  const timerIntervalRef = useRef(null); // hold interval ID
  const answerPollIntervalRef = useRef(null); // Ref for answer polling interval
  const currentManagedQuestionId = useRef(questionData?.id); // track question Id the component is currently managing
  const showResultsRef = useRef(showResults);

  // Determine question type
  const isMultipleChoice = questionData?.type === "Multiple-choice";

  // Effect to reset state when the question changes
  useEffect(() => {
    if (!questionData) return;

    const isNewQuestion = currentManagedQuestionId.current !== questionData.id;

    if (isNewQuestion) {
      // States reset
      setSelectedAnswers([]);
      setShowResults(false);
      setCorrectAnswers([]);
      setTimeLeft(questionData.duration);
      currentManagedQuestionId.current = questionData.id; // Update ref

      // Clear any existing timer for new question
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }

    // --- Timer Setup Logic ---
    const shouldTimerRun = timeLeft > 0 && !showResults;

    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    if (shouldTimerRun) {
      // Calculate the correct end time based on the PROPS passed in THIS render cycle
      const endTime =
        new Date(questionData.isoTimeLastQuestionStarted).getTime() +
        questionData.duration * 1000;

      timerIntervalRef.current = setInterval(() => {
        const now = new Date().getTime();
        // Calculate remaining based on the fixed endTime
        const remaining = Math.max(0, Math.ceil((endTime - now) / 1000));

        setTimeLeft((prevTimeLeft) => {
          // Only update if the value actually changed
          if (prevTimeLeft === remaining) {
            return prevTimeLeft;
          }
          // If timer reaches 0 inside this update
          if (remaining <= 0 && prevTimeLeft > 0) {
            if (timerIntervalRef.current) {
              clearInterval(timerIntervalRef.current);
              timerIntervalRef.current = null;
            }
            setShowResults(true); // Show results UI state immediately

            // *** START Polling for answers instead of single fetch ***
            startAnswerPolling();

            onTimeUp?.(); // Call parent callback
          }
          return remaining; // Return the new time
        });
      }, 250); // Interval duration
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current); // Clear interval on unmount or before next run
        timerIntervalRef.current = null;
      }
      stopAnswerPolling(); // Cleanup for answer polling
    };
  }, [
    questionData?.id, // Use specific ID if available
    questionData?.isoTimeLastQuestionStarted, // Use start time
    questionData?.duration, // Use duration
    playerId, // Needed for fetchCorrectAnswers
    onTimeUp, // Function prop used
  ]); // Rerun effect when props change

  // --- Stop polling if a new question arrives ---
  useEffect(() => {
    stopAnswerPolling();
  }, [questionData?.id]);

  // *** Keep ref synced with state ***
  useEffect(() => {
    showResultsRef.current = showResults;
  }, [showResults]);

  // Fetch correct answers from backend
  const fetchCorrectAnswers = async () => {
    if (!playerId || isFetchingAnswers) return;

    setIsFetchingAnswers(true);
    try {
      const response = await axios.get(
        `http://localhost:${BACKEND_PORT}/play/${playerId}/answer`
      );
      setCorrectAnswers(response.data.answers);
      setIsFetchingAnswers(false);
      return true;
    } catch (error) {
      setIsFetchingAnswers(false);
      const errMessage = error.response.data.error;
      console.error("Error fetching correct answers:", errMessage);
      if (errMessage == "Answers are not available yet") {
        return false;
      }
    }
  };
}

export default PlayerQuestion;
