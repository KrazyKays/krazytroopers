import { isNotWorse, type BattleRequest } from './combat';
import { MAX_LEVEL, PULL_COST, WEAPON_PULL_COST } from './data';
import { bestEquipment } from './equip';
import { doctrineOf } from './enemies';
import { claimableGoals } from './goals';
import { isUnlocked, squadMax } from './progress';
import { barracksCap } from './roster';
import type { GameState, TacticId } from './types';

export type DefeatAdvice =
  | { id: 'engage' | 'weapon' | 'recruit' | 'goal' | 'armory' | 'training' }
  | { id: 'tactic'; tactic: TacticId }
  | { id: 'replay'; level: number };

/**
 * Après une défaite, l'action la plus utile avant de retenter : d'abord ce qui ne coûte rien, puis les dépenses,
 * enfin l'XP. `lost` : le combat perdu, avec les soldats qui y étaient engagés.
 */
export function defeatAdvice(st: GameState, lost: BattleRequest): DefeatAdvice | null {
  // L'ordre de l'escouade compte dans la simulation : on garde celui du combat
  const squad = lost.squad.filter((id) => st.soldiers.some((s) => s.id === id));
  const engaged = st.soldiers.filter((s) => squad.includes(s.id));
  const max = squadMax(st);
  if (engaged.length < max && st.soldiers.length > engaged.length) return { id: 'engage' };
  const counter = lost.mode === 'campaign' ? doctrineOf(lost.level)?.counter : undefined;
  // Le bonus ne compense pas toujours : une escouade de boucliers perd à passer en Assaut
  if (counter && counter !== st.tactic && isNotWorse(st, { ...st, tactic: counter }, { ...lost, squad })) return { id: 'tactic', tactic: counter };
  if (bestEquipment(st, { ...lost, squad }).length > 0) return { id: 'weapon' };
  const canRecruit = st.freePulls > 0 || st.gold >= PULL_COST;
  if (engaged.length < max && canRecruit && st.soldiers.length < barracksCap(st)) return { id: 'recruit' };
  if (claimableGoals(st).length > 0) return { id: 'goal' };
  if (isUnlocked(st, 'armory') && st.gold >= WEAPON_PULL_COST && engaged.some((s) => !s.weaponUid)) return { id: 'armory' };
  // Au niveau maximum, l'XP ne sert plus à rien
  const learners = engaged.filter((s) => s.level < MAX_LEVEL);
  if (learners.some((s) => s.trainingsLeft > 0)) return { id: 'training' };
  const level = Math.min(st.campaignLevel, lost.mode === 'campaign' ? lost.level - 1 : Infinity);
  return level >= 1 && learners.length > 0 ? { id: 'replay', level } : null;
}
