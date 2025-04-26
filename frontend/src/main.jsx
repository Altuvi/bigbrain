import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { GameSessionProvider } from "./contexts/GameSessionProvider.jsx";
import { BrowserRouter as Router } from "react-router-dom";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <GameSessionProvider>
      <Router>
        <App />
      </Router>
    </GameSessionProvider>
  </StrictMode>
);
