// Exporta a linha do tempo do áudio do Short "unha do pé (unha encravada)" (tempo.ts) para scripts/som_branco.py.
// uso: npx tsx scripts/branco_timeline.mts > /caminho/timeline.json
const { DURACAO, FPS, SFX, TRILHA, VOZ } = await import("../src/video/unhape/tempo");
console.log(JSON.stringify({ dur: DURACAO / FPS, trilha: TRILHA, sfx: SFX, linhas: VOZ }));
