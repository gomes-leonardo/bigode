// Exporta a linha do tempo do áudio do Short "pontas" (tempo.ts) para scripts/som_pontas.py.
// uso: npx tsx scripts/pontas_timeline.mts > /caminho/timeline.json
const { DURACAO, FPS, SFX, TRILHA, VOZ } = await import("../src/video/pontas/tempo");
console.log(JSON.stringify({ dur: DURACAO / FPS, trilha: TRILHA, sfx: SFX, linhas: VOZ }));
