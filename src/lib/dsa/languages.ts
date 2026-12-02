/**
 * The languages lessons show code in, in the order their tabs appear.
 * JavaScript is no longer shown (the dry-run simulators still run on it
 * behind the scenes); a reader's remembered "javascript" falls back to Java.
 */
export const SHOWN_LANGUAGES = ["java", "cpp", "python"] as const;
export type ShownLanguage = (typeof SHOWN_LANGUAGES)[number];

const rank = (language: string) => {
  const i = (SHOWN_LANGUAGES as readonly string[]).indexOf(language.toLowerCase());
  return i < 0 ? SHOWN_LANGUAGES.length : i;
};

export const isShownLanguage = (language: string): boolean => rank(language) < SHOWN_LANGUAGES.length;

/** The blocks readers see, Java first, then C++, then Python; JavaScript is dropped. */
export function shownVersions<T extends { language: string }>(blocks: T[]): T[] {
  return blocks.filter((b) => isShownLanguage(b.language)).sort((a, b) => rank(a.language) - rank(b.language));
}

/** The reader's remembered language if this code has it, otherwise the first tab. */
export function pickVersion<T extends { language: string }>(versions: T[], stored: string | null): T | undefined {
  return versions.find((v) => v.language === stored) ?? versions[0];
}
