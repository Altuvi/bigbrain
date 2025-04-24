import { useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

import { BACKEND_PORT } from "../backend.config.json";

function PlayerGame() {
  const {sessionId, playerId} = useParams();
  const [currQuestion, setCurrQuestion] = useState(null);

  

  const getQuestion = async (playerId) => {
    try {
      const response = await axios.get(`http://localhost:${BACKEND_PORT}/play/${playerId}/question`)
      const question = response.data;
      console.log("Question data:", question);
    } catch (error) {
      console.log("Error fetching current question:", error.response.data.error);
    }
  }

  getQuestion(playerId);

}

export default PlayerGame;