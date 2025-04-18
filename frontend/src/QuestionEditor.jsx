import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { BACKEND_PORT } from "../backend.config.json";

function QuestionEditor() {
  const { gameId, questionIndex } = useParams();
  const [question, setQuestion] = useState(null);
  const [gameList, setGamesList] = useState([]);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  // const email = localStorage.getItem("email");

  const fetchGame = async () => {
    try {
      const response = await axios.get(
        `http://localhost:${BACKEND_PORT}/admin/games/`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const gameData = response.data.games.find(
        (game) => game.id === parseInt(gameId)
      );
      setGamesList(response.data.games);
      setQuestion(gameData.questions[parseInt(questionIndex)]);
    } catch (error) {
      console.error("Error fetching game data:", error.response.data.error);
    }
  };

  useEffect(() => {
    fetchGame();
  }, [gameId]);
}

export default QuestionEditor;
