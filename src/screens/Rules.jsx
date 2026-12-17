import { useSettings } from '../SettingsContext';
import Peg from '../components/Peg';
import Pins from '../components/Pins';
import { Results } from '../game';
import Button from '../components/Button';

export default function Rules({ navigate, back }) {
  const { t } = useSettings();
  const { Bull, Hit, Empty } = Results;

  return (
    <div className="page">
      <header className="page__head">
        <button className="icon-btn" onClick={() => navigate(back)}>
          <span className="icon-btn__chev" aria-hidden>‹</span>
          <span className="icon-btn__label">{t.backBtn}</span>
        </button>
        <h1 className="page__title">{t.ruleTitle}</h1>
        <span className="topbar__spacer" />
      </header>

      <div className="rules">
        <section className="card">
          <h2 className="card__title"><span className="step">1</span>{t.ruleSubTitle1}</h2>
          <p>{t.text1}</p>
          <p>{t.text2}</p>
        </section>

        <section className="card">
          <h2 className="card__title"><span className="step">2</span>{t.ruleSubTitle2}</h2>
          <p>{t.text3}</p>
          <p>{t.text4}</p>
          <div className="example">
            <div className="example__row">
              <Peg color="#ef3b4f" /><Peg color="#3ddc97" /><Peg color="#ffd23f" /><Peg color="#9b5de5" />
              <Pins result={[Bull, Hit, Empty, Empty]} t={t} />
            </div>
          </div>
          <ul className="hint-list">
            <li><i className="pin pin--bull" /> {t.text5bull}</li>
            <li><i className="pin pin--hit" /> {t.text5hit}</li>
            <li>🏆 {t.text5win}</li>
          </ul>
        </section>

        <section className="card">
          <h2 className="card__title"><span className="step">3</span>{t.ruleSubTitle3}</h2>
          <p>{t.text6}</p>
        </section>
      </div>

      <div className="page__foot">
        <Button onClick={() => navigate('game')}>{t.startGameBtn}</Button>
      </div>
    </div>
  );
}
