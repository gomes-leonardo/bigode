// Exporta a linha do tempo do áudio do Short "paralisia do sono" (tempo.ts) para scripts/som_paralisia.py.
// uso: npx tsx scripts/paralisia_timeline.mts > /caminho/timeline.json
const { DURACAO, FPS, SFX, TRILHA, VOZ } = await import("../src/video/paralisia/tempo");
console.log(JSON.stringify({ dur: DURACAO / FPS, trilha: TRILHA, sfx: SFX, linhas: VOZ }));
