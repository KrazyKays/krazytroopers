// Rapport « ?debug=1 » que le propriétaire colle dans le chat (il n'a pas de console sur téléphone).

export interface ReportInfo {
  version: string;
  userAgent: string;
  screen: { width: number; height: number; pixelRatio: number };
  errors: readonly string[];
}

export function formatReport({ version, userAgent, screen, errors }: ReportInfo): string {
  return [
    `Krazy Troopers ${version}`,
    `Appareil : ${userAgent}`,
    `Écran : ${screen.width}×${screen.height} @${screen.pixelRatio}x`,
    ...(errors.length === 0 ? ['Erreurs : aucune'] : [`Erreurs (${errors.length}) :`, ...errors.map((e) => `- ${e}`)]),
  ].join('\n');
}

const OVERFLOW_PREFIX = '… ';

/** Garde les `max` premières erreurs (la première est souvent la cause) et compte les suivantes. */
export function addError(errors: readonly string[], error: string, max: number): string[] {
  if (errors.length < max) return [...errors, error];
  const overflow = errors[max]?.startsWith(OVERFLOW_PREFIX) ? Number.parseInt(errors[max].slice(OVERFLOW_PREFIX.length)) : 0;
  return [...errors.slice(0, max), `${OVERFLOW_PREFIX}${overflow + 1} erreur(s) de plus`];
}
