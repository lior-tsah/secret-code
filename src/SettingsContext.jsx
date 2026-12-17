import { createContext, useContext, useEffect, useState } from 'react';
import { strings } from './i18n';

const SettingsContext = createContext(null);
const STORAGE_KEY = 'secret-code-settings-v2';

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

export function SettingsProvider({ children }) {
  const saved = load();
  const [lang, setLang] = useState(saved.lang || 'en');
  const [level, setLevel] = useState(saved.level ?? 1);
  const [best, setBest] = useState(saved.best || {}); // { [level]: fewest turns }

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ lang, level, best }));
    } catch {
      /* storage unavailable — settings just won't persist */
    }
  }, [lang, level, best]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = strings[lang].dir;
  }, [lang]);

  /** Returns true when this result is a new record. */
  const recordWin = (lvl, turns) => {
    const prev = best[lvl];
    if (prev && prev <= turns) return false;
    setBest((b) => ({ ...b, [lvl]: turns }));
    return true;
  };

  return (
    <SettingsContext.Provider
      value={{ lang, setLang, level, setLevel, best, recordWin, t: strings[lang] }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
