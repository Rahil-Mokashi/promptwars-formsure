import { PORTAL_TARGET_KB } from '../../core/constants';
import { useText } from '../../hooks/useText';

const NOTICE_URL = 'https://tsec.edu/wp-content/uploads/2026/08/All-Category-Scholarship-Notice-2026-27.pdf';

/** Why a size limit is suggested, that it is not confirmed, and where it was reported. */
export function PortalSizeNote() {
  const t = useText().tools;
  return (
    <p className="slotnote">
      {t.source(PORTAL_TARGET_KB)}{' '}
      <a href={NOTICE_URL} target="_blank" rel="noopener noreferrer">
        {t.sourceLink}
      </a>
    </p>
  );
}
