import { useEffect, useState } from "react";
import { csvUrl, fetchState, resetGame, sendCommand } from "./api/client";

import Controls from "./components/Controls";
import Grid from "./components/Grid";
import StatusBar from "./components/StatusBar";

export default function App() {
  const [gameState, setGameState] = useState(null);
  const [solved, setSolved] = useState(false);
  const [error, setError] = useState(null);

  const load = async () => {
    const data = await fetchState();
    setGameState(data.state);
    setSolved(data.solved);
  };

  useEffect(() => {
    load();
  }, []);

  const onCommand = async (payload) => {
    setError(null);
    const { res, data } = await sendCommand(payload);

    if (!res.ok) {
      setError(data.error || "Command failed");
    }

    setGameState(data.state);
    setSolved(data.solved);
  };

  const onReset = async () => {
    const data = await resetGame();
    setGameState(data.state);
    setSolved(data.solved);
    setError(null);
  };

  if (!gameState) return <div style={{ padding: 20 }}>Loading...</div>;

  return (
    <div style={{ padding: 20, fontFamily: "Arial" }}>
      <h2 style={{ marginBottom: 6 }}>Robot Grid</h2>

      <StatusBar solved={solved} error={error} holding={gameState.robot.holding} />

      <Grid state={gameState} />

      <Controls onCommand={onCommand} onReset={onReset} />

      <div style={{ marginTop: 16 }}>
        <a href={csvUrl()} target="_blank" rel="noreferrer">
          Download CSV History
        </a>
      </div>
    </div>
  );
}
