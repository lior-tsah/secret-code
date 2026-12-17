import { useSettings } from '../SettingsContext';
import { LEVELS } from '../game';
import Logo from '../components/Logo';
import Button from '../components/Button';

export default function Menu({ navigate }) {
  const { t, level, best } = useSettings();
  return (
    <div className="menu">
      <div className="menu__hero">
        <Logo />
        <h1 className="title">{t.mainTitle}</h1>
        <p className="tagline">{t.tagline}</p>
      </div>

      <div className="menu__actions">
        <Button size="lg" onClick={() => navigate('game')}>
          {t.startGameBtn}
        </Button>
        <div className="menu__row">
          <Button variant="secondary" onClick={() => navigate('rules')}>{t.rulesBtn}</Button>
          <Button variant="secondary" onClick={() => navigate('settings')}>{t.gameSettings}</Button>
        </div>
        <p className="menu__meta">
          <span className="chip">{t[LEVELS[level].key]} · {t.colorsCount(LEVELS[level].colors)}</span>
          {best[level] && (
            <span className="chip chip--gold">★ {t.bestScore}: {best[level]} {t.turnsUnit}</span>
          )}
        </p>
      </div>
    </div>
  );
}
