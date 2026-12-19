import { DEFAULT_MODEL, GEMINI_TIMEOUT_MS } from '../core/constants';
import type { Generate } from './extraction';
import { SYSTEM_INSTRUCTION } from './prompt';

/** The Vite environment variables this module reads. */
export interface FirebaseEnv {
  VITE_FIREBASE_API_KEY?: string;
  VITE_FIREBASE_AUTH_DOMAIN?: string;
  VITE_FIREBASE_PROJECT_ID?: string;
  VITE_FIREBASE_APP_ID?: string;
  VITE_FIREBASE_STORAGE_BUCKET?: string;
  VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
  VITE_GEMINI_MODEL?: string;
  VITE_RECAPTCHA_SITE_KEY?: string;
  DEV?: boolean;
  /** True in a production build. */
  PROD?: boolean;
}

// initializeAppCheck throws if it runs twice for the same app, so remember which apps have it.
const appCheckStarted = new WeakSet();

/** `value` unless it is missing or empty. */
const nonEmpty = (value: string | undefined, fallback: string): string =>
  value === undefined || value === '' ? fallback : value;

/** Firebase web config from VITE_FIREBASE_* variables, or null when it is missing. */
export function firebaseConfig(env: FirebaseEnv = import.meta.env) {
  const { VITE_FIREBASE_API_KEY: apiKey, VITE_FIREBASE_PROJECT_ID: projectId, VITE_FIREBASE_APP_ID: appId } = env;
  if (!apiKey || !projectId || !appId) return null;
  return {
    apiKey,
    projectId,
    appId,
    authDomain: nonEmpty(env.VITE_FIREBASE_AUTH_DOMAIN, `${projectId}.firebaseapp.com`),
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  };
}

/**
 * Why live reading is off, or null when it is on. It fails closed: in a production build both the Firebase config and
 * the App Check site key are required, so a build without App Check can never call Gemini.
 */
export function liveReadingProblem(env: FirebaseEnv = import.meta.env): string | null {
  if (!firebaseConfig(env)) return 'Firebase is not configured';
  if (env.PROD && !env.VITE_RECAPTCHA_SITE_KEY) return 'App Check is not configured';
  return null;
}

/** True when live reading can be used. */
export const isLiveReadingAvailable = (env: FirebaseEnv = import.meta.env): boolean => liveReadingProblem(env) === null;

/**
 * Gemini through Firebase AI Logic (Gemini Developer API backend), called straight from the browser.
 * Returns null when live reading is not available (see {@link liveReadingProblem}). The SDK is imported lazily so the sample flow stays light.
 */
export function createFirebaseGenerate(env: FirebaseEnv = import.meta.env): Generate | null {
  const config = firebaseConfig(env);
  if (!config || liveReadingProblem(env) !== null) return null;
  const modelName = nonEmpty(env.VITE_GEMINI_MODEL, DEFAULT_MODEL);

  return async ({ mimeType, data, prompt }) => {
    const [{ initializeApp, getApps }, { getAI, getGenerativeModel, GoogleAIBackend, Schema }] = await Promise.all([
      import('firebase/app'),
      import('firebase/ai'),
    ]);
    const app = getApps()[0] ?? initializeApp(config);
    // App Check (reCAPTCHA Enterprise) must be set up before AI Logic so every request carries a token.
    const siteKey = env.VITE_RECAPTCHA_SITE_KEY;
    if (siteKey && !appCheckStarted.has(app)) {
      const { initializeAppCheck, ReCaptchaEnterpriseProvider } = await import('firebase/app-check');
      // Dev only: lets localhost get a token; register the debug token printed in the console.
      if (env.DEV) (self as { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean | string }).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
      initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(siteKey), isTokenAutoRefreshEnabled: true });
      appCheckStarted.add(app);
    }
    const str = () => Schema.string({ nullable: true });
    const model = getGenerativeModel(
      getAI(app, { backend: new GoogleAIBackend() }),
      {
        model: modelName,
        systemInstruction: SYSTEM_INSTRUCTION,
        generationConfig: {
          responseMimeType: 'application/json',
          // Deprecated for Gemini 3.x (ignored there) but still honoured by older models set via VITE_GEMINI_MODEL.
          // eslint-disable-next-line @typescript-eslint/no-deprecated
          temperature: 0,
          responseSchema: Schema.object({
            properties: {
              documentTypes: Schema.array({ items: Schema.string() }),
              language: Schema.string(),
              applicantName: Schema.object({
                nullable: true,
                properties: { original: Schema.string(), english: Schema.string() },
              }),
              dateOfBirth: str(),
              issueDate: str(),
              issuingAuthority: str(),
              category: str(),
              annualIncome: Schema.number({ nullable: true }),
              pageCount: Schema.integer(),
              legible: Schema.boolean(),
            },
          }),
        },
      },
      { timeout: GEMINI_TIMEOUT_MS },
    );
    const result = await model.generateContent([
      { type: 'inlineData', inlineData: { mimeType, data } },
      { type: 'text', text: prompt },
    ]);
    return result.response.text();
  };
}
