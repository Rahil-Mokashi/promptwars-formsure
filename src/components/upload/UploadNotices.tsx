import { useText } from '../../hooks/useText';

/** Props of {@link UploadNotices}. */
export interface UploadNoticesProps {
  /** Sample mode: no consent or privacy notices are needed. */
  isSample: boolean;
  liveAvailable: boolean;
  consent: boolean;
  onConsent: (consent: boolean) => void;
  error: string | null;
}

/** The consent box and privacy tip (live mode), the "unavailable" notice, and any blocking error. */
export function UploadNotices({ isSample, liveAvailable, consent, onConsent, error }: UploadNoticesProps) {
  const t = useText().upload;
  const live = !isSample && liveAvailable;
  return (
    <>
      {live && (
        <label className="consent">
          <input
            type="checkbox"
            checked={consent}
            aria-describedby="privacy-note"
            onChange={(e) => {
              onConsent(e.target.checked);
            }}
          />
          <span>{t.consent}</span>
        </label>
      )}
      {live && (
        <p className="slotnote privacynote" id="privacy-note">
          <b>{t.privacyTitle}</b> {t.privacy}
        </p>
      )}
      {!isSample && !liveAvailable && (
        <p className="errnote" role="status">
          {t.unavailable}
        </p>
      )}
      {error && (
        <p className="errnote" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
