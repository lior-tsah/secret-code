import { useState } from 'react';
import Menu from './screens/Menu';
import Game from './screens/Game';
import Rules from './screens/Rules';
import Settings from './screens/Settings';

// The native stack navigator is replaced by a tiny screen switch —
// the app has no deep links, so a router would be overkill.
export default function App() {
  const [screen, setScreen] = useState({ name: 'menu', from: null });
  const [gameKey, setGameKey] = useState(0);

  const navigate = (name) => {
    if (name === 'game') setGameKey((k) => k + 1); // fresh game every time
    setScreen((s) => ({ name, from: s.name }));
  };

  const screens = {
    menu: <Menu navigate={navigate} />,
    game: <Game key={gameKey} navigate={navigate} />,
    rules: <Rules navigate={navigate} back={screen.from === 'settings' ? 'settings' : 'menu'} />,
    settings: <Settings navigate={navigate} />,
  };

  return (
    <div className="app">
      <div className="screen" key={screen.name}>
        {screens[screen.name]}
      </div>
    </div>
  );
}
