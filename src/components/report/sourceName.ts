import type { Text } from '../../core/i18n';
import type { NameSource } from '../../core/nameMap';
import type { Lang, SchemePack } from '../../core/types';

/** What to call the form or a document slot in the chosen language. English uses the slot's short name. */
export function sourceName(source: NameSource, pack: SchemePack, lang: Lang, t: Text): string {
  if (source === 'form') return t.names.form;
  const slot = pack.slots.find((s) => s.id === source);
  return (lang === 'en' ? slot?.short : slot?.label[lang]) ?? source;
}
