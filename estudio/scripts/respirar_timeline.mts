// Exporta a linha do tempo do áudio do Short "respirar pela boca" (tempo.ts) para scripts/som_respirar.py.
// uso: npx tsx scripts/respirar_timeline.mts > /caminho/timeline.json
const { DURACAO, FPS, SFX, TRILHA, VOZ } = await import("../src/video/respirarboca/tempo");
console.log(JSON.stringify({ dur: DURACAO / FPS, trilha: TRILHA, sfx: SFX, linhas: VOZ }));
