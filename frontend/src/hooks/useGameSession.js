import { useContext } from "react";
import { GameSessionContext } from "../contexts/GameSessionProvider";

export function useGameSession() {
  return useContext(GameSessionContext);
}