import { m } from 'framer-motion';
import { fadeUp } from '../components/motionProps';
import { ArrowIcon, CapIcon, LockIcon } from '../components/icons';
import { HeroArt } from '../components/landing/HeroArt';
import { useReduce } from '../hooks/useMotion';
import { useText } from '../hooks/useText';

const HERO_FADE_S = 0.5;
const BLOB_DRIFT_S = [14, 17, 19] as const;

/** Slowly drifting aurora glow behind the hero. Decorative; static when motion is off. */
function Aurora({ reduce }: { reduce: boolean }) {
  const blob = (x: number[], y: number[], seconds: number) =>
    reduce
      ? {}
      : {
          animate: { x, y },
          transition: {
            duration: seconds,
            repeat: Infinity,
            repeatType: 'mirror' as const,
            ease: 'easeInOut' as const,
          },
        };
  return (
    <div className="aurora" aria-hidden="true">
      <m.i className="a1" {...blob([0, 80, -20], [0, 40, 10], BLOB_DRIFT_S[0])} />
      <m.i className="a2" {...blob([0, -70, 20], [0, 60, -10], BLOB_DRIFT_S[1])} />
      <m.i className="a3" {...blob([0, 50, -40], [0, -30, 20], BLOB_DRIFT_S[2])} />
    </div>
  );
}

/** Props of {@link Landing}. */
export interface LandingProps {
  error: string | null;
  onSample: () => void;
  onStart: () => void;
}

/** The first screen: pitch, the two ways in, a stats strip and the animated document stack. */
export function Landing({ error, onSample, onStart }: LandingProps) {
  const reduce = useReduce();
  const t = useText().shell.landing;
  return (
    <main className="wrap hero" id="main" tabIndex={-1}>
      <Aurora reduce={reduce} />
      <m.div {...fadeUp(reduce, 0, HERO_FADE_S)}>
        <p className="eyebrow">
          <CapIcon size={14} />
          {t.eyebrow}
        </p>
        <h1 className="h1">
          {t.title1}
          <br />
          {t.title2}
        </h1>
        <p className="lead">{t.lead}</p>
        <div className="row">
          <button className="btn btn-primary" onClick={onSample}>
            {t.sample}
            <ArrowIcon />
          </button>
          <button className="btn btn-ghost" onClick={onStart}>
            {t.start}
          </button>
        </div>
        {error && (
          <p className="errnote" role="alert">
            {error}
          </p>
        )}
        <ul className="statstrip" aria-label={t.glance}>
          {t.stats.map((stat) => (
            <li key={stat}>{stat}</li>
          ))}
        </ul>
        <ol className="how">
          {t.how.map((step, i) => (
            <li key={step}>
              <span className="hownum">{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
        <p className="trust">
          <LockIcon size={16} />
          {t.trust}
        </p>
      </m.div>
      <HeroArt reduce={reduce} />
    </main>
  );
}
