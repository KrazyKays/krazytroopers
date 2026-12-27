import { MAX_LEVEL, PULL_COST, WEAPON_PULL_COST } from './data';
import { claimableGoals } from './goals';
import { isUnlocked, squadMax } from './progress';
import { barracksCap } from './roster';
import { computeStats, powerScore, weaponForSoldier } from './stats';
import type { GameState, Soldier } from './types';
import { resolveWeapon } from './weapons';

/** Gain de puissance à partir duquel une arme libre mérite d'être conseillée. */
const WEAPON_GAIN = 0.1;

export type DefeatAdvice =
  | { id: 'engage' | 'recruit' | 'goal' | 'armory' | 'training' }
  | { id: 'weapon'; soldier: Soldier; weapon: string }
  | { id: 'replay'; level: number };

/** Meilleur échange possible avec une arme que personne ne porte. */
function weaponAdvice(st: GameState, squad: readonly Soldier[]): DefeatAdvice | null {
  const held = new Set(st.soldiers.map((s) => s.weaponUid));
  // La puissance compare mal les soins aux dégâts, et un porteur de bouclier est un choix de tank : on n'y touche pas
  const free = st.weapons.filter((w) => !held.has(w.uid)).map(resolveWeapon).filter((w) => !w.heal);
  let best: DefeatAdvice | null = null;
  let bestGain = WEAPON_GAIN;
  for (const soldier of squad) {
    const mine = weaponForSoldier(soldier, st.weapons);
    if (mine.heal || mine.shape === 'shield') continue;
    const power = powerScore(computeStats(soldier, mine));
    for (const w of free) {
      const gain = powerScore(computeStats(soldier, w)) / power - 1;
      if (gain <= bestGain) continue;
      bestGain = gain;
      best = { id: 'weapon', soldier, weapon: w.name };
    }
  }
  return best;
}

/**
 * Après une défaite, l'action la plus utile avant de retenter : d'abord ce qui ne coûte rien, puis les dépenses,
 * enfin l'XP. `squad` : soldats engagés encore en vie ; `lostLevel` : niveau de campagne perdu, s'il y en a un.
 */
export function defeatAdvice(st: GameState, squad: readonly string[], lostLevel?: number): DefeatAdvice | null {
  const engaged = st.soldiers.filter((s) => squad.includes(s.id));
  const max = squadMax(st);
  if (engaged.length < max && st.soldiers.length > engaged.length) return { id: 'engage' };
  const weapon = weaponAdvice(st, engaged);
  if (weapon) return weapon;
  const canRecruit = st.freePulls > 0 || st.gold >= PULL_COST;
  if (engaged.length < max && canRecruit && st.soldiers.length < barracksCap(st)) return { id: 'recruit' };
  if (claimableGoals(st).length > 0) return { id: 'goal' };
  if (isUnlocked(st, 'armory') && st.gold >= WEAPON_PULL_COST && engaged.some((s) => !s.weaponUid)) return { id: 'armory' };
  // Au niveau maximum, l'XP ne sert plus à rien
  const learners = engaged.filter((s) => s.level < MAX_LEVEL);
  if (learners.some((s) => s.trainingsLeft > 0)) return { id: 'training' };
  const level = Math.min(st.campaignLevel, (lostLevel ?? Infinity) - 1);
  return level >= 1 && learners.length > 0 ? { id: 'replay', level } : null;
}
