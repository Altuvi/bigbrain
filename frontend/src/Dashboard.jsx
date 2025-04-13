import { useEffect, useState } from "react";
import axios from "axios";
import { BACKEND_PORT } from "../backend.config.json";
import { useNavigate } from "react-router-dom";
import { fileToDataUrl } from "../helpers.js"



function Dashboard({ token }) {

  const [gamesList, setGamesList] = useState([]);

  useEffect(() => {
    if (token) {
      getGames();
    }
  }, [token]);

  const getGames = async () => {
    try {
      const response = await axios.get(`http://localhost:${BACKEND_PORT}/admin/games`, {headers: {Authorization: `Bearer ${token}`}});
      setGamesList(response.data.games);
    } catch (error) {
      console.log(error);
    }
  }

  const formatDuration = (duration) => {
    if (duration < 60) {
      return `${duration} secs`;
    }
  }

  const calcGameDuration = (questions) => {
    let totalDuration = 0;
    questions.forEach((question) => {
      totalDuration += question.duration;
    })
    return formatDuration(totalDuration);
  }

  const renderGames = (gamesList) => {
    gamesList.forEach((game) => {
      const numQuestions = game.questions.length;
      const gameDuration = calcGameDuration(game.questions);
      return (
        <div className="card bg-primary text-primary-content w-96" id={game.id}>
          <div className="card-body">
            <h2 className="card-title">{game.title}</h2>
            <p id="num-questions">{numQuestions} Questions</p>
            <p id="total-duration">{gameDuration}</p>
            <div className="card-actions justify-end">
              <button className="btn">Buy Now</button>
            </div>
          </div>
        </div>
      )
    })
    
  }


  return (
    <>
      <h1 className="text-3xl font-bold">Dashboard</h1>
      {renderGames}
    </>
  );
}
export default Dashboard;
