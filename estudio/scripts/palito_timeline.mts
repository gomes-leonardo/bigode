// Exporta a linha do tempo do áudio do Short "palito de dente" (tempo.ts) para scripts/som_palito.py.
// uso: npx tsx scripts/palito_timeline.mts > /caminho/timeline.json
const { DURACAO, FPS, SFX, TRILHA, VOZ } = await import("../src/video/palitodente/tempo");
console.log(JSON.stringify({ dur: DURACAO / FPS, trilha: TRILHA, sfx: SFX, linhas: VOZ }));
