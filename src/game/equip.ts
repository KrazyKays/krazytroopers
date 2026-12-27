import { estimateBattle, type BattleRequest } from './combat';
import { FISTS } from './data';
import { equipWeapon } from './roster';
import { computeStats, powerScore, weaponForSoldier } from './stats';
import type { GameState, Soldier, WeaponDef } from './types';
import { resolveWeapon } from './weapons';

/** Gain de puissance de l'escouade en dessous duquel on laisse les armes en place. */
const MIN_GAIN = 0.05;
/** Graine fixe : le conseil affiché et le bouton qui l'applique doivent arriver au même résultat. */
const CHECK_SEED = 4242;

export interface EquipChange {
  soldierId: string;
  weaponUid: string;
}

/** Tank, soigneur ou combattant : la puissance ne se compare qu'entre armes d'un même rôle. */
const roleOf = (w: WeaponDef): string => (w.heal ? 'heal' : w.shape === 'shield' ? 'shield' : 'fight');

/**
 * Répartition des armes la plus puissante pour l'escouade, limitée aux changements à faire. Les armes viennent de l'arsenal,
 * de l'escouade et de la réserve, sauf celles des favoris en réserve et des soldats en expédition. Un porteur de bouclier
 * ou un soigneur garde son rôle : c'est un choix du joueur.
 */
function strongestEquipment(st: GameState, squad: readonly string[]): EquipChange[] {
  const away = (s: Soldier) => !!st.survival?.squad.includes(s.id);
  const engaged = st.soldiers.filter((s) => squad.includes(s.id) && !away(s));
  const kept = new Set(st.soldiers.filter((s) => away(s) || (s.favorite && !squad.includes(s.id))).map((s) => s.weaponUid));
  const pool = st.weapons.filter((w) => !kept.has(w.uid)).map((w) => ({ uid: w.uid, def: resolveWeapon(w) }));
  const pairs = engaged.flatMap((s) => {
    const role = roleOf(weaponForSoldier(s, st.weapons));
    return pool.filter((w) => roleOf(w.def) === role).map((w) => ({ s, uid: w.uid, power: powerScore(computeStats(s, w.def)) }));
  });
  // À puissance égale, l'arme déjà portée passe devant : pas d'échange inutile
  pairs.sort((a, b) => b.power - a.power || Number(b.s.weaponUid === b.uid) - Number(a.s.weaponUid === a.uid));
  const plan = new Map<string, string>();
  const used = new Set<string>();
  let after = 0;
  for (const p of pairs) {
    if (plan.has(p.s.id) || used.has(p.uid)) continue;
    plan.set(p.s.id, p.uid);
    used.add(p.uid);
    after += p.power;
  }
  // Faute d'armes pour tous, les autres se battent à mains nues : ils comptent aussi dans le total
  for (const s of engaged) if (!plan.has(s.id)) after += powerScore(computeStats(s, FISTS));
  const before = engaged.reduce((n, s) => n + powerScore(computeStats(s, weaponForSoldier(s, st.weapons))), 0);
  if (after < before * (1 + MIN_GAIN)) return [];
  return engaged.filter((s) => plan.has(s.id) && plan.get(s.id) !== s.weaponUid).map((s) => ({ soldierId: s.id, weaponUid: plan.get(s.id)! }));
}

/** Applique des changements ; un soldat de la réserve qui cède son arme reçoit l'ancienne en échange. */
export function applyChanges(st: GameState, changes: readonly EquipChange[]): void {
  for (const c of changes) equipWeapon(st, c.soldierId, c.weaponUid);
}

/**
 * Changements d'armes conseillés pour ce combat. La puissance ignore portée utile, synergies et adversaires, et se trompe
 * souvent : on ne garde sa proposition que si des combats simulés ne la jugent pas moins bonne que l'équipement actuel.
 */
export function bestEquipment(st: GameState, req: BattleRequest): EquipChange[] {
  const changes = strongestEquipment(st, req.squad);
  if (changes.length === 0) return [];
  const trial = { ...st, soldiers: st.soldiers.map((s) => ({ ...s })) };
  applyChanges(trial, changes);
  const before = estimateBattle(st, req, undefined, CHECK_SEED);
  const after = estimateBattle(trial, req, undefined, CHECK_SEED);
  return before.ok && after.ok && after.wins < before.wins ? [] : changes;
}
