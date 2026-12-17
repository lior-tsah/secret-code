import { useState } from 'react';
import { useSettings } from './SettingsContext';
import Menu from './screens/Menu';
import Game from './screens/Game';
import Rules from './screens/Rules';
import Settings from './screens/Settings';

// The native stack navigator is replaced by a tiny screen switch —
// the app has no deep links, so a router would be overkill.
export default function App() {
  const [screen, setScreen] = useState({ name: 'menu', from: null });
  const [gameKey, setGameKey] = useState(0);
  const { t } = useSettings();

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

      {/* Phones held sideways: CSS shows this cover instead of the game (portrait only) */}
      <div className="rotate" dir={t.dir} role="alert">
        <svg className="rotate__phone" viewBox="0 0 48 48" aria-hidden>
          <rect x="14" y="4" width="20" height="40" rx="4" fill="none" stroke="currentColor" strokeWidth="3" />
          <circle cx="24" cy="38" r="2" fill="currentColor" />
        </svg>
        <p>{t.rotatePhone}</p>
      </div>
    </div>
  );
}
