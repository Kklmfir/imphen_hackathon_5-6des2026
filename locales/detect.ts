/**
 * Locale resolution for the scanner.
 *
 * Priority, highest first:
 *  1. Explicit user choice (saved in the LOCALE_COOKIE cookie)
 *  2. Device language: first entry of the Accept-Language header (server)
 *     or navigator.languages (browser)
 *  3. Geo fallback: ISO country of the client IP, provided by the hosting
 *     platform (Vercel). Used ONLY when no device language is available.
 *  4. DEFAULT_LOCALE
 *
 * Privacy: the IP address itself is never read, stored, or logged. Only the
 * two-letter country code that the platform already resolved is used.
 *
 * Rule R3 (DEVELOPER.md): Indonesian for Indonesian devices, English otherwise.
 * The geo fallback extends R3 and needs a team decision before it is final.
 */

export const LOCALES = ["id", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "app_locale";
export const GEO_COUNTRY_HEADER = "x-vercel-ip-country";
export const INDONESIA_COUNTRY_CODE = "ID";
/** Vercel returns "XX" when the country is unknown. */
const UNKNOWN_COUNTRY_CODE = "XX";

export interface LocaleSignals {
  /** Value from the locale cookie, if the user has chosen a language. */
  userChoice?: string | null;
  /** Device languages in priority order, e.g. ["id-ID", "en-US"]. */
  deviceLanguages?: readonly string[];
  /** ISO 3166-1 alpha-2 country code of the client, e.g. "ID". */
  geoCountry?: string | null;
}

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/**
 * Map a BCP 47 language tag (for example "id-ID", "en_US") to a supported locale.
 * Indonesian maps to "id". Any other language maps to "en".
 * "in" is the legacy code for Indonesian used by some platforms.
 */
export function localeFromLanguageTag(tag: string): Locale | null {
  const primary = tag.trim().toLowerCase().split(/[-_]/)[0];
  if (!primary) return null;
  return primary === "id" || primary === "in" ? "id" : "en";
}

/**
 * Parse an Accept-Language header into language tags, highest weight first.
 * Example: "id-ID,id;q=0.9,en;q=0.8" becomes ["id-ID", "id", "en"].
 */
export function parseAcceptLanguage(header: string | null | undefined): string[] {
  if (!header) return [];

  return header
    .split(",")
    .map((part) => {
      const [rawTag, ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      const parsed = q ? Number.parseFloat(q.slice(2)) : 1;
      return { tag: rawTag.trim(), weight: Number.isNaN(parsed) ? 0 : parsed };
    })
    .filter((entry) => entry.tag !== "" && entry.tag !== "*" && entry.weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .map((entry) => entry.tag);
}

/** True when the country code is Indonesia. Unknown codes return false. */
export function isIndonesianCountry(country: string | null | undefined): boolean {
  if (!country) return false;
  return country.trim().toUpperCase() === INDONESIA_COUNTRY_CODE;
}

/**
 * Geo fallback. Returns null when the country is missing or unknown,
 * so the resolver can move on to DEFAULT_LOCALE.
 */
export function localeFromGeo(country: string | null | undefined): Locale | null {
  if (!country) return null;
  const code = country.trim().toUpperCase();
  if (code === "" || code === UNKNOWN_COUNTRY_CODE) return null;
  return code === INDONESIA_COUNTRY_CODE ? "id" : "en";
}

/** Pure resolver. Same input always gives the same locale. */
export function resolveLocale(signals: LocaleSignals): Locale {
  // 1. Explicit user choice always wins.
  if (isLocale(signals.userChoice)) return signals.userChoice;

  // 2. Device language.
  const firstDevice = signals.deviceLanguages?.find((tag) => tag && tag.trim() !== "");
  if (firstDevice) {
    const fromDevice = localeFromLanguageTag(firstDevice);
    if (fromDevice) return fromDevice;
  }

  // 3. Geo fallback, only when no device language is available.
  const fromGeo = localeFromGeo(signals.geoCountry);
  if (fromGeo) return fromGeo;

  // 4. Default.
  return DEFAULT_LOCALE;
}

/** Browser-side helper. Returns an empty list outside the browser. */
export function getClientDeviceLanguages(): string[] {
  if (typeof navigator === "undefined") return [];
  const list = navigator.languages?.length ? navigator.languages : [navigator.language];
  return [...list].filter((tag): tag is string => typeof tag === "string" && tag !== "");
}

/**
 * Example server usage (Next.js middleware or route handler):
 *
 *   const locale = resolveLocale({
 *     userChoice: request.cookies.get(LOCALE_COOKIE)?.value,
 *     deviceLanguages: parseAcceptLanguage(request.headers.get("accept-language")),
 *     geoCountry: request.headers.get(GEO_COUNTRY_HEADER),
 *   });
 */