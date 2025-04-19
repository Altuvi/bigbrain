import { createContext, useState } from "react";

export const GameSessionContext = createContext();

export function GameSessionProvider({ children }) {
  const [gameSession, setGameSession] = useState({});

  return (
    <GameSessionContext.Provider value={{ gameSession, setGameSession }}>
      {children}
    </GameSessionContext.Provider>
  );
}