import { useEffect, useState } from "react";
import ReactPlayer from "react-player";

function PlayerQuestion({ questionData, onAnswer }) {
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [timeLeft, setTimeLeft] = useState(questionData.duration);

  // Countdown timer logic
  useEffect(() => {
    const endTime = new Date(questionData.isoTimeLastQuestionStarted).getTime() + questionData.duration * 1000;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const remaining = Math.max(0, Math.ceil((endTime - now) / 1000));
      setTimeLeft(remaining);
      if (remaining <= 0) clearInterval(interval);
    }, 250);

    return () => clearInterval(interval);
  }, [questionData]);

  const handleAnswerClick = (answer) => {
    if (timeLeft === 0) return;
    setSelectedAnswer(answer);
    onAnswer(answer); // send to server immediately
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
          alt="Question"
          className="my-4 max-h-60 rounded shadow"
        />
      );
    }
    return null;
  };

  return (
    <div className="p-4 max-w-xl mx-auto">
      <h2 className="text-2xl font-bold mb-2">{questionData.question}</h2>

      {renderMedia()}

      <div className="text-lg font-semibold text-center mb-4">
        ⏱ Time left: {timeLeft}s
      </div>

      <ul className="grid grid-cols-2 gap-4">
        {questionData.Answers.map((a, index) => (
          <li
            key={index}
            onClick={() => handleAnswerClick(a.Answer)}
            className={`cursor-pointer border rounded p-3 text-center transition duration-200 ${
              selectedAnswer === a.Answer
                ? "bg-blue-500 text-white border-blue-600"
                : "bg-gray-100 hover:bg-gray-200"
            }`}
          >
            {a.Answer}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PlayerQuestion;
