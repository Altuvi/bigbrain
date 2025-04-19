import { BrowserRouter as Router } from "react-router-dom";
import Pages from "./Pages";
import "./App.css";
import { GameSessionProvider } from "./contexts/GameSessionProvider";

function App() {
  return (
    <GameSessionProvider>
      <Router>
        <Pages />
      </Router>
    </GameSessionProvider>
  );
}

export default App;
