import { NEEDS_REVIEW_FIX, NEEDS_REVIEW_WHY, SOURCE_KIND_LABEL } from '../../core/copy';
import type { Preview } from '../../core/preview';
import type { Check, Lang } from '../../core/types';
import { useText } from '../../hooks/useText';
import { ExternalIcon, SparkIcon, WrenchIcon } from '../icons';
import { MiniDoc } from './MiniDoc';

/** Props of {@link IssueBody}. */
export interface IssueBodyProps {
  check: Check;
  lang: Lang;
  preview: Preview | null;
  reduce: boolean;
  onMerge: () => void;
}

/** What was found and what was needed, beside a small preview of the document. */
function EvidenceBlock({ check, preview, reduce }: Pick<IssueBodyProps, 'check' | 'preview' | 'reduce'>) {
  const { evidence } = check;
  const review = check.status === 'needs_review';
  return (
    <div className="evpreview">
      {evidence && (
        <div className="evidence" style={{ gridTemplateColumns: '1fr' }}>
          <div className={`ev ${review ? 'warn' : 'bad'}`}>
            <div className="evlabel">{evidence.foundLabel}</div>
            <div className="evval">{evidence.found}</div>
          </div>
          <div className="ev good">
            <div className="evlabel">{evidence.neededLabel}</div>
            <div className="evval">{evidence.needed}</div>
          </div>
        </div>
      )}
      {preview && <MiniDoc preview={preview} reduce={reduce} />}
    </div>
  );
}

/** Where the rule comes from, any unconfirmed report behind neutral advice, and the rule's id and version. */
function Sources({ check }: { check: Check }) {
  return (
    <>
      <a className="src" href={check.source.url} target="_blank" rel="noopener noreferrer">
        Source: {check.source.label} ({SOURCE_KIND_LABEL[check.source.kind]})<ExternalIcon size={14} />
      </a>
      {check.unconfirmed.map((report) => (
        <a className="src unconfirmed" key={report.url} href={report.url} target="_blank" rel="noopener noreferrer">
          Not confirmed, read it yourself: {report.label}
          <ExternalIcon size={14} />
        </a>
      ))}
      <p className="ruleid">
        Rule {check.ruleId} v{check.ruleVersion} · evidence year {check.academicYear}
      </p>
    </>
  );
}

/** The open part of an issue: evidence, a mini document, why it matters, the fix and the source. */
export function IssueBody({ check, lang, preview, reduce, onMerge }: IssueBodyProps) {
  const t = useText().tools;
  const review = check.status === 'needs_review';
  // Neutral advice about an unsettled rule: the check was read fine, so the rule's own words are shown.
  const unsettled = check.unconfirmed.length > 0;
  const generic = review && !unsettled;
  return (
    <div className="ibody">
      {generic && (
        <p className="reviewnote">
          <b>Couldn’t verify, check manually.</b> {check.detail}.
        </p>
      )}
      <EvidenceBlock check={check} preview={preview} reduce={reduce} />
      {check.ruleId === 'name-match' && (
        <span className="ainote">
          <SparkIcon size={14} />
          Matched by Gemini across Marathi and English
        </span>
      )}
      <p className="why">
        <b>Why it matters.</b> {generic ? NEEDS_REVIEW_WHY[lang] : check.why[lang]}
      </p>
      <div className="fix" lang={lang}>
        <WrenchIcon style={{ flex: 'none', marginTop: 3, color: '#4338CA' }} />
        <span className={lang === 'en' ? '' : 'dev'}>{generic ? NEEDS_REVIEW_FIX[lang] : check.fix[lang]}</span>
      </div>
      {check.ruleId === 'income-ncl' && check.status === 'fail' && (
        <button className="btn btn-primary fixbtn" onClick={onMerge}>
          {t.merge.open}
        </button>
      )}
      <Sources check={check} />
    </div>
  );
}
