import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { BACKEND_PORT } from "../backend.config.json";

function GameEditor() {
  const { gameId } = useParams();
  const [game, setGame] = useState(null);

  useEffect(() => {
    const fetchGame = async () => {
      try {
        const response = await axios.get(
          `http://localhost:${BACKEND_PORT}/admin/games/`
        );
        const gameData = response.data.games.find((game) => game.gameId === gameId);
        console.log(gameData);
        setGame(gameData);
      } catch (error) {
        console.error("Error fetching game data:", error);
      }
    };

    fetchGame();
  }, [gameId]);


  // return (
  //   <>
  //     <h1>{game.title}</h1>
  //     <h2>Game ID: {gameId}</h2>
  //     <h2>Date Created: {game.dateCreated}</h2>
  //     <h2>{game.questions.length} Question{game.questions.length === 1 ? "" : "s"}</h2>
  //   </>
  // )

}

export default GameEditor;
