import type { Text } from '../../core/i18n';
import type { Check, Lang } from '../../core/types';

/** How an issue card describes a check. */
interface IssueView {
  /** Shown in amber with a question mark: a person should check it. */
  review: boolean;
  /** The word on the badge (icon plus word, never colour alone). */
  badge: string;
  title: string;
  /** Extra text after the document line, or null. */
  note: string | null;
}

/** Derives the badge, title and note of an issue card from its check: failed, needs review, or advisory. */
export function issueView(check: Check, lang: Lang, t: Text['report']): IssueView {
  if (check.advisory)
    return { review: true, badge: t.badge.advisory, title: check.issueTitle[lang], note: t.notScored };
  if (check.status === 'needs_review')
    return { review: true, badge: t.badge.review, title: t.manual(check.label[lang]), note: null };
  return { review: false, badge: t.badge[check.severity], title: check.issueTitle[lang], note: null };
}
