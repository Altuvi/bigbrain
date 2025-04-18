import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { BACKEND_PORT } from "../backend.config.json";

function QuestionEditor() {
  const { gameId, questionId } = useParams();
  const [game, setGame] = useState(null);
  const [gameList, setGamesList] = useState([]);
  const [questionData, setQuestionData] = useState({
    id: Date.now(),
    type: "Single-choice",
    question: "New Question",
    duration: 30,
    points: 10,
    media: { image: "", youtube: "" },
    Answers: [{ Answer: "" }, { Answer: "" }],
    correctAnswers: []
  });
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  // const email = localStorage.getItem("email");

  const fetchQuestion = async () => {
    try {
      const response = await axios.get(
        `http://localhost:${BACKEND_PORT}/admin/games/`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const allGames = response.data.games;
      const currentGame = allGames.find((g) => g.id === parseInt(gameId));
      const currentQuestion = currentGame.questions.find(
        (q) => q.id === parseInt(questionId)
      );
      setGamesList(allGames); // Store the full list
      setGame(currentGame); // Store the specific game being edited
      setQuestionData(currentQuestion); // Store the specific question being edited
    } catch (error) {
      console.error("Error fetching game data:", error.response.data.error);
    }
  };

  useEffect(() => {
    fetchQuestion();
  }, [gameId, questionId]);

  const updateAnswer = (index, value) => {
    const updatedAnswers = [...questionData.Answers];
    updatedAnswers[index].Answer = value;
    setQuestionData({ ...questionData, Answers: updatedAnswers });
  };

  const toggleCorrectAnswer = (answer) => {
    const isCorrect = questionData.correctAnswers.includes(answer);
    const updatedCorrectAnswers = isCorrect
      ? questionData.correctAnswers.filter((a) => a !== answer)
      : [...questionData.correctAnswers, answer];

    setQuestionData({ ...questionData, correctAnswers: updatedCorrectAnswers });
  };

  const addAnswer = () => {
    if ((questionData.type === "Judgement" && questionData.Answers.length >= 2) || questionData.Answers.length >= 6)
      return;

    if (questionData.Answers.length < 6) {
      setQuestionData({
        ...questionData,
        Answers: [...questionData.Answers, { Answer: "" }],
      });
    }
  };

  const removeAnswer = (index) => {
    if (questionData.Answers.length > 2) {
      const updatedAnswers = questionData.Answers.filter((_, i) => i !== index);
      const updatedCorrect = questionData.correctAnswers.filter(
        (a) => a !== questionData.Answers[index].Answer
      );

      setQuestionData({
        ...questionData,
        Answers: updatedAnswers,
        correctAnswers: updatedCorrect,
      });
    }
  };

  const renderAnswersForm = () => (
    <div>
      <label className="label font-semibold mb-2">Answers (2–6):</label>
      {questionData.Answers.map((answerObj, index) => (
        <div key={index} className="flex items-center gap-2 mb-2">
          <input
            type="text"
            className="input input-bordered flex-1"
            placeholder={`Answer ${index + 1}`}
            value={answerObj.Answer}
            onChange={(e) => updateAnswer(index, e.target.value)}
          />
          <input
            type={questionData.type === "Multiple-choice" ? "checkbox" : "radio"}
            name="correctAnswer"
            className="checkbox"
            checked={questionData.correctAnswers.includes(answerObj.Answer)}
            onChange={() => toggleCorrectAnswer(answerObj.Answer)}
          />
          {questionData.Answers.length > 2 && (
            <button
              className="btn btn-xs btn-error"
              onClick={() => removeAnswer(index)}
            >
              ✕
            </button>
          )}
        </div>
      ))}
      {questionData.Answers.length < 6 &&
        !(
          questionData.type === "Judgement" && questionData.Answers.length >= 2
        ) && (
        <button className="btn btn-sm btn-accent mt-2" onClick={addAnswer}>
            + Add Answer
        </button>
      )}
    </div>
  );

  const handleSubmit = () => {
    // TODO: Send updated question data to backend
    console.log("Submitting", questionData);
  };

  const renderQuestionForm = () => {
    return (
      <>
        <div id="edit-question-type" className="form-control flex gap-2">
          <label className="label font-semibold">Question Type: </label>
          <select
            className="select select-bordered"
            value={questionData.type}
            onChange={(e) =>
              setQuestionData({ ...questionData, type: e.target.value })
            }
          >
            <option>Single-choice</option>
            <option>Multiple-choice</option>
            <option>Judgement</option>
          </select>
        </div>

        <div id="edit-question-text" className="form-control flex gap-2">
          <label className="label font-semibold">Question Text:</label>
          <textarea
            name="question-text"
            id="question-text"
            className="textarea textarea-bordered"
            value={questionData.question}
            onChange={(e) =>
              setQuestionData({ ...questionData, question: e.target.value })
            }
          >
            {questionData.question}
          </textarea>
        </div>

        <div className="form-control flex gap-2">
          <label className="label font-semibold">Time Limit (seconds):</label>
          <input
            type="number"
            className="input input-bordered"
            value={questionData.duration}
            onChange={(e) =>
              setQuestionData({
                ...questionData,
                duration: parseInt(e.target.value),
              })
            }
          />
        </div>
        <div className="form-control flex gap-2">
          <label className="label font-semibold">Points:</label>
          <input
            type="number"
            className="input input-bordered"
            value={questionData.points}
            onChange={(e) =>
              setQuestionData({
                ...questionData,
                points: parseInt(e.target.value),
              })
            }
          />
        </div>

        <div className="form-control flex gap-2">
          <label className="label font-semibold">YouTube URL (optional):</label>
          <input
            type="url"
            className="input input-bordered"
            value={questionData.media.url}
            onChange={(e) =>
              setQuestionData({
                ...questionData,
                media: { ...questionData.media, youtube: e.target.value },
              })
            }
          />
        </div>

        <div className="form-control flex gap-2">
          <label className="label font-semibold">Image URL (optional):</label>
          <input
            type="url"
            className="input input-bordered"
            value={questionData.media.image}
            onChange={(e) =>
              setQuestionData({
                ...questionData,
                media: { ...questionData.media, image: e.target.value },
              })
            }
          />
        </div>

        {renderAnswersForm()}
      </>
    );
  };

  return (
    <>
      <button
        className="btn btn-secondary m-4"
        onClick={() => navigate(`/game/${gameId}`)}
      >
        ← Back to Game Editor
      </button>

      <div className="m-4">
        <h1 className="text-2xl font-bold mb-2">Edit Game</h1>
        <div className="flex flex-col gap-4">{renderQuestionForm()}</div>
        <button className="btn btn-primary mt-4" onClick={handleSubmit}>
          Save Changes
        </button>
      </div>
    </>
  );
}

export default QuestionEditor;
