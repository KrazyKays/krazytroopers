import { describe, expect, it } from 'vitest';
import { addError, formatReport } from './report';

describe('rapport de debug', () => {
  it('contient version, appareil, écran et erreurs, une info par ligne', () => {
    const report = formatReport({
      version: 'abc1234',
      userAgent: 'Mozilla/5.0 (iPhone)',
      screen: { width: 393, height: 852, pixelRatio: 3 },
      errors: ['TypeError: x is undefined', 'Promesse rejetée : boom'],
    });
    expect(report).toBe(
      ['Krazy Troopers abc1234', 'Appareil : Mozilla/5.0 (iPhone)', 'Écran : 393×852 @3x', 'Erreurs (2) :', '- TypeError: x is undefined', '- Promesse rejetée : boom'].join('\n'),
    );
  });

  it('dit explicitement quand il n’y a aucune erreur', () => {
    expect(formatReport({ version: 'v', userAgent: 'ua', screen: { width: 1, height: 1, pixelRatio: 1 }, errors: [] })).toContain('Erreurs : aucune');
  });

  it('garde les erreurs les plus anciennes et compte celles au-delà de la limite', () => {
    let errors: string[] = [];
    for (const e of ['a', 'b', 'c', 'd']) errors = addError(errors, e, 2);
    expect(errors).toEqual(['a', 'b', '… 2 erreur(s) de plus']);
    expect(addError(errors, 'e', 2)).toEqual(['a', 'b', '… 3 erreur(s) de plus']);
  });
});
