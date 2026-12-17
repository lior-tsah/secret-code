import { useSettings } from '../SettingsContext';
import { LEVELS, colorsForLevel } from '../game';
import Button from '../components/Button';

export default function Settings({ navigate }) {
  const { t, level, setLevel, lang, setLang } = useSettings();

  return (
    <div className="page">
      <header className="page__head">
        <button className="icon-btn" onClick={() => navigate('menu')}>
          <span className="icon-btn__chev" aria-hidden>‹</span>
          <span className="icon-btn__label">{t.backBtn}</span>
        </button>
        <h1 className="page__title">{t.settings}</h1>
        <span className="topbar__spacer" />
      </header>

      <section className="card">
        <h2 className="card__title">{t.levelLabel}</h2>
        <div className="options" role="radiogroup">
          {LEVELS.map((l) => (
            <button
              key={l.id}
              role="radio"
              aria-checked={level === l.id}
              className={`option ${level === l.id ? 'option--on' : ''}`}
              onClick={() => setLevel(l.id)}
            >
              <span className="option__name">{t[l.key]}</span>
              <span className="option__dots">
                {colorsForLevel(l.id).map((c) => (
                  <i key={c.id} style={{ background: c.color }} />
                ))}
              </span>
              <span className="option__sub">{t.colorsCount(l.colors)}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="card__title">{t.languageLabel}</h2>
        <div className="segmented" role="radiogroup">
          {[
            { v: 'en', label: 'English' },
            { v: 'he', label: 'עברית' },
          ].map((o) => (
            <button
              key={o.v}
              role="radio"
              aria-checked={lang === o.v}
              className={lang === o.v ? 'on' : ''}
              onClick={() => setLang(o.v)}
            >
              {o.label}
            </button>
          ))}
        </div>
      </section>

      <div className="page__foot">
        <Button variant="secondary" onClick={() => navigate('rules')}>{t.rulesBtn}</Button>
        <Button onClick={() => navigate('game')}>{t.startGameBtn}</Button>
      </div>
    </div>
  );
}
