import type { Screen } from '../hooks/useFlow';
import type { Lang } from '../core/types';
import { useText } from '../hooks/useText';
import { ShieldIcon } from './icons';

const STEP_OF: Partial<Record<Screen, number>> = { scheme: 1, upload: 2, audit: 3, report: 4, ready: 4 };

/** The three languages: code and button label. */
const LANGS: readonly { code: Lang; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'mr', label: 'मराठी' },
  { code: 'hi', label: 'हिंदी' },
];

/** Props of {@link Header}. */
export interface HeaderProps {
  screen: Screen;
  lang: Lang;
  onLang: (lang: Lang) => void;
  onHome: () => void;
}

/** Sticky glass header: brand, progress steps (after the landing page) and the language toggle. */
export function Header({ screen, lang, onLang, onHome }: HeaderProps) {
  const t = useText().shell;
  const current = STEP_OF[screen] ?? 0;
  return (
    <header className="top">
      <a className="skip" href="#main">
        {t.skip}
      </a>
      <div className="wrap topin">
        <button className="brand" onClick={onHome} aria-label={t.home}>
          <span className="logo">
            <ShieldIcon />
          </span>
          <span className="brandname">FormSure</span>
        </button>
        {screen !== 'landing' && (
          <nav className="steps" aria-label={t.progress}>
            {t.steps.map((label, i) => {
              const n = i + 1;
              const cls = n === current ? 'on' : n < current ? 'done' : '';
              return (
                <div
                  key={label}
                  className={`step ${cls}`}
                  aria-current={n === current ? 'step' : undefined}
                  aria-label={t.step(n, label)}
                >
                  <span className="stepnum">{n < current ? '✓' : n}</span>
                  <span className="steplabel">{label}</span>
                </div>
              );
            })}
          </nav>
        )}
        <div className="langs" role="group" aria-label={t.language}>
          {LANGS.map((l) => (
            <button
              key={l.code}
              className={`lang ${l.code === lang ? 'on' : ''}`}
              onClick={() => {
                onLang(l.code);
              }}
              aria-pressed={l.code === lang}
              lang={l.code}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
