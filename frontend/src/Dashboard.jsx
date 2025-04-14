import { useEffect, useState } from "react";
import axios from "axios";
import { BACKEND_PORT } from "../backend.config.json";
import { useNavigate } from "react-router-dom";
import { fileToDataUrl } from "../helpers.js"



function Dashboard({ token }) {

  const [gamesList, setGamesList] = useState([]);
  const [newGameModal, setNewGameModal] = useState(false);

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

  const updateGames = async () => {
    try {
      await axios.put(`http://localhost:${BACKEND_PORT}/admin/games`, { games: updatedGames } ,{headers: {Authorization: `Bearer ${token}`}});
      setGamesList(updateGames);
    } catch (error) {
      console.log("Update games error: ", error.response.data.error);
    }
  }

  const handleCreateGame = () => {
    
  }

  const formatDuration = (duration) => {
    if (duration < 60) {
      return `${duration} s`;
    } else {
      const minutes = Math.floor(duration / 60);
      const seconds = duration % 60;
      return `${minutes}m ${seconds}s`
    }
  }

  const calcGameDuration = (questions) => {
    let totalDuration = 0;
    questions.forEach((question) => {
      totalDuration += question.duration;
    })
    return formatDuration(totalDuration);
  }

  const renderGames = () => {
    return gamesList.map((game) => {
      const numQuestions = game.questions.length;
      const gameDuration = calcGameDuration(game.questions);
      return (
        <div className="card bg-primary text-primary-content w-96" key={game.id}>
          <div className="card-body">
            <h2 className="card-title">{game.title}</h2>
            <p id="num-questions">{numQuestions} {numQuestions === 1 ? "Question" : "Questions"}</p>
            <p id="total-duration">{gameDuration}</p>
            <div className="card-actions justify-end">
              <button className="btn">Edit Game</button>
            </div>
          </div>
        </div>
      )
    })
    
  }


  return (
    <>
      <h1 className="text-3xl font-bold m-2">Dashboard</h1>
      <button id="dashboard-create-game" className="btn btn-success ml-2 mb-2" onClick={() => {document.getElementById("new-game-modal").showModal()}}>+ Create Game</button>
      <div className="grid grid-cols-2">
        {renderGames()}
      </div>
      

      {/* New Game Modal */}
      <dialog id="new-game-modal" className="modal">
        <div className="modal-box">
          <h3 className="font-bold text-lg">New Game</h3>
          
          <div className="modal-action">
            <form method="dialog">
              <button className="btn">Close</button>
              <button className="btn" onClick={handleCreateGame}>Create Game</button>
            </form>
          </div>
        </div>
      </dialog>
    </>
  );
}
export default Dashboard;
