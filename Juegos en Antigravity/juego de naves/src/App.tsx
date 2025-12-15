import GameCanvas from './components/GameCanvas';

function App() {
  return (
    <div className="game-wrapper" style={{ position: 'relative', width: '100vw', height: '100vh' }}>
      <GameCanvas />
      {/* UI Overlay will be added here later */}
    </div>
  );
}

export default App;
