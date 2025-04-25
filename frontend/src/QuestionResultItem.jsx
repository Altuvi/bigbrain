import { calculateTimeTaken } from "./utils/calculateTimeTaken";

function QuestionResultItem({ questionNumber, result }) {
  const { answers, correct, answeredAt, questionStartedAt } = result;
  const timeTaken = calculateTimeTaken(questionStartedAt, answeredAt);
  const playerAnswerDisplay =
    answers && answers.length > 0 ? answers.join(", ") : "No answer submitted";

  return (
    <div
      className={`p-4 rounded-lg shadow mb-4 border-l-4 ${
        correct
          ? "bg-green-50 dark:bg-green-900 border-green-500"
          : "bg-red-50 dark:bg-red-900 border-red-500"
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
          Question {questionNumber}
        </h3>
        {correct ? (
          <span className="text-xs font-bold inline-flex items-center px-2.5 py-0.5 rounded-full bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 mr-1"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
            Correct
          </span>
        ) : (
          <span className="text-xs font-bold inline-flex items-center px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 mr-1"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
            Incorrect
          </span>
        )}
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
        <span className="font-medium">Your Answer:</span> {playerAnswerDisplay}
      </p>
      {timeTaken !== null && (
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Answered in {timeTaken}s
        </p>
      )}
      {!correct && (
        <p className="text-xs text-red-600 dark:text-red-400 mt-1 italic">
          Your answer was incorrect.
        </p>
      )}
    </div>
  );
}

export default QuestionResultItem;
