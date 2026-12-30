import type { Lang } from '../types';
import { desk } from './desk';
import { names } from './names';
import { redact } from './redact';
import { report } from './report';
import { shell } from './shell';
import { tools } from './tools';
import { upload } from './upload';
import { year } from './year';

/** Every section of interface text. Each file holds one section in all three languages, typed so none can miss a key. */
export const SECTIONS = { desk, names, redact, report, shell, tools, upload, year } as const;

type Sections = typeof SECTIONS;

/** All interface text in one language. */
export type Text = { [K in keyof Sections]: Sections[K][Lang] };

/** All interface text in `lang`. */
export const textIn = (lang: Lang): Text =>
  Object.fromEntries(Object.entries(SECTIONS).map(([name, section]) => [name, section[lang]])) as unknown as Text;
