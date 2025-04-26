import { calculateTimeTaken } from "../utils/calculateTimeTaken";

function QuestionResultItem({ questionNumber, result }) {
  const { answers, correct, answeredAt, questionStartedAt } = result; // dereference fields from result object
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
            
            Correct
          </span>
        ) : (
          <span className="text-xs font-bold inline-flex items-center px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100">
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
