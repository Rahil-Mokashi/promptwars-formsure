import { useState } from 'react';
import { previewFor } from '../../core/preview';
import type { Check, DocumentsBySlot, Lang, SchemePack } from '../../core/types';
import { IssueCard } from './IssueCard';

/** Props of {@link IssueList}. */
export interface IssueListProps {
  issues: readonly Check[];
  docs: DocumentsBySlot;
  pack: SchemePack;
  lang: Lang;
  reduce: boolean;
  onMerge: () => void;
}

/** The issues as an accordion: the first one starts open, and opening one closes the others. */
export function IssueList({ issues, docs, pack, lang, reduce, onMerge }: IssueListProps) {
  const [open, setOpen] = useState<string>(issues[0]?.ruleId ?? '');
  return issues.map((check, i) => (
    <IssueCard
      key={check.ruleId}
      check={check}
      index={i}
      lang={lang}
      open={open === check.ruleId}
      reduce={reduce}
      preview={previewFor(check, docs, pack)}
      onMerge={onMerge}
      onToggle={() => {
        setOpen(open === check.ruleId ? '' : check.ruleId);
      }}
    />
  ));
}
