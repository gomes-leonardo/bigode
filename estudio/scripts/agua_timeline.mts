// Exporta a linha do tempo do áudio do Short "água no ouvido" (tempo.ts) para scripts/som_agua.py.
// uso: npx tsx scripts/agua_timeline.mts > /caminho/timeline.json
const { DURACAO, FPS, SFX, TRILHA, VOZ } = await import("../src/video/agua/tempo");
console.log(JSON.stringify({ dur: DURACAO / FPS, trilha: TRILHA, sfx: SFX, linhas: VOZ }));
