import axios from "axios";
import { useParams } from "react-router-dom";
import { BACKEND_PORT } from "../backend.config.json";
import { useEffect, useState } from "react";

import QuestionResultItem from "./components/QuestionResultItem";

function PlayerResults() {
  const { playerId } = useParams();

  const [results, setResults] = useState([]); // results state array
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Call backend to fetch player results
    const fetchResults = async () => {
      if (!playerId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const response = await axios.get(
          `http://localhost:${BACKEND_PORT}/play/${playerId}/results`
        );
        if (Array.isArray(response.data)) {
          setResults(response.data);
        } else {
          console.error("API did not return an array:", response.data);
        }
      } catch (err) {
        console.error("Error fetching player results:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [playerId]);

  // Calculate score
  const totalQuestions = results.length;
  const correctCount = results.filter((r) => r.correct).length;

  // Render Logic 
  if (loading) {
    return (
      <div className="p-6 text-center">
        Loading results...{" "}
        <span className="loading loading-spinner loading-sm"></span>
      </div>
    );
  }

  // Main results display
  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-center mb-6 text-gray-800 dark:text-gray-100">
        Your Results
      </h1>

      {/* Summary Score Card */}
      <div className="card bg-base-100 dark:bg-base-300 shadow-xl mb-8">
        <div className="card-body items-center text-center">
          <h2 className="card-title text-xl">Game Summary</h2>
          <p className="text-4xl font-bold my-3">
            <span
              className={
                correctCount > totalQuestions / 2
                  ? "text-success"
                  : "text-error"
              }
            >
              {correctCount}
            </span>
            <span className="text-2xl text-base-content opacity-70">
              {" "}
              / {totalQuestions}
            </span>
          </p>
          <p className="text-lg">Questions Answered Correctly</p>
        </div>
      </div>

      {/* Detailed Question Results */}
      <h2 className="text-2xl font-semibold mb-4 text-gray-700 dark:text-gray-200">
        Question Breakdown
      </h2>
      <div>
        {results.map((result, index) => (
          <QuestionResultItem
            key={`result-${index}`}
            questionNumber={index + 1}
            result={result}
          />
        ))}
      </div>
    </div>
  );
}

export default PlayerResults;
