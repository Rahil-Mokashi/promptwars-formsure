import type { ApplicationForm } from '../../core/types';

/** One thing that is still missing. */
type Missing = 'name' | 'dob' | 'file' | 'consent';

/** What a live applicant still has to add before the check can run. */
export function missingInputs(form: ApplicationForm, fileCount: number, consent: boolean): Missing[] {
  const missing: Missing[] = [];
  if (form.fullName.trim() === '') missing.push('name');
  if (form.dateOfBirth === '') missing.push('dob');
  if (fileCount === 0) missing.push('file');
  if (!consent) missing.push('consent');
  return missing;
}

/** What decides whether "Run FormSure check" is enabled. */
export interface RunInputs {
  /** A chosen file is still being checked. */
  validating: boolean;
  /** Sample mode: nothing to fill in. */
  isSample: boolean;
  form: ApplicationForm;
  fileCount: number;
  liveAvailable: boolean;
  consent: boolean;
}

/**
 * Whether the check may start: the sample always can; a live check needs a filled-in form, available live reading and
 * consent, and must wait for file checks to finish.
 */
export function canRunCheck({ validating, isSample, form, fileCount, liveAvailable, consent }: RunInputs): boolean {
  if (validating) return false;
  return isSample || (liveAvailable && missingInputs(form, fileCount, consent).length === 0);
}
