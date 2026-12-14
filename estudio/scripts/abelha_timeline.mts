// Exporta a linha do tempo do áudio do Short "abelha" (tempo.ts) para scripts/som_abelha.py.
// uso: npx tsx scripts/abelha_timeline.mts > /caminho/timeline.json
const { DURACAO, FPS, SFX, TRILHA, VOZ } = await import("../src/video/abelha/tempo");
console.log(JSON.stringify({ dur: DURACAO / FPS, trilha: TRILHA, sfx: SFX, linhas: VOZ }));
