import { Scene } from '@/components/Scene';
import { HUD } from '@/components/HUD';
import './App.css';

function App() {
  return (
    <div className="app">
      <Scene />
      <HUD />
      <div className="controls-hint">
        <span>?? Pitch</span>
        <span>?? Roll</span>
      </div>
    </div>
  );
}

export default App;
