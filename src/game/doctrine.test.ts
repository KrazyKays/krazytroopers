import { describe, expect, it } from 'vitest';
import { launchBattle } from './combat';
import { buildCampaignEnemies, COUNTER_BONUS, doctrineOf, isBossLevel } from './enemies';
import { mulberry32 } from './rng';
import { createSoldier } from './roster';
import { TACTICS_BY_ID } from './squad';
import { createInitialState } from './state';
import type { TacticId } from './types';

const levels = Array.from({ length: 58 }, (_, i) => i + 3);

/** Part moyenne de tireurs des armées d'un style. */
function rangedShare(id: string): number {
  const units = levels.filter((l) => !isBossLevel(l) && doctrineOf(l)!.id === id).flatMap(buildCampaignEnemies);
  return units.filter((u) => u.stats.ranged).length / units.length;
}

describe('styles d’armée', () => {
  it('commencent avec les tactiques, donnent l’élite aux boss et alternent entre deux boss', () => {
    expect([1, 2].map(doctrineOf)).toEqual([null, null]);
    for (const l of levels.filter(isBossLevel)) expect(doctrineOf(l)!.id).toBe('elite');
    for (let boss = 5; boss < 60; boss += 5) expect(new Set([1, 2, 3, 4].map((d) => doctrineOf(boss + d)!.id)).size).toBe(3);
  });

  it('changent vraiment la composition', () => {
    expect(rangedShare('fire')).toBeGreaterThan(0.85);
    expect(rangedShare('rush')).toBeLessThan(0.4);
  });

  it('gardent au moins trois ennemis, sinon le premier boss devient un mur', () => {
    expect(Math.min(...levels.map((l) => buildCampaignEnemies(l).length))).toBe(3);
  });

  it('donnent leur bonus à la seule tactique crainte', () => {
    const hpWith = (tactic: TacticId): number => {
      const st = createInitialState();
      st.campaignLevel = 4;
      st.tactic = tactic;
      const s = createSoldier(st, 'common', mulberry32(1));
      st.soldiers.push(s);
      const r = launchBattle(st, { mode: 'campaign', squad: [s.id], level: 5 }, 1);
      if (!r.ok) throw new Error(r.error);
      return r.units[0].stats.maxHp / (1 + (TACTICS_BY_ID[tactic].hpPct ?? 0));
    };
    expect(hpWith('hunters')).toBeCloseTo(hpWith('balanced') * (1 + COUNTER_BONUS));
    expect(hpWith('assault')).toBeCloseTo(hpWith('balanced'));
  });
});
