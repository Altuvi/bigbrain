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

  const startAnswerPolling = () => {
    stopAnswerPolling(); // Clear any previous polling

    // Immediately try fetching once
    fetchCorrectAnswers().then((success) => {
      console.log("Success:", success);
      if (!success) {
        console.log("Success:", success);
        console.log("Answer Poll Ref", answerPollIntervalRef.current);
        // If initial fetch failed (likely 'not available yet'), start interval
        answerPollIntervalRef.current = setInterval(async () => {
          // Check if we are still relevant (correct question, results shown)
          console.log(currentManagedQuestionId.current, questionData.id);
          console.log(showResults);
          if (
            showResultsRef.current &&
            currentManagedQuestionId.current === questionData?.id
          ) {
            console.log("Polling");

            const fetched = await fetchCorrectAnswers();
            if (fetched) {
              stopAnswerPolling(); // Stop polling once successful
            }
          } else {
            // If results aren't shown anymore or question changed, stop polling
            stopAnswerPolling();
          }
        }, 1500); // Poll every 1.5 seconds
      }
    });
  };

  // --- Function to Stop Polling for Answers ---
  const stopAnswerPolling = () => {
    if (answerPollIntervalRef.current) {
      clearInterval(answerPollIntervalRef.current);
      answerPollIntervalRef.current = null;
      setIsFetchingAnswers(false); // Reset fetching state if polling stops
    }
  };

  const handleAnswerClick = (answer) => {
    if (timeLeft <= 0 || showResults) return;

    let updatedAnswers;

    if (isMultipleChoice) {
      const isSelected = selectedAnswers.includes(answer);
      updatedAnswers = isSelected
        ? selectedAnswers.filter((a) => a !== answer) // Remove if selected
        : [...selectedAnswers, answer]; // Add if not selected
    } else {
      updatedAnswers = [answer]; // Single/Judgement questions
    }

    setSelectedAnswers(updatedAnswers);
    onAnswer(updatedAnswers); // notify PlayerGame of selection
  };

  const renderMedia = () => {
    if (questionData.media?.youtube) {
      return (
        <div className="my-4">
          <ReactPlayer url={questionData.media.youtube} controls={true} />
        </div>
      );
    } else if (questionData.media?.image) {
      return (
        <img
          src={questionData.media.image}
          alt="Question Image"
          className="my-4 max-h-60 rounded shadow"
        />
      );
    }
    return null;
  };

  const isCorrect = (answer) => correctAnswers.includes(answer);
  const isSelected = (answer) => selectedAnswers.includes(answer);

  // Handle case where questionData might initially be null/undefined
  if (!questionData) {
    // Handle case where questionData might yet to be initialised
    return <div className="p-4 text-center">Waiting for question data...</div>;
  }

  return (
    <div className="p-4 max-w-xl mx-auto">
      {/* Question Text */}
      <h2 className="text-xl sm:text-2xl font-bold mb-3 text-gray-900 dark:text-gray-100">
        {questionData.question}
      </h2>

      {/* Media */}
      {renderMedia()}

      {/* Timer */}
      <div className="text-lg font-semibold text-center mb-4">
        ⏱ Time left: {timeLeft}s
      </div>

      {/* Answer Options List */}
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {questionData.Answers.map((a, index) => {
          let baseClassName =
            "border rounded p-3 text-center transition duration-200 text-sm sm:text-base font-medium ";
          let stateClassName = "";
          // Disable interaction if results are shown OR time is up but answers haven't arrived yet
          let interactionClassName =
            showResults || timeLeft <= 0
              ? "cursor-not-allowed"
              : "cursor-pointer";

          if (showResults) {
            // Results styling
            if (isCorrect(a.Answer)) {
              stateClassName =
                "bg-green-100 dark:bg-green-900 border-green-400 dark:border-green-700 text-green-800 dark:text-green-100 ring-1 ring-green-500";
            } else if (isSelected(a.Answer)) {
              stateClassName =
                "bg-red-100 dark:bg-red-900 border-red-400 dark:border-red-700 text-red-800 dark:text-red-100 ring-1 ring-red-500";
            } else {
              stateClassName =
                "bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 opacity-60";
            }
          } else {
            // Answering Styling
            if (isSelected(a.Answer)) {
              stateClassName =
                "bg-blue-500 dark:bg-blue-600 border-blue-600 dark:border-blue-700 text-white ring-2 ring-blue-300 dark:ring-blue-400"; // Selected
            } else {
              stateClassName =
                "bg-white dark:bg-gray-600 border-gray-300 dark:border-gray-500 text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-500"; // Default/Hover
            }
          }

          return (
            <li
              key={`${questionData.id}-${a.Answer}-${index}`}
              onClick={() => handleAnswerClick(a.Answer)}
              className={`${baseClassName} ${stateClassName} ${interactionClassName}`}
            >
              {a.Answer}
            </li>
          );
        })}
      </ul>

      {/* Results message */}
      {showResults && (
        <div className="text-green-400 text-center mt-4 font-semibold">
          {correctAnswers.length > 0
            ? "Results shown above. "
            : isFetchingAnswers
              ? "Fetching results..."
              : "Time's up! Waiting for results... "}
          Waiting for next question...
        </div>
      )}
    </div>
  );
}

export default PlayerQuestion;
