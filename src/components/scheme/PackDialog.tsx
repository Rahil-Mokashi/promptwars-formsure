import { SOURCE_KIND_LABEL } from '../../core/copy';
import { DEFAULT_PACK_ID, getPack, ruleMode, type Rule } from '../../core/schema';
import { Modal } from '../Modal';

const MODE_TEXT = { scored: 'Verified, scored', advisory: 'Advisory, not scored', skipped: 'Skipped' } as const;

/** How the engine treats a rule, with its register status when it is not scored. */
const modeLabel = (rule: Rule): string => {
  const mode = ruleMode(rule);
  return mode === 'scored' ? MODE_TEXT.scored : `${MODE_TEXT[mode]} (${rule.status})`;
};

/** Props of {@link PackDialog}. */
export interface PackDialogProps {
  /** The pack whose rules are shown. */
  packId: string;
  onClose: () => void;
}

/** Shows the live scheme pack's rules as a table (rule, AI or code, source, verified) so judges can see how packs work. */
export function PackDialog({ packId, onClose }: PackDialogProps) {
  const mahadbtPack = getPack(packId) ?? getPack(DEFAULT_PACK_ID);
  if (!mahadbtPack) return null;
  return (
    <Modal title="How a scheme pack works" onClose={onClose}>
      <p className="sub" style={{ marginTop: 0, maxWidth: 'none' }}>
        A scheme pack is one versioned JSON file of rules. A rule counts towards your score only when an official source
        or a college notice backs it. Rules backed only by secondary guides, or whose sources disagree on details, run
        as advisories that never change the score. When sources disagree on a limit itself, the rule is skipped. Below
        is the pack that is live now: {mahadbtPack.name}, version {mahadbtPack.version}, evidence from academic year{' '}
        {mahadbtPack.academicYear}. Exact quotes and dates are in RULES.md.
      </p>
      <div className="tablewrap">
        <table className="packtable">
          <caption className="sr-only">Rules in the {mahadbtPack.name} pack</caption>
          <thead>
            <tr>
              <th scope="col">Rule</th>
              <th scope="col">Checked by</th>
              <th scope="col">Source</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {mahadbtPack.rules.map((r) => (
              <tr key={r.id}>
                <th scope="row" style={{ textAlign: 'left', fontWeight: 600 }}>
                  {r.label.en}
                </th>
                <td>
                  <span className={`tag ${r.usesAi ? 'tag-ai' : 'tag-code'}`}>
                    {r.usesAi ? 'AI reads, code decides' : 'Code'}
                  </span>
                </td>
                <td>
                  <a href={r.source.url} target="_blank" rel="noopener noreferrer">
                    {r.source.label}
                  </a>
                  <div className="srckind">{SOURCE_KIND_LABEL[r.source.kind]}</div>
                </td>
                <td>
                  <span className={`tag ${ruleMode(r) === 'scored' ? 'tag-ok' : 'tag-no'}`}>{modeLabel(r)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}
