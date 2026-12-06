import { describe, expect, it } from 'vitest';
import { createCitadelDefenseState, spawnNextDefenseWave } from '@/engine/citadelDefense';
import { loadCampaignProgress, recordDefenseWave, resetProfileSave } from '@/store/persistence';

describe('Phase 8.6 — Citadel Defense (Endless Wave Survival)', () => {
  it('initializes Oathkeeper’s Bastion with chosen Hero and spawns escalating waves', () => {
    const state = createCitadelDefenseState(8601, 'percy');
    expect(state.players.solaria.heroId).toBe('percy');
    const heroUnit = state.units.find((u) => u.owner === 'solaria' && u.heroId === 'percy');
    expect(heroUnit).toBeDefined();

    // Clear ironhold units and spawn Wave 2
    state.units = state.units.filter((u) => u.owner === 'solaria');
    const goldBefore = state.players.solaria.gold;
    const wave2 = spawnNextDefenseWave(state, 2);
    expect(wave2.spawnedCount).toBeGreaterThanOrEqual(3);
    expect(wave2.state.players.solaria.gold).toBe(goldBefore + wave2.bonusGold);
    expect(wave2.state.units.filter((u) => u.owner === 'ironhold').length).toBe(wave2.spawnedCount);
  });

  it('persists Best Wave high score per profile without regressing', async () => {
    await resetProfileSave('guest');
    await recordDefenseWave(3, 'guest');
    let prog = await loadCampaignProgress('guest');
    expect(prog.bestDefenseWave).toBe(3);

    await recordDefenseWave(2, 'guest');
    prog = await loadCampaignProgress('guest');
    expect(prog.bestDefenseWave).toBe(3);

    await recordDefenseWave(5, 'guest');
    prog = await loadCampaignProgress('guest');
    expect(prog.bestDefenseWave).toBe(5);
    await resetProfileSave('guest');
  });
});
