// Exporta a linha do tempo do áudio do Short "estalar o pescoço" (tempo.ts) para scripts/som_pescoco.py.
// uso: npx tsx scripts/pescoco_timeline.mts > /caminho/timeline.json
const { DURACAO, FPS, SFX, TRILHA, VOZ } = await import("../src/video/pescoco/tempo");
console.log(JSON.stringify({ dur: DURACAO / FPS, trilha: TRILHA, sfx: SFX, linhas: VOZ }));
