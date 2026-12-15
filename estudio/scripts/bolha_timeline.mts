// Exporta a linha do tempo do áudio do Short "bolha" (tempo.ts) para scripts/som_bolha.py.
// uso: npx tsx scripts/bolha_timeline.mts > /caminho/timeline.json
const { DURACAO, FPS, SFX, TRILHA, VOZ } = await import("../src/video/bolha/tempo");
console.log(JSON.stringify({ dur: DURACAO / FPS, trilha: TRILHA, sfx: SFX, linhas: VOZ }));
