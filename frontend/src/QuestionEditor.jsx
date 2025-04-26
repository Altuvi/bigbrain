import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { BACKEND_PORT } from "../backend.config.json";

import AnswerField from "./components/AnswerField";

function QuestionEditor() {
  const { gameId, questionId } = useParams(); // get game id and question id from url
  const [game, setGame] = useState(null); // game state object
  const [gameList, setGamesList] = useState([]); 
  // Initialise default question data object
  const [questionData, setQuestionData] = useState({
    id: Date.now(),
    type: "Single-choice",
    question: "New Question",
    duration: 30,
    points: 10,
    media: { image: "", youtube: "" },
    Answers: [{ Answer: "" }, { Answer: "" }],
    correctAnswers: [],
  });
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  // Call backend to fetch question by getting all games
  const fetchQuestion = async () => {
    try {
      const response = await axios.get(
        `http://localhost:${BACKEND_PORT}/admin/games/`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const allGames = response.data.games; // list of all games
      // Find game matching game id
      const currentGame = allGames.find((g) => g.id === parseInt(gameId));
      // Find question matching question id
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

  // Render effect on change in game id and question id
  useEffect(() => {
    fetchQuestion();
  }, [gameId, questionId]);

  useEffect(() => {
    // Make default answers to true and false for judgement type questions
    if (questionData.type === "Judgement") {
      setQuestionData({
        ...questionData,
        Answers: [{ Answer: "True" }, { Answer: "False" }],
        correctAnswers: [],
      });
    }

    // Make correct answer to only first item in the list for single-choice questions
    if (questionData.type === "Single-choice") {
      if (questionData.correctAnswers.length > 1) {
        setQuestionData({
          ...questionData,
          correctAnswers: questionData.correctAnswers.slice(0, 1),
        });
      }
    }
  }, [questionData.type]);

  // Default Answers field to have at least two Answer objects
  useEffect(() => {
    if (questionData.Answers.length === 0) {
      setQuestionData((prev) => ({
        ...prev,
        Answers: [{ Answer: "" }, { Answer: "" }],
      }));
    }
  }, [questionData.Answers]);

  // Update Answers value in questionData when admin interacts with the Answer fields
  const updateAnswer = (index, value) => {
    const updatedAnswers = [...questionData.Answers];
    updatedAnswers[index].Answer = value;
    setQuestionData({ ...questionData, Answers: updatedAnswers });
  };

  // Function to toggle if answer(s) are correct or not
  const toggleCorrectAnswer = (answer) => {
    if (!answer.trim()) return;
    const isCorrect = questionData.correctAnswers.includes(answer);

    let updatedCorrectAnswers;
    // Allow multiple answers to be correct for multiple-choice
    if (questionData.type === "Multiple-choice") {
      updatedCorrectAnswers = isCorrect
        ? questionData.correctAnswers.filter((a) => a !== answer)
        : [...questionData.correctAnswers, answer];
    } else {
      updatedCorrectAnswers = isCorrect ? [] : [answer]; // Only one correct answer
    }

    setQuestionData({ ...questionData, correctAnswers: updatedCorrectAnswers });
  };

  // Function when admin adds an answer
  const addAnswer = () => {
    if (
      (questionData.type === "Judgement" && questionData.Answers.length >= 2) ||
      questionData.Answers.length >= 6
    )
      return;

    if (questionData.Answers.length < 6) {
      setQuestionData({
        ...questionData,
        Answers: [...questionData.Answers, { Answer: "" }],
      });
    }
  };

  // Function when admin removes answers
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

  // Function for rendering Answers form
  const renderAnswersForm = () => (
    <div>
      <label className="label font-semibold mb-2">Answers (2–6):</label>
      {questionData.Answers.map((answerObj, index) => (
        <AnswerField
          key={index}
          index={index}
          name={`correctAnswer-${questionData.id}`}
          answer={answerObj.Answer}
          isCorrect={questionData.correctAnswers.includes(answerObj.Answer)}
          type={questionData.type}
          onChange={updateAnswer}
          onToggleCorrect={toggleCorrectAnswer}
          onRemove={removeAnswer}
          disableRemove={questionData.Answers.length <= 2}
        />
      ))}
      {/* Ensure 2-6 Answers for single and multiple-choice and 2 Answers only for judgement questions */}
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

  const isFormValid = questionData.Answers.every((a) => a.Answer.trim());

  // Call backend to submit updated questions
  const handleSubmit = () => {
    const updatedGame = {
      ...game,
      questions: game.questions.map((q) =>
        parseInt(q.id) === parseInt(questionData.id) ? questionData : q
      ),
    };

    const updatedGamesList = gameList.map((g) =>
      parseInt(g.id) === parseInt(gameId) ? updatedGame : g
    );

    try {
      axios.put(
        `http://localhost:${BACKEND_PORT}/admin/games/`,
        { games: updatedGamesList },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      navigate(`/game/${gameId}`);
    } catch (error) {
      console.error("Error updating question:", error.response.data.error);
    }
  };

  const renderQuestionForm = () => {
    return (
      <>
        {/* Question Type field */}
        <div id="edit-question-type" className="form-control flex gap-2">
          <label className="label font-semibold">Question Type: </label>
          <select
            className="select select-bordered"
            value={questionData.type}
            onChange={(e) =>
              setQuestionData({ ...questionData, type: e.target.value })
            }
            required
          >
            <option>Single-choice</option>
            <option>Multiple-choice</option>
            <option>Judgement</option>
          </select>
        </div>

        {/* Question Text field */}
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
            required
          >
            {questionData.question}
          </textarea>
        </div>

        {/* Question Time Limit field */}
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
            required
          />
        </div>

        {/* Question Points field */}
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
            required
          />
        </div>

        {/* Youtube field */}
        <div className="form-control flex gap-2">
          <label className="label font-semibold">YouTube URL (optional):</label>
          <input
            type="url"
            className="input input-bordered"
            value={questionData.media.youtube}
            onChange={(e) =>
              setQuestionData({
                ...questionData,
                media: { ...questionData.media, youtube: e.target.value },
              })
            }
          />
        </div>

        {/* Image field */}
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
        <h1 className="text-2xl font-bold mb-2">Edit Question</h1>
        <div className="flex flex-col gap-4">{renderQuestionForm()}</div>
        <button
          className="btn btn-primary mt-4"
          onClick={handleSubmit}
          disabled={!isFormValid}
        >
          Save Changes
        </button>
      </div>
    </>
  );
}

export default QuestionEditor;
