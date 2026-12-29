import { createContext, useContext } from 'react';
import { textIn, type Text } from '../core/i18n';

/** The interface text in the chosen language. The app provides it; English is the default. */
export const TextContext = createContext<Text>(textIn('en'));

/** Interface text in the chosen language. */
export const useText = (): Text => useContext(TextContext);
