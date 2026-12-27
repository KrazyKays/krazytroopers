import { beforeEach, describe, expect, it } from 'vitest';
import { estimateBattle, type BattleRequest } from './combat';
import { applyChanges, bestEquipment } from './equip';
import { mulberry32 } from './rng';
import { createSoldier } from './roster';
import { createInitialState, parseSave } from './state';
import type { GameState, Soldier } from './types';

/** Applique le conseil, comme le bouton, et renvoie le nombre d'armes changées. */
function equipBest(st: GameState, req: BattleRequest): number {
  const changes = bestEquipment(st, req);
  applyChanges(st, changes);
  return changes.length;
}

describe('équiper au mieux', () => {
  let st: GameState;
  let req: BattleRequest;

  /** Soldat équipé de l'arme donnée, dont l'identifiant sert d'uid. */
  const add = (defId: string | null, uid = defId): Soldier => {
    const s = createSoldier(st, 'common', mulberry32(3));
    if (defId) {
      st.weapons.push({ uid: uid!, defId });
      s.weaponUid = uid;
    }
    st.soldiers.push(s);
    return s;
  };

  beforeEach(() => {
    st = createInitialState();
    st.weapons = [];
    st.campaignLevel = 7;
  });

  const engage = (...squad: Soldier[]) => { req = { mode: 'campaign', squad: squad.map((s) => s.id), level: 3 }; };

  it('arme un soldat à mains nues, puis ne trouve plus rien à changer', () => {
    const s = add(null);
    st.weapons.push({ uid: 'libre', defId: 'rifle' });
    engage(s);
    expect(equipBest(st, req)).toBe(1);
    expect(s.weaponUid).toBe('libre');
    expect(equipBest(st, req)).toBe(0);
  });

  it('donne l’unique arme libre même s’il n’y en a pas pour toute l’escouade', () => {
    engage(add(null), add(null), add(null));
    st.weapons.push({ uid: 'libre', defId: 'rifle' });
    expect(equipBest(st, req)).toBe(1);
  });

  it('ne touche pas à un soldat en expédition, même engagé ici', () => {
    const away = add('minigun');
    const s = add('pistol');
    s.level = 20;
    engage(away, s);
    st.survival = { squad: [away.id] } as GameState['survival'];
    expect(bestEquipment(st, req)).toEqual([]);
  });

  it('échange avec la réserve, mais jamais avec un favori ni un soldat en expédition', () => {
    const s = add('pistol');
    const reserve = add('minigun');
    engage(s);
    reserve.favorite = true;
    expect(bestEquipment(st, req)).toEqual([]);
    reserve.favorite = false;
    st.survival = { squad: [reserve.id] } as GameState['survival'];
    expect(bestEquipment(st, req)).toEqual([]);
    st.survival = null;
    expect(equipBest(st, req)).toBe(1);
    expect([s.weaponUid, reserve.weaponUid]).toEqual(['minigun', 'pistol']);
  });

  it('laisse boucliers et soigneurs dans leur rôle', () => {
    engage(add('buckler'), add('medic'), add('rifle'));
    st.weapons.push({ uid: 'fort', defId: 'minigun' });
    equipBest(st, req);
    expect(st.soldiers.map((s) => s.weaponUid)).toEqual(['buckler', 'medic', 'fort']);
  });

  it('ne propose jamais un équipement jugé moins bon par la simulation', () => {
    for (let seed = 1; seed <= 12; seed++) {
      st = createInitialState();
      st.campaignLevel = 7;
      const rng = mulberry32(seed);
      const pool = ['knife', 'sword', 'spear', 'crossbow', 'shotgun', 'smg', 'rifle', 'launcher', 'sniper', 'flamer'];
      st.weapons = pool.map((defId) => ({ uid: defId, defId }));
      const squad = Array.from({ length: 4 }, () => {
        const s = createSoldier(st, 'common', rng);
        s.level = 5;
        s.weaponUid = pool.splice(Math.floor(rng() * pool.length), 1)[0];
        st.soldiers.push(s);
        return s;
      });
      req = { mode: 'campaign', squad: squad.map((s) => s.id), level: 8 };
      const wins = () => { const e = estimateBattle(st, req, undefined, 4242); return e.ok ? e.wins : -1; };
      const before = wins();
      equipBest(st, req);
      expect(wins()).toBeGreaterThanOrEqual(before);
    }
  });

  it('retrouve l’escouade enregistrée, et une ancienne sauvegarde sans escouade reste valide', () => {
    st.squad = ['s1', 's2'];
    expect(parseSave(JSON.stringify(st))!.squad).toEqual(['s1', 's2']);
    const { squad: _, ...old } = st;
    expect(parseSave(JSON.stringify(old))!.squad).toEqual([]);
  });
});
