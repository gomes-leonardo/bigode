// Exporta a linha do tempo do áudio do Short "úvula" (tempo.ts) para scripts/som_uvula.py.
// uso: npx tsx scripts/uvula_timeline.mts > /caminho/timeline.json
const { DURACAO, FPS, SFX, TRILHA, VOZ } = await import("../src/video/uvula/tempo");
console.log(JSON.stringify({ dur: DURACAO / FPS, trilha: TRILHA, sfx: SFX, linhas: VOZ }));
