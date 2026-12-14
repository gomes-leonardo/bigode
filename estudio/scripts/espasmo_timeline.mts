// Exporta a linha do tempo do áudio do Short "espasmo antes de dormir" (tempo.ts) para scripts/som_espasmo.py.
// uso: npx tsx scripts/espasmo_timeline.mts > /caminho/timeline.json
const { DURACAO, FPS, SFX, TRILHA, VOZ } = await import("../src/video/espasmo/tempo");
console.log(JSON.stringify({ dur: DURACAO / FPS, trilha: TRILHA, sfx: SFX, linhas: VOZ }));
