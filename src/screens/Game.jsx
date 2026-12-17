import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSettings } from '../SettingsContext';
import {
  CODE_LENGTH,
  MAX_TURNS,
  Results,
  colorsForLevel,
  emptyRow,
  generateSecret,
  scoreGuess,
} from '../game';
import Peg from '../components/Peg';
import Pins from '../components/Pins';
import Button from '../components/Button';
import Dialog from '../components/Dialog';
import Confetti from '../components/Confetti';

export default function Game({ navigate }) {
  const { t, level, recordWin, best } = useSettings();
  const colors = useMemo(() => colorsForLevel(level), [level]);
  const colorById = useMemo(() => Object.fromEntries(colors.map((c) => [c.id, c.color])), [colors]);

  const [secret] = useState(() => generateSecret(colors));
  const [rows, setRows] = useState(() => Array.from({ length: MAX_TURNS }, emptyRow));
  const [results, setResults] = useState(() => Array(MAX_TURNS).fill(null));
  const [turn, setTurn] = useState(0); // 0 = first turn (bottom row)
  const [activeSlot, setActiveSlot] = useState(0);
  const [ruledOut, setRuledOut] = useState(() => new Set());
  const [status, setStatus] = useState('playing'); // playing | won | lost | revealed
  const [confirm, setConfirm] = useState(null); // 'reveal' | 'menu' | null
  const [showResult, setShowResult] = useState(false);
  const [isRecord, setIsRecord] = useState(false);
  const [shake, setShake] = useState(false);

  const playing = status === 'playing';
  const current = rows[turn] || emptyRow();
  const rowFull = current.every((c) => c !== null);

  const updateCurrent = (fn) =>
    setRows((rs) => rs.map((r, i) => (i === turn ? fn([...r]) : r)));

  const nextEmpty = (row, from) => {
    for (let k = 1; k <= CODE_LENGTH; k++) {
      const i = (from + k) % CODE_LENGTH;
      if (row[i] === null) return i;
    }
    return null;
  };

  const placeColor = useCallback(
    (id) => {
      if (!playing || ruledOut.has(id)) return;
      if (current.includes(id)) {
        setShake(true);
        setTimeout(() => setShake(false), 400);
        return;
      }
      const target = activeSlot ?? current.findIndex((c) => c === null);
      if (target === -1 || target === null) return;
      const row = [...current];
      row[target] = id;
      updateCurrent(() => row);
      setActiveSlot(nextEmpty(row, target));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [playing, ruledOut, current, activeSlot, turn]
  );

  const onSlot = (i) => {
    if (!playing) return;
    if (current[i] !== null) updateCurrent((r) => ((r[i] = null), r));
    setActiveSlot(i);
  };

  const clearRow = () => {
    updateCurrent(() => emptyRow());
    setActiveSlot(0);
  };

  const submit = useCallback(() => {
    if (!playing || !rowFull) return;
    const pins = scoreGuess(current, secret);
    setResults((rs) => rs.map((r, i) => (i === turn ? pins : r)));
    if (pins.every((p) => p === Results.Bull)) {
      setIsRecord(recordWin(level, turn + 1));
      setStatus('won');
    } else if (turn === MAX_TURNS - 1) {
      setStatus('lost');
    } else {
      setTurn(turn + 1);
      setActiveSlot(0);
    }
  }, [playing, rowFull, current, secret, turn, level, recordWin]);

  const toggleRuledOut = (id) =>
    setRuledOut((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  // Show the result card shortly after the game ends, so the last pins can animate in.
  useEffect(() => {
    if (playing) return;
    const id = setTimeout(() => setShowResult(true), status === 'revealed' ? 300 : 900);
    return () => clearTimeout(id);
  }, [status, playing]);

  // Keyboard: 1–9/0 pick colors, Backspace removes, Enter submits.
  useEffect(() => {
    const onKey = (e) => {
      if (confirm || showResult) return;
      if (/^[0-9]$/.test(e.key)) {
        const idx = e.key === '0' ? 9 : Number(e.key) - 1;
        if (colors[idx]) placeColor(colors[idx].id);
      } else if (e.key === 'Enter') {
        submit();
      } else if (e.key === 'Backspace' && playing) {
        const last = [...current].map((c, i) => (c !== null ? i : -1)).filter((i) => i >= 0).pop();
        if (last !== undefined) onSlot(last);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const revealed = !playing;
  const turnsUsed = Math.min(turn + 1, MAX_TURNS);

  return (
    <div className={`game ${t.dir}`}>
      {status === 'won' && <Confetti />}

      <header className="topbar">
        <button
          className="icon-btn"
          onClick={() => (playing && turn > 0 ? setConfirm('menu') : navigate('menu'))}
          aria-label={t.backToMainMenuBtn}
        >
          <span className="icon-btn__chev" aria-hidden>‹</span>
          <span className="icon-btn__label">{t.backToMainMenuBtn}</span>
        </button>

        <div className="turn-counter">
          <span className="turn-counter__label">{t.turn}</span>
          <span className="turn-counter__num">{turnsUsed}</span>
          <span className="turn-counter__of">/ {MAX_TURNS}</span>
        </div>

        {playing ? (
          <button className="icon-btn icon-btn--ghost" onClick={() => setConfirm('reveal')}>
            <span aria-hidden>👁</span>
            <span className="icon-btn__label">{t.showSecretBtn}</span>
          </button>
        ) : (
          <span className="topbar__spacer" />
        )}
      </header>

      <main className="game__main">
        <section className="board" aria-label="Board">
          <div className={`secret ${revealed ? 'secret--open' : ''}`}>
            <span className="secret__label">{t.secretLabel}</span>
            <div className="secret__pegs">
              {secret.map((id, i) =>
                revealed ? (
                  <Peg key={i} color={colorById[id]} size="md" className="flip-in" style={{ '--c': colorById[id], animationDelay: `${i * 110}ms` }} />
                ) : (
                  <span key={i} className="peg peg--md peg--hidden">?</span>
                )
              )}
            </div>
          </div>

          <ol className="rows">
            {rows
              .map((row, i) => ({ row, i }))
              .reverse()
              .map(({ row, i }) => {
                const isCurrent = i === turn && playing;
                const isPast = results[i] !== null;
                return (
                  <li
                    key={i}
                    className={`row ${isCurrent ? 'row--current' : ''} ${isPast ? 'row--past' : ''} ${
                      isCurrent && shake ? 'shake' : ''
                    }`}
                  >
                    <span className="row__num">{i + 1}</span>
                    <div className="row__slots">
                      {row.map((id, s) => (
                        <button
                          key={s}
                          className={`slot ${isCurrent && activeSlot === s ? 'slot--active' : ''}`}
                          disabled={!isCurrent}
                          onClick={() => onSlot(s)}
                          aria-label={`Slot ${s + 1}`}
                        >
                          <Peg
                            color={id !== null ? colorById[id] : null}
                            ruledOut={id !== null && ruledOut.has(id)}
                            className={id !== null && isCurrent ? 'pop-in' : ''}
                          />
                        </button>
                      ))}
                    </div>
                    <Pins result={results[i]} t={t} />
                  </li>
                );
              })}
          </ol>
        </section>

        <aside className="palette" aria-label="Colors">
          <p className="palette__hint">{t.paletteHint}</p>
          <div className={`palette__grid palette__grid--${colors.length}`}>
            {colors.map((c, idx) => {
              const out = ruledOut.has(c.id);
              const used = current.includes(c.id);
              return (
                <div key={c.id} className={`swatch ${out ? 'swatch--out' : ''} ${used ? 'swatch--used' : ''}`}>
                  <button
                    className="swatch__ball"
                    onClick={() => placeColor(c.id)}
                    disabled={!playing || out}
                    aria-label={c.name}
                    title={`${c.name} (${idx === 9 ? 0 : idx + 1})`}
                  >
                    <Peg color={c.color} size="lg" ruledOut={out} />
                  </button>
                  <button
                    className="swatch__x"
                    onClick={() => toggleRuledOut(c.id)}
                    disabled={!playing}
                    aria-pressed={out}
                    title={out ? t.restore : t.eliminate}
                    aria-label={`${out ? t.restore : t.eliminate}: ${c.name}`}
                  >
                    ✕
                  </button>
                </div>
              );
            })}
          </div>
          <div className="legend">
            <span><i className="pin pin--bull" /> {t.bull}</span>
            <span><i className="pin pin--hit" /> {t.hit}</span>
          </div>
        </aside>
      </main>

      <footer className="actionbar">
        {playing ? (
          <>
            <Button variant="ghost" onClick={clearRow} disabled={current.every((c) => c === null)}>
              {t.clearRow}
            </Button>
            <Button onClick={submit} disabled={!rowFull} className="actionbar__main" title={rowFull ? '' : t.pickFour}>
              {t.makeMoveBtn}
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={() => navigate('menu')}>{t.backToMainMenuBtn}</Button>
            <Button onClick={() => navigate('game')} className="actionbar__main">{t.playAgain}</Button>
          </>
        )}
      </footer>

      {/* Confirm dialogs (replace Alert.alert) */}
      <Dialog
        open={!!confirm}
        title={t.warningAlertTitle}
        onClose={() => setConfirm(null)}
        actions={
          <>
            <Button variant="ghost" onClick={() => setConfirm(null)}>{t.no}</Button>
            <Button
              variant={confirm === 'reveal' ? 'danger' : 'primary'}
              onClick={() => {
                if (confirm === 'reveal') setStatus('revealed');
                else navigate('menu');
                setConfirm(null);
              }}
            >
              {t.yes}
            </Button>
          </>
        }
      >
        {confirm === 'reveal' ? t.warningAlertDetails : t.warningAlertBackDetails}
      </Dialog>

      {/* End-of-game card (replaces the Win screen and its stock images) */}
      <Dialog
        open={showResult}
        onClose={() => setShowResult(false)}
        icon={status === 'won' ? '🏆' : status === 'lost' ? '🔒' : '🔓'}
        title={status === 'won' ? t.winTitle : status === 'lost' ? t.loseTitle : t.revealedTitle}
        actions={
          <>
            <Button variant="ghost" onClick={() => navigate('menu')}>{t.backToMainMenuBtn}</Button>
            <Button onClick={() => navigate('game')}>{t.playAgain}</Button>
          </>
        }
      >
        <div className={`result result--${status}`}>
          {status === 'won' ? (
            <>
              <p>{t.winText(turn + 1)}</p>
              {isRecord ? (
                <p className="result__record">★ {t.newRecord}</p>
              ) : (
                best[level] && <p className="muted">{t.bestScore}: {best[level]} {t.turnsUnit}</p>
              )}
            </>
          ) : (
            <p>{t.loseText}</p>
          )}
          <div className="result__code">
            {secret.map((id, i) => (
              <Peg key={i} color={colorById[id]} size="lg" />
            ))}
          </div>
        </div>
      </Dialog>
    </div>
  );
}
